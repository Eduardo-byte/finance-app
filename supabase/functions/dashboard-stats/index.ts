import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    )

    // Get the user from the JWT
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) throw new Error('User not found')

    const now = new Date()
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

    // 1. Total Balance (Relying fully on RLS to fetch owned + shared accounts)
    const { data: accounts, error: accountsError } = await supabase
      .from('accounts')
      .select('balance')

    if (accountsError) throw accountsError
    const totalBalance = accounts.reduce((acc, curr) => acc + (curr.balance || 0), 0)

    // 2. Monthly Income (Relying fully on RLS to fetch owned + shared income)
    const { data: incomeData, error: incomeError } = await supabase
      .from('transactions')
      .select('amount')
      .eq('type', 'income')
      .gte('date', firstDayOfMonth)

    if (incomeError) throw incomeError
    const monthlyIncome = incomeData.reduce((acc, curr) => acc + (curr.amount || 0), 0)

    // 3. Monthly Expenses (Relying fully on RLS to fetch owned + shared expenses)
    const { data: expenseData, error: expenseError } = await supabase
      .from('transactions')
      .select('amount')
      .eq('type', 'expense')
      .gte('date', firstDayOfMonth)

    if (expenseError) throw expenseError
    const monthlyExpenses = expenseData.reduce((acc, curr) => acc + (curr.amount || 0), 0)

    // 4. Recent Transactions (Relying fully on RLS to fetch owned + shared recent transactions)
    const { data: recentTransactions, error: recentError } = await supabase
      .from('transactions')
      .select('*, categories(name, icon), accounts(name)')
      .order('date', { ascending: false })
      .limit(5)

    if (recentError) throw recentError

    // 5. Fetch Budgets for Safe to Spend calculation
    const { data: budgets } = await supabase
      .from('budgets')
      .select('amount')
      .eq('month', now.getMonth() + 1)
      .eq('year', now.getFullYear())
    const totalBudgeted = budgets?.reduce((acc, curr) => acc + (curr.amount || 0), 0) || 0;

    // 6. Fetch Recurring Transactions for Safe to Spend calculation
    const { data: recurring } = await supabase
      .from('recurring_transactions')
      .select('*')
      .eq('is_active', true)
    const totalRecurring = recurring?.reduce((acc, curr) => acc + (curr.amount || 0), 0) || 0;

    // 7. Calculate Safe to Spend
    const safeToSpend = totalBalance - totalBudgeted - totalRecurring;

    // 8. Calculate Budget Health Score (out of 100)
    const spentRatio = totalBudgeted > 0 ? (monthlyExpenses / totalBudgeted) : 0;
    const budgetHealth = totalBudgeted > 0 
      ? Math.max(0, Math.min(100, Math.round((1 - spentRatio) * 100)))
      : 100;

    // 9. Generate dynamic smart insightsd  
    const insights: string[] = [];
    const accountsCount = accounts?.length || 0;

    if (accountsCount === 0) {
      insights.push(`🏦 Your command center is ready but empty! Connect your cash, bank cards, or Joint accounts to unlock live safe-to-spend tracking.`);
      insights.push(`💡 Tip: Setting a monthly category limit cap helps you control Dining Out, Groceries, and other expenditures.`);
    } else {
      if (monthlyIncome === 0 && monthlyExpenses === 0) {
        insights.push(`✨ Clean slate! No monthly expenses or incomes logged for this period yet. Tap '+' on the dashboard to record your first transaction.`);
      } else {
        if (monthlyIncome > 0 && monthlyExpenses > 0) {
          const savings = monthlyIncome - monthlyExpenses;
          const savingsRate = Math.round((savings / monthlyIncome) * 100);
          if (savings > 0) {
            insights.push(`💰 Exceptional saving power! You've retained $${savings.toFixed(2)} this month—a premium savings rate of ${savingsRate}%.`);
          } else {
            insights.push(`⚠️ Liquidity check: This month's expenses have consumed 100%+ of your recorded income. Try trimming non-essential categories.`);
          }
        } else if (monthlyIncome > 0 && monthlyExpenses === 0) {
          insights.push(`📈 Income of $${monthlyIncome.toFixed(2)} loaded! Excellent start—keep expenses budgeted to supercharge your savings.`);
        } else if (monthlyIncome === 0 && monthlyExpenses > 0) {
          insights.push(`💸 Recorded spending is $${monthlyExpenses.toFixed(2)} but no monthly paycheck/income is logged yet. Remember to track your salary!`);
        }
      }

      // Budget constraints
      if (totalBudgeted > 0) {
        const progressPercent = Math.round((monthlyExpenses / totalBudgeted) * 100);
        if (monthlyExpenses > totalBudgeted) {
          insights.push(`🚨 Budget limit exceeded! You are overspent by $${(monthlyExpenses - totalBudgeted).toFixed(2)} across your limit caps.`);
        } else if (monthlyExpenses > totalBudgeted * 0.8) {
          insights.push(`⚠️ Caution: Monthly spending has consumed ${progressPercent}% of your total allocated category budgets.`);
        } else if (monthlyExpenses > 0) {
          insights.push(`🟢 Great work! Your spend is at a highly disciplined ${progressPercent}% of your active category limits.`);
        }
      }

      // Safe to spend check
      if (totalBalance > 0) {
        if (safeToSpend > totalBalance * 0.5) {
          insights.push(`💪 Safe to Spend is highly liquid! Your future bills and budgets are fully covered.`);
        } else if (safeToSpend < 0) {
          insights.push(`⚠️ Liquidity caution: Safe to Spend is negative. High risk of overdrawing against upcoming bills.`);
        }
      }
    }

    if (totalRecurring > 0) {
      insights.push(`📅 Subscriptions and recurring bills total $${totalRecurring.toFixed(2)} monthly.`);
    }

    // 10. Map upcoming bills
    const upcomingBills = recurring
      ? recurring.map(r => ({
          id: r.id,
          name: r.note || 'Recurring Bill',
          amount: r.amount,
          dueDate: r.next_run_date,
          frequency: r.frequency
        })).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()).slice(0, 3)
      : [];

    return new Response(
      JSON.stringify({
        totalBalance,
        monthlyIncome,
        monthlyExpenses,
        recentTransactions,
        safeToSpend,
        budgetHealth,
        insights,
        upcomingBills,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )
  } catch (error) {
    console.error("Error in dashboard-stats:", error);
    const errorMessage = error instanceof Error 
      ? error.message 
      : (typeof error === 'object' && error !== null && 'message' in error)
        ? (error as any).message
        : JSON.stringify(error);
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
