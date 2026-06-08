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
    if (!user) throw new Error('User not found')

    const { method } = req
    const url = new URL(req.url)
    const id = url.searchParams.get('id')

    if (method === 'GET') {
      const { data, error } = await supabase.from('budgets').select('*, categories(name)').eq('user_id', user.id)
      if (error) throw error
      return new Response(JSON.stringify(data), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    if (method === 'POST') {
      const body = await req.json()
      const { data, error } = await supabase.from('budgets').insert({ ...body, user_id: user.id }).select().single()
      if (error) throw error
      return new Response(JSON.stringify(data), { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 201 })
    }

    if (method === 'PUT') {
      const body = await req.json()
      const { id: budgetId, amount } = body
      if (!budgetId) throw new Error('Budget ID is required')
      const { data, error } = await supabase
        .from('budgets')
        .update({ amount })
        .eq('id', budgetId)
        .eq('user_id', user.id)
        .select()
        .single()
      if (error) throw error
      return new Response(JSON.stringify(data), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    if (method === 'DELETE') {
      const body = await req.json()
      const { id: budgetId } = body
      if (!budgetId) throw new Error('Budget ID is required')
      const { data, error } = await supabase
        .from('budgets')
        .delete()
        .eq('id', budgetId)
        .eq('user_id', user.id)
        .select()

      if (error) throw error
      return new Response(JSON.stringify({ success: true, deleted: data }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    return new Response('Method not allowed', { status: 405 })
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
