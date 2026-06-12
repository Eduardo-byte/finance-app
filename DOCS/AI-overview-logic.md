# 🧠 Premium Finance App - AI Overview & Fallback Logic Architecture

This document serves as your complete guide to understanding, explaining, and mastering the decoupled, multi-provider AI architecture implemented across your mobile frontend (`finance-app`) and backend (`finance-app-backend`) gateways. It details the **exact code**, **routing flows**, and **fallback lifecycles** running on your machines.

---

## 🗺️ System Architecture Request Lifecycle

When a user opens the **AI Copilot** or loads their **Dashboard Stats**, the following request-response lifecycle is executed:

```
┌─────────────────────────────────┐
│     Mobile App (Frontend)       │
│     (Zustand / Expo Client)     │
└───────────────┬─────────────────┘
                │
                │ 1. API Fetch Call (Access token inside Authorization Bearer Header)
                ▼
┌─────────────────────────────────────────────────────────┐
│              NestJS API Gateway (Port 3000)             │
│                                                         │
│ • RequestLoggerMiddleware (correlationId, Pino logs)    │
│ • AuthGuard (Authenticates Bearer token via Supabase)   │
│ • SupabaseService (Request-Scoped client with RLS token)│
└───────────────┬─────────────────────────────────────────┘
                │
                │ 2. Controller hands request to AiChatService/DashboardService
                ▼
┌─────────────────────────────────────────────────────────┐
│             AI Fallback Engine (AiService)              │
│                                                         │
│ • Helper fetchWithTimeout executes client calls.        │
│ • Tries Local Ollama ──[Fail]──► Gemini ──[Fail]──► OpenAI│
└───────────────┬───────────────┬────────────────┬────────┘
                │               │                │
                ▼               ▼                ▼
     💻 Local Ollama Brain   ✨ Google Gemini Brain   🧠 OpenAI Brain
     (gemma3:1b / localhost) (gemini-flash-latest)    (gpt-4o-mini / cloud)
```

---

## 📂 File Registry Directory

The decoupled AI logic is modularized across these specific files:

| Component | Repository | File Path | Responsibility |
| :--- | :--- | :--- | :--- |
| **Completion Brain** | Backend | `src/services/ai.service.ts` | The core local-to-cloud fallback completion engine. |
| **Chat Logic & Actions**| Backend | `src/services/ai-chat.service.ts` | Gathers context, builds system prompts, and executes DB actions. |
| **AI Chat Controller** | Backend | `src/controllers/ai-chat.controller.ts` | Exposes standard POST `/ai/chat` endpoint. |
| **Pino requestLogger**  | Backend | `src/middleware/request-logger.middleware.ts`| Intercepts and logs all request/response cycles in high fidelity. |
| **API Network Fetcher** | Frontend | `src/services/api.ts` | Maps legacy edge functions to clean NestJS routes. |
| **Mock Supabase Client**| Frontend | `src/services/supabase.ts` | Emulates database queries, redirecting them to NestJS. |
| **AI Chat Screen** | Frontend | `src/screens/AiChatScreen.tsx` | UI screen representing the Copilot Cockpit. |

---

## 💻 1. The Core AI Fallback Engine (`AiService`)

The file `src/services/ai.service.ts` contains the exact code to coordinate your **Local-to-Cloud fallback chain**. If Ollama is asleep or offline, the engine automatically catches the error and moves to the cloud.

### **Fetch with Timeout Helper**
To prevent a local network failure from hanging your mobile app, we wrapped standard `fetch` inside an `AbortController` timeout helper:
```typescript
private async fetchWithTimeout(url: string, options: any, timeoutMs = 8000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
}
```

---

### **The Multi-Provider Fallback Flow**
Below is the exact `getAiChatCompletion` function that handles your conversation history and fallback chain:

```typescript
async getAiChatCompletion(
  systemPrompt: string,
  history: { role: string; content: string }[],
  message: string,
  preferredProvider = 'local',
): Promise<{ responseText: string; providerUsed: string }> {
  const ollama = this.getOllamaConfig();
  const gemini = this.getGeminiConfig();
  const openai = this.getOpenAIConfig();

  // =========================================================================
  // STEP 1: Attempt Local Ollama (Gemma 3)
  // =========================================================================
  if (preferredProvider === 'local') {
    try {
      console.log(`Attempting chat with Local Ollama (${ollama.model})...`);
      const formattedHistory = history
        .map((msg: any) => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`)
        .join('\n');
      const fullPrompt = `${systemPrompt}\n\nChat History:\n${formattedHistory}\nUser: ${message}\n\nAssistant Response (JSON format only):`;

      const response = await this.fetchWithTimeout(
        ollama.url,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: ollama.model,
            prompt: fullPrompt,
            format: 'json',
            stream: false,
          }),
        },
        5000, // 5s timeout so your app never hangs if local Mac mini is asleep!
      );

      if (response.ok) {
        const resJson = await response.json();
        if (resJson.response?.trim()) {
          return { responseText: resJson.response.trim(), providerUsed: 'local' };
        }
      }
    } catch (err) {
      console.warn('Ollama chat failed or offline. Trying fallbacks...', err instanceof Error ? err.message : err);
    }
  }

  // =========================================================================
  // STEP 2: Fallback to Google Gemini 2.5 Flash (Free Tier / Ultra-cheap)
  // =========================================================================
  if (preferredProvider === 'gemini' || preferredProvider === 'local') {
    if (gemini.apiKey) {
      try {
        console.log(`Attempting chat with Google Gemini (${gemini.model})...`);
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${gemini.model}:generateContent`;

        // Map history to Gemini's strict alternating user/model format
        const contents: any[] = [];
        let lastRole: string | null = null;

        for (const msg of history) {
          const role = msg.role === 'user' ? 'user' : 'model';
          if (role === lastRole) {
            // Append consecutive same-role messages together to prevent Gemini 400 errors!
            if (contents.length > 0) {
              contents[contents.length - 1].parts[0].text += `\n\n${msg.content}`;
            }
          } else {
            contents.push({ role, parts: [{ text: msg.content }] });
            lastRole = role;
          }
        }

        if (lastRole === 'user') {
          contents[contents.length - 1].parts[0].text += `\n\nUser: ${message}`;
        } else {
          contents.push({ role: 'user', parts: [{ text: message }] });
        }

        const response = await this.fetchWithTimeout(
          url,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-goog-api-key': gemini.apiKey,
            },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemPrompt }] },
              contents: contents,
              generationConfig: { responseMimeType: 'application/json' }, // Enforces structured JSON output!
            }),
          },
          8000,
        );

        if (response.ok) {
          const resJson = await response.json();
          const text = resJson.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (text) {
            return { responseText: text, providerUsed: 'gemini' };
          }
        } else {
          console.warn(`Gemini API returned status ${response.status}: ${await response.text()}`);
        }
      } catch (err) {
        console.warn('Gemini chat failed. Trying OpenAI...', err instanceof Error ? err.message : err);
      }
    }
  }

  // =========================================================================
  // STEP 3: Fallback to OpenAI gpt-4o-mini (Bulletproof Cloud Brain)
  // =========================================================================
  if (preferredProvider === 'openai' || preferredProvider === 'local' || preferredProvider === 'gemini') {
    if (openai.apiKey) {
      try {
        console.log(`Attempting chat with OpenAI (${openai.model})...`);
        const url = 'https://api.openai.com/v1/chat/completions';

        const response = await this.fetchWithTimeout(
          url,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${openai.apiKey}`,
            },
            body: JSON.stringify({
              model: openai.model,
              messages: [
                { role: 'system', content: systemPrompt },
                ...history.map((msg) => ({
                  role: msg.role === 'assistant' ? 'assistant' : 'user',
                  content: msg.content,
                })),
                { role: 'user', content: message },
              ],
              response_format: { type: 'json_object' }, // Native JSON Schema Mode!
            }),
          },
          8000,
        );

        if (response.ok) {
          const resJson = await response.json();
          const text = resJson.choices?.[0]?.message?.content?.trim();
          if (text) {
            return { responseText: text, providerUsed: 'openai' };
          }
        }
      } catch (err) {
        console.error('OpenAI chat failed:', err instanceof Error ? err.message : err);
      }
    }
  }

  throw new Error('All AI providers are currently unavailable or unconfigured');
}
```

---

## ⚙️ 2. Gaining Live Context & Executing Actions (`AiChatService`)

The file `src/services/ai-chat.service.ts` coordinates gathering your live personal and joint financial data, generating a highly structured prompt, calling the AI, and **automatically executing database actions on your behalf**.

### **Context Extraction & Prompt Construction**
```typescript
async processChat(message: string, history: any[], provider = 'local') {
  const supabase = this.getClient();

  // 1. Fetch User Financial Context (automatic Row-Level Security applies!)
  const { data: accounts } = await supabase.from('accounts').select('*');
  const { data: categories } = await supabase.from('categories').select('*');
  const { data: recentTransactions } = await supabase
    .from('transactions')
    .select('*, categories(name)')
    .order('date', { ascending: false })
    .limit(15);

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not found');

  const totalBalance = accounts?.reduce((acc, curr) => acc + (curr.balance || 0), 0) || 0;

  // 2. Format Context for the LLM
  const formattedAccounts = accounts?.map(acc => `- ${acc.name} (${acc.type}): $${acc.balance.toFixed(2)}`).join('\n') || 'No accounts linked';
  const formattedCategories = categories?.map(cat => `- ${cat.name} (${cat.type})`).join('\n') || 'No categories custom created';
  const formattedTransactions = recentTransactions?.map(tx => `- ${tx.type === 'income' ? 'Income' : 'Expense'}: $${tx.amount} on ${tx.date} under "${tx.categories?.name || 'Uncategorized'}" (Note: "${tx.note || ''}")`).join('\n') || 'No recent transactions';

  // 3. System Prompt Construction instructing the AI to output strictly JSON
  const systemPrompt = `You are a premium, sophisticated personal finance copilot...
  You have access to the user's LIVE financial context: Current Balance: $${totalBalance.toFixed(2)}...
  Return your response strictly as a JSON object with this exact schema:
  {
    "reply": "Conversational reply...",
    "action": null | { "type": "create_transaction", "parameters": { ... } }
  }`;

  // 4. Call AiService Fallback Chain
  const { responseText } = await this.aiService.getAiChatCompletion(systemPrompt, history, message, provider);
  const agentData = JSON.parse(responseText);

  // 5. Intercept and Execute Database Actions
  let actionExecutedResult = null;
  if (agentData.action) {
    const { type, parameters = {} } = agentData.action;

    if (type === 'create_transaction') {
      const amountVal = parseFloat(parameters.amount || '0');
      const txType = parameters.type || 'expense';
      const category_name = (parameters.category_name || '').trim();
      const note = parameters.note || 'Logged via AI Copilot';
      const date = parameters.date || new Date().toISOString().split('T')[0];

      // Insert transaction directly into your local database!
      const { data: newTx, error: txError } = await supabase
        .from('transactions')
        .insert({
          user_id: user.id,
          account_id: accounts[0].id, // Default Account ID
          amount: amountVal,
          type: txType,
          date: date,
          note: note,
        })
        .select()
        .single();

      if (!txError) actionExecutedResult = { type: 'create_transaction', data: newTx };
    }
  }

  return {
    reply: agentData.reply,
    actionExecuted: actionExecutedResult,
  };
}
```

---

## 📱 3. How the Frontend Calls & Receives Data

The mobile frontend (`finance-app`) is completely clean of direct database connections. It uses two key utilities to route requests:

### **A. Transparent REST Route Mapping (`src/services/api.ts`)**
The mobile client calls standard, professional REST API routes on Port 3000. Under the hood, the fetch helper maps legacy Supabase edge names to your clean NestJS routes automatically:

```typescript
export const callEdgeFunction = async (functionName: string, method: string = 'POST', body?: any, queryParams?: Record<string, string>) => {
    const { data: { session } } = await supabase.auth.getSession();
    
    // Map legacy names to NestJS Controllers
    let apiPath = functionName;
    if (process.env.EXPO_PUBLIC_BACKEND_URL) {
        if (functionName === 'manage-accounts') apiPath = 'accounts';
        else if (functionName === 'manage-transactions') apiPath = 'transactions';
        else if (functionName === 'manage-categories') apiPath = 'categories';
        else if (functionName === 'manage-budgets') apiPath = 'budgets';
        else if (functionName === 'get-analytics') apiPath = 'analytics';
        else if (functionName === 'dashboard-stats') apiPath = 'dashboard/stats';
        else if (functionName === 'ai-chat') apiPath = 'ai/chat';
        else if (functionName === 'db-query') apiPath = 'db/query';
    }

    const baseUrl = process.env.EXPO_PUBLIC_BACKEND_URL || `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1`;
    const url = `${baseUrl}/${apiPath}${queryString}`;

    const response = await fetch(url, {
        method,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session?.access_token}`, // Secure user authentication!
        },
        body: method !== 'GET' ? JSON.stringify(body) : undefined,
    });

    return await response.json();
};
```

---

### **B. Calling from the Chat Screen (`src/screens/AiChatScreen.tsx`)**
Inside your Chat Screen, sending a message is as simple as sending your input, history, and preferred model parameters, then awaiting the clean JSON payload back!

```typescript
const handleSend = async () => {
    const text = inputText.trim();
    if (!text || isLoading) return;

    // 1. Add user message locally to list
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
        // 2. Fetch with simple JSON parameters (Passing message + history context)
        const result = await callEdgeFunction('ai-chat', 'POST', {
            message: text,
            history: messages.slice(-10).map(m => ({ role: m.role, content: m.content })),
            provider: selectedProvider // E.g. 'local', 'gemini', or 'openai'
        });

        // 3. Add AI conversational response and transaction receipt directly to state!
        const assistantMsg: Message = {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: result.reply,
            actionExecuted: result.actionExecuted, // Displays the visual checkmark receipt!
            timestamp: new Date()
        };
        setMessages(prev => [...prev, assistantMsg]);
    } catch (error) {
        // Handle error...
    } finally {
        setIsLoading(false);
    }
};
```

---

## ⚡ Summary of fallbacks & Offline Reliability
Thanks to this multi-provider setup, your personal finance app is incredibly resilient:
* **Mac mini is on**: Runs 100% locally on Gemma 3 on your local Ollama app for free with zero data leaving your server.
* **Mac mini is off (laptop offline)**: Backend immediately triggers Google Gemini's free tier.
* **Gemini experiences high demand spikes (503)**: It catches the exception in under `100ms` and calls OpenAI's ultra-cheap `gpt-4o-mini` model, returning your data in milliseconds without interrupting your workflow.
