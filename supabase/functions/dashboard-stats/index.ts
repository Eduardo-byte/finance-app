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

    return new Response(
      JSON.stringify({
        totalBalance,
        monthlyIncome,
        monthlyExpenses,
        recentTransactions,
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
