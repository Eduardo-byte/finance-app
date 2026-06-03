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

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      console.error('Authorization failed: User not found')
      throw new Error('User not found')
    }

    console.log(`Request from user: ${user.id} - ${req.method}`)

    const { method } = req
    const url = new URL(req.url)
    const id = url.searchParams.get('id')

    if (method === 'GET') {
      const month = url.searchParams.get('month')
      const year = url.searchParams.get('year')

      let query = supabase
        .from('transactions')
        .select('*, categories(name, icon), accounts(name)')

      if (month && year) {
        const startDate = new Date(parseInt(year), parseInt(month) - 1, 1).toISOString()
        const endDate = new Date(parseInt(year), parseInt(month), 1).toISOString()
        query = query.gte('date', startDate).lt('date', endDate)
      }

      const { data, error } = await query.order('date', { ascending: false })

      if (error) throw error
      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      })
    }

    if (method === 'POST') {
      const body = await req.json()
      const { data, error } = await supabase
        .from('transactions')
        .insert({ ...body, user_id: user.id })
        .select()
        .single()

      if (error) throw error
      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 201,
      })
    }

    if (method === 'PUT') {
      if (!id) throw new Error('ID is required')
      const body = await req.json()
      const { data, error } = await supabase
        .from('transactions')
        .update(body)
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single()

      if (error) throw error
      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      })
    }

    if (method === 'DELETE') {
      if (!id) throw new Error('ID is required')
      const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)

      if (error) throw error
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      })
    }

    return new Response('Method not allowed', { status: 405 })
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
