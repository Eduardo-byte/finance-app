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

    // Get spending by category for the selected month
    const { data: categoryData, error: categoryError } = await supabase
      .from('transactions')
      .select('amount, type, categories(name, icon)')
      .gte('date', startDate)
      .lt('date', endDate);

    if (categoryError) throw categoryError;

    const byCategoryMap: Record<string, { value: number; color?: string }> = {};
    const colors = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];
    let colorIdx = 0;

    categoryData?.forEach(t => {
      if (t.type === 'expense') {
        const catName = t.categories?.name || 'Uncategorized';
        if (!byCategoryMap[catName]) {
          byCategoryMap[catName] = { value: 0, color: colors[colorIdx % colors.length] };
          colorIdx++;
        }
        byCategoryMap[catName].value += Math.abs(t.amount);
      }
    });

    const categoryList = Object.entries(byCategoryMap).map(([name, data]) => ({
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
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
