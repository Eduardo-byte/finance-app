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

    // 9. Generate dynamic smart insights
    const insights: string[] = [];
    if (monthlyExpenses > totalBudgeted && totalBudgeted > 0) {
      insights.push(`⚠️ Budget limit exceeded! You are overspent by $${(monthlyExpenses - totalBudgeted).toFixed(2)}.`);
    } else if (monthlyExpenses > totalBudgeted * 0.8 && totalBudgeted > 0) {
      insights.push(`⚠️ Eating out and other categories have reached 80% of your budget.`);
    } else {
      insights.push(`🟢 Great job! Your spending is currently well within your budget limits.`);
    }

    if (totalRecurring > 0) {
      insights.push(`📅 Subscriptions and recurring bills total $${totalRecurring.toFixed(2)} monthly.`);
    }

    if (safeToSpend > 0) {
      insights.push(`💪 Safe to Spend looks healthy! You are fully covered for your monthly bills.`);
    } else {
      insights.push(`⚠️ Available balance is tight compared to upcoming bills and budgets.`);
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
