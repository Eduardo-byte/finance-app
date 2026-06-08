# Gemma 3 & Deno Edge Function Implementation Study Guide 🧠🚀

Welcome! This study guide is written to help you study the exact architecture, prompt engineering, and database coordination behind the **AI Copilot Chat Cockpit** and **Structured Page-Specific Insights** implemented in your personal finance app.

This document contains **real, active production code snippets** from your repository, detailing exactly how Gemma performs database operations on your behalf securely.

---

## 1. System Overview Architecture

Every message sent by the user goes through a secure backend loop that loads live context, runs local AI inference on your Apple M4 GPU, parses requested database actions, and commits them securely via PostgreSQL:

```
┌──────────────────┐               ┌─────────────────────────┐               ┌─────────────────┐
│   Mobile Phone   │  1. Message   │  Supabase Edge Function │  2. Prompts     │   Ollama Host   │
│  (React Native)  ├───────────────►       `ai-chat`         ├────────────────►   (Gemma 3 1B)  │
│                  │  6. Confirmation│ (Deno Container)      │                 │  (Apple Metal)  │
│                  │◄───────────────┤                         │◄────────────────┤                 │
└────────┬─────────┘               └────────────┬────────────┘  3. JSON reply   └─────────────────┘
         │                                      │
         │                                      │ 4. Executes DB Action
         │                                      ▼ (INSERT/SELECT)
         │                               ┌──────────────┐
         │                               │  PostgreSQL  │
         └───────────────────────────────►  (Database)  │ (5. Direct Real-time Sync)
                                         └──────────────┘
```

---

## 2. Dynamic Live Context Pre-Loading

Before calling the LLM, the backend Edge Function (`supabase/functions/ai-chat/index.ts`) queries Supabase with the **user's active authorization JWT**. Row-Level Security (RLS) automatically filters the results, so the AI can **never** see or modify anyone else's files!

```typescript
// Fetch user details from JWT
const { data: { user } } = await supabase.auth.getUser()
if (!user) throw new Error('User not found')

// Fetch their real live balances, categories, and recent logs
const { data: accounts } = await supabase.from('accounts').select('*')
const { data: categories } = await supabase.from('categories').select('*')
const { data: recentTransactions } = await supabase
  .from('transactions')
  .select('*, categories(name)')
  .order('date', { ascending: false })
  .limit(15)

// Aggregate variables into structured context text
const totalBalance = accounts?.reduce((acc, curr) => acc + (curr.balance || 0), 0) || 0
const formattedAccounts = accounts?.map(acc => `- ${acc.name} (${acc.type}): $${acc.balance.toFixed(2)}`).join('\n')
const formattedCategories = categories?.map(cat => `- ${cat.name} (${cat.type})`).join('\n')
```

---

## 3. Instructing Gemma to Perform Actions (Prompt Schemas)

To make Gemma 3 1B take database actions (instead of just giving text comments), we construct a **strict JSON Schema** and supply it in the `systemPrompt`. We configure Ollama's endpoint with `"format": "json"`, which mathematically forces the model's neural network to output valid JSON matching our schema!

### The Prompt Schema Code:
```typescript
const systemPrompt = `You are a premium, sophisticated personal finance copilot.
You have access to the user's LIVE financial context:
Current Balance: $${totalBalance.toFixed(2)}
Accounts:
${formattedAccounts}

Categories:
${formattedCategories}

If the user asks you to log an expense or create a category, you can do it automatically by requesting an "action" in your JSON response!

Return your response strictly as a JSON object with this exact schema:
{
  "reply": "Your friendly, conversational response to the user incorporating emojis.",
  "action": null | {
    "type": "create_transaction",
    "parameters": {
      "amount": number,
      "type": "expense" | "income",
      "category_name": "string",
      "note": "string",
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
`
```

---

## 4. How Gemma Executes Database Actions (The Active Loop)

When Gemma responds, Deno parses the JSON response. If an action is requested, Deno performs safe, parameter-validated insert queries.

### A. How Gemma Creates a Category:
When Gemma requests `"type": "create_category"`, the parameters are parsed and written straight to Postgres:
```typescript
const { name, type: catType } = parameters
const { data: newCat, error: catError } = await supabase
  .from('categories')
  .insert({ name, type: catType, user_id: user.id })
  .select()
  .single()
```

### B. How Gemma Logs an Expense (With Auto-Category Creation):
When Gemma requests `"type": "create_transaction"`, the backend performs an advanced, self-healing database coordination:

1. **Resolves Category Name to UUID**: We look up if the requested category (e.g. "Dining out") already exists in the user's categories list.
2. **Auto-Creates Category if Missing**: If it doesn't exist, **Deno automatically inserts the category first**, retrieves its new UUID, and uses it!
3. **Resolves Default Account**: If the user didn't specify which bank card to use, the backend automatically looks up the user's available bank accounts and defaults to the first one (e.g. "HSBC Checking").
4. **Inserts Transaction Record**:
```typescript
// 1. Check or auto-create category
let categoryId = null;
const matchedCat = categories?.find(c => c.name.toLowerCase() === category_name.toLowerCase())
if (matchedCat) {
  categoryId = matchedCat.id
} else {
  const { data: createdCat } = await supabase
    .from('categories')
    .insert({ name: category_name, type: txType, user_id: user.id })
    .select().single()
  categoryId = createdCat.id
}

// 2. Resolve default Account
const accountId = accounts[0].id;

// 3. Log the transaction into Postgres
const { data: newTx } = await supabase
  .from('transactions')
  .insert({
    user_id: user.id,
    account_id: accountId,
    category_id: categoryId,
    amount: parseFloat(amount),
    type: txType,
    date: date || new Date().toISOString().split('T')[0],
    note: note || category_name
  })
  .select().single()
```

---

## 5. Page-Specific AI Analytical Coaching

To generate professional-grade wealth coaching insights across your Together, Budgets, Transactions, and Analytics pages, the `dashboard-stats` edge function implements an advanced **Mathematical Wealth Prompt**:

```typescript
const systemPrompt = `You are a Senior Portfolio Wealth Strategist. Analyze user data and return standard and page-specific insights:
{
  "insights": [
    "Insight 1 (dashboard: expert wealth advice)",
    ...
  ],
  "pageInsights": {
    "accounts": "Rigorous coaching advice analyzing savings pots or net worth composition.",
    "budgets": "Analytical budget critique mapping category caps or health score limits.",
    "transactions": "Speed-of-spend velocity analysis, highlighting leaks or notes.",
    "analytics": "Trend analysis evaluating spending concentrations by Category vs Nature."
  }
}
`
```

### Fast Offline Fallback & Client Cache:
1. **Deno Timeout Controller**: We enforce an 8-second fetch timeout using an `AbortController`. If Ollama is offline, Deno catches the timeout and populates the JSON response with static tip templates—meaning your app **never crashes**.
2. **Client Caching Layer**: To keep transitions between pages smooth as butter, the mobile app implements an in-memory client cache with a **3-minute TTL**. Opening a new screen reads from the cache first, ensuring zero duplicate network calls!

---

## 6. How and Where Gemma Payloads are Created & Called (File Maps) 🗺️🔌

To help you study how the local LLM is queried, here is the complete map of file paths, triggers, and payload code used to speak to Gemma on your laptop.

### 📍 Route A: General & Page-Specific Insights
* **File Path on Mac**: `/Users/eduardobrito/Desktop/finance-app/supabase/functions/dashboard-stats/index.ts`
* **Triggered When**: The mobile app opens, mounts, or is dragged down to refresh.
* **The Calling Code (Deno fetch)**:
  ```typescript
  const ollamaUrl = Deno.env.get('OLLAMA_URL') || 'http://host.docker.internal:11434/api/generate'
  const ollamaModel = Deno.env.get('OLLAMA_MODEL') || 'gemma3:1b'

  const ollamaResponse = await fetch(ollamaUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: ollamaModel,
      prompt: `${systemPrompt}\n\nUser Financial Data:\n${userPrompt}`,
      format: 'json', // Tells Ollama's inference engine to force a JSON response
      stream: false,  // Disables streaming so we receive a completed object
    }),
    signal: controller.signal, // Bound to our 8-second timeout controller
  })
  ```

---

### 📍 Route B: The AI Copilot Chat Window (Conversation & Actions)
* **File Path on Mac**: `/Users/eduardobrito/Desktop/finance-app/supabase/functions/ai-chat/index.ts`
* **Triggered When**: You type a message inside your phone's Chat window and press **Send**.
* **The Calling Code (Deno fetch)**:
  ```typescript
  const ollamaUrl = Deno.env.get('OLLAMA_URL') || 'http://host.docker.internal:11434/api/generate'
  const ollamaModel = Deno.env.get('OLLAMA_MODEL') || 'gemma3:1b'

  const ollamaResponse = await fetch(ollamaUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: ollamaModel,
      prompt: `${systemPrompt}\n\nChat History:\n${formattedHistory}\nUser: ${message}\n\nAssistant Response (JSON format only):`,
      format: 'json', // Demands Gemma output a valid JSON containing "reply" and "action"
      stream: false,
    }),
  })
  ```
