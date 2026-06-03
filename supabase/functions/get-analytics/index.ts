import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    )

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      console.error('Authorization failed: User not found')
      throw new Error('User not found')
    }

    console.log(`Analytics request from user: ${user.id}`)

    const url = new URL(req.url)
    const month = url.searchParams.get('month') || (new Date().getMonth() + 1).toString()
    const year = url.searchParams.get('year') || new Date().getFullYear().toString()

    const startDate = new Date(parseInt(year), parseInt(month) - 1, 1).toISOString()
    const endDate = new Date(parseInt(year), parseInt(month), 1).toISOString()

    // Get spending by category and nature for the selected month
    const { data: categoryData, error: categoryError } = await supabase
      .from('transactions')
      .select('amount, type, expense_nature, categories(name, icon)')
      .gte('date', startDate)
      .lt('date', endDate);

    if (categoryError) throw categoryError;

    const byCategoryMap: Record<string, { value: number; color?: string }> = {};
    const byNatureMap: Record<string, { value: number; color?: string }> = {};
    const colors = ['#10b981', '#1e293b', '#f97316', '#ef4444', '#eab308', '#14b8a6', '#8b5cf6', '#f43f5e', '#ec4899', '#78716c'];
    let colorIdx = 0;
    let natureColorIdx = 0;

    categoryData?.forEach(t => {
      if (t.type === 'expense') {
        // Aggregate by Category
        const catName = t.categories?.name || 'Uncategorized';
        if (!byCategoryMap[catName]) {
          byCategoryMap[catName] = { value: 0, color: colors[colorIdx % colors.length] };
          colorIdx++;
        }
        byCategoryMap[catName].value += Math.abs(t.amount);

        // Aggregate by Nature of Expense
        const natureName = t.expense_nature || 'one-off';
        const formattedNatureName = natureName.charAt(0).toUpperCase() + natureName.slice(1);
        if (!byNatureMap[formattedNatureName]) {
          byNatureMap[formattedNatureName] = { value: 0, color: colors[natureColorIdx % colors.length] };
          natureColorIdx++;
        }
        byNatureMap[formattedNatureName].value += Math.abs(t.amount);
      }
    });

    const categoryList = Object.entries(byCategoryMap).map(([name, data]) => ({
      name,
      value: data.value,
      color: data.color
    })).sort((a, b) => b.value - a.value);

    const natureList = Object.entries(byNatureMap).map(([name, data]) => ({
      name,
      value: data.value,
      color: data.color
    })).sort((a, b) => b.value - a.value);

    // Summary totals
    const totalIncome = categoryData
      ?.filter(t => t.type === 'income')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0) || 0;
    
    const totalExpense = categoryData
      ?.filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0) || 0;

    return new Response(JSON.stringify({
      byCategory: categoryList,
      byNature: natureList,
      summary: {
        totalIncome,
        totalExpense,
        netBalance: totalIncome - totalExpense
      }
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })

  } catch (error) {
    console.error("Error in get-analytics:", error);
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
