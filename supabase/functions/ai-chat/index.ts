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
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('User not found')

    const body = await req.json()
    const { message, history = [] } = body

    if (!message) {
      throw new Error('Message is required')
    }

    // 1. Fetch User Financial Context (rls automatically applies)
    const { data: accounts } = await supabase.from('accounts').select('*')
    const { data: categories } = await supabase.from('categories').select('*')
    const { data: recentTransactions } = await supabase
      .from('transactions')
      .select('*, categories(name)')
      .order('date', { ascending: false })
      .limit(15)

    const totalBalance = accounts?.reduce((acc, curr) => acc + (curr.balance || 0), 0) || 0

    // 2. Format Context for Gemma
    const formattedAccounts = accounts?.map(acc => `- ${acc.name} (${acc.type}): $${acc.balance.toFixed(2)}`).join('\n') || 'No accounts linked'
    const formattedCategories = categories?.map(cat => `- ${cat.name} (${cat.type})`).join('\n') || 'No categories custom created'
    const formattedTransactions = recentTransactions?.map(tx => `- ${tx.type === 'income' ? 'Income' : 'Expense'}: $${tx.amount} on ${tx.date} under "${tx.categories?.name || 'Uncategorized'}" (Note: "${tx.note || ''}")`).join('\n') || 'No recent transactions'

    // 3. Define Ollama Setup
    const ollamaUrl = Deno.env.get('OLLAMA_URL') || 'http://host.docker.internal:11434/api/generate'
    const ollamaModel = Deno.env.get('OLLAMA_MODEL') || 'gemma3:1b'

    // 4. Construct Gemma System Prompt
    const systemPrompt = `You are a premium, sophisticated personal finance copilot and AI assistant. Your goal is to help users manage their money, track their transactions, create budgets/categories, and provide expert coaching.

You have access to the user's LIVE financial context:
Current Balance: $${totalBalance.toFixed(2)}

Accounts:
${formattedAccounts}

Categories:
${formattedCategories}

Recent Transactions:
${formattedTransactions}

You are capable of taking actions on the user's behalf. If the user asks you to log an expense/income or create a category, you can do it automatically by requesting an "action" in your JSON response!

Return your response strictly as a JSON object with this exact schema:
{
  "reply": "Your friendly, conversational response to the user. E.g. 'I've logged that expense for you!' or answering their question with details.",
  "action": null | {
    "type": "create_transaction",
    "parameters": {
      "amount": number,
      "type": "expense" | "income",
      "category_name": "string",
      "note": "string (E.g. Coffee at Starbucks)",
      "date": "YYYY-MM-DD"
    }
  } | {
    "type": "create_category",
    "parameters": {
      "name": "string",
      "type": "expense" | "income"
    }
  }
}

Rules:
1. "reply" must start with an appropriate emoji.
2. If the user is just asking a question (e.g. "What's my balance?"), answer it clearly using the provided data and set "action" to null.
3. If they ask to add an expense/income, determine the amount, note, and category. Set the action to "create_transaction". Use today's date if not specified.
4. If they ask to create a category, set the action to "create_category".
5. Never output markdown formatting or JSON explanations in your main text. Return ONLY the valid JSON object.
`

    // 5. Build prompt history
    const formattedHistory = history.map((msg: any) => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`).join('\n')
    const fullPrompt = `${systemPrompt}\n\nChat History:\n${formattedHistory}\nUser: ${message}\n\nAssistant Response (JSON format only):`

    // 6. Call Ollama
    let ollamaResponse
    try {
      ollamaResponse = await fetch(ollamaUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: ollamaModel,
          prompt: fullPrompt,
          format: 'json',
          stream: false,
        }),
      })
    } catch (ollamaErr) {
      console.error("Ollama network error:", ollamaErr)
      return new Response(
        JSON.stringify({
          reply: "🔌 Your local Ollama AI engine is offline. Please make sure Ollama is running on your laptop with the sharing flag: 'OLLAMA_HOST=0.0.0.0 ollama serve'",
          actionExecuted: null
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      )
    }

    if (!ollamaResponse.ok) {
      throw new Error(`Ollama service returned status ${ollamaResponse.status}`)
    }

    const responseData = await ollamaResponse.json()
    const rawResponseText = responseData.response?.trim()
    if (!rawResponseText) {
      throw new Error('Received empty response from Ollama')
    }

    console.log("Raw Gemma Agent Response:", rawResponseText)
    const agentData = JSON.parse(rawResponseText)
    
    let actionExecutedResult = null

    // 7. Execute Database Actions (if requested by Gemma)
    if (agentData.action) {
      const { type, parameters = {} } = agentData.action

      if (type === 'create_category') {
        const name = (parameters.name || parameters.category_name || parameters.categoryName || '').trim()
        const catType = parameters.type || parameters.category_type || parameters.categoryType || 'expense'

        if (!name) {
          throw new Error('Category name is missing from parameters')
        }

        // Check if category already exists for the user (case-insensitive) to prevent duplicates
        const { data: existingCat, error: selectErr } = await supabase
          .from('categories')
          .select('*')
          .eq('user_id', user.id)
          .eq('type', catType)
          .ilike('name', name)
          .maybeSingle()

        if (selectErr) throw selectErr

        if (existingCat) {
          actionExecutedResult = { type: 'create_category', data: existingCat }
          console.log(`AI Agent matched existing Category "${name}" instead of duplicating`)
        } else {
          const { data: newCat, error: catError } = await supabase
            .from('categories')
            .insert({ name, type: catType, user_id: user.id })
            .select()
            .single()

          if (catError) throw catError
          actionExecutedResult = { type: 'create_category', data: newCat }
          console.log(`AI Agent successfully created Category: ${name}`)
        }
      } 
      
      else if (type === 'create_transaction') {
        const amountVal = parseFloat(parameters.amount || parameters.value || '0')
        const txType = parameters.type || parameters.transaction_type || 'expense'
        const category_name = (parameters.category_name || parameters.category || parameters.categoryName || '').trim()
        const note = parameters.note || parameters.description || parameters.memo || category_name || 'Logged via AI Copilot'
        const date = parameters.date || new Date().toISOString().split('T')[0]

        if (isNaN(amountVal) || amountVal <= 0) {
          throw new Error('Invalid transaction amount')
        }

        // 1. Resolve Category ID
        let categoryId = null
        if (category_name) {
          const matchedCat = categories?.find(c => c.name.toLowerCase() === category_name.toLowerCase())
          if (matchedCat) {
            categoryId = matchedCat.id
          } else {
            // Automatically check case-insensitive presence or create the category
            const { data: existingCat, error: checkErr } = await supabase
              .from('categories')
              .select('*')
              .eq('user_id', user.id)
              .eq('type', txType)
              .ilike('name', category_name)
              .maybeSingle()

            if (checkErr) throw checkErr

            if (existingCat) {
              categoryId = existingCat.id
            } else {
              const { data: createdCat, error: createCatErr } = await supabase
                .from('categories')
                .insert({ name: category_name, type: txType, user_id: user.id })
                .select()
                .single()

              if (createCatErr) throw createCatErr
              categoryId = createdCat.id
              console.log(`AI Agent auto-created missing Category: ${category_name}`)
            }
          }
        }

        // 2. Resolve default Account ID
        let accountId = null
        if (accounts && accounts.length > 0) {
          accountId = accounts[0].id // Use the first available account as default
        } else {
          throw new Error('No financial accounts available to log this transaction.')
        }

        // 3. Log the Transaction
        const { data: newTx, error: txError } = await supabase
          .from('transactions')
          .insert({
            user_id: user.id,
            account_id: accountId,
            category_id: categoryId,
            amount: amountVal,
            type: txType,
            date: date,
            note: note
          })
          .select()
          .single()

        if (txError) throw txError
        actionExecutedResult = { type: 'create_transaction', data: newTx }
        console.log(`AI Agent successfully logged Transaction: $${amountVal} - ${note}`)
      }
    }

    return new Response(
      JSON.stringify({
        reply: agentData.reply,
        actionExecuted: actionExecutedResult,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    )

  } catch (error) {
    console.error("Error in AI Chat agent:", error)
    const errorMessage = error instanceof Error ? error.message : JSON.stringify(error)
    return new Response(
      JSON.stringify({
        reply: `⚠️ Oops! I ran into an error while processing that action: ${errorMessage}`,
        actionExecuted: null
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    )
  }
})
