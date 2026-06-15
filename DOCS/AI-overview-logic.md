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
      (gemma3:1b / localhost) (gemini-2.5-flash-lite)  (gpt-5-nano / cloud)
```

---

## 📂 File Registry Directory

The decoupled AI logic is modularized across these specific files:

| Component | Repository | File Path | Responsibility |
| :--- | :--- | :--- | :--- |
| **Model Constants** | Backend | `src/services/ai/models.ts` | Centralizes model IDs, provider parameters, and fallback configurations. |
| **Types & Parsers** | Backend | `src/services/ai/types.ts` | Shared DTOs (`Account`, `Category`, `Budget`, etc.) and type-safe parameter parsers. |
| **Prompt Compiler** | Backend | `src/services/ai/prompts.ts` | Dynamically builds chat instructions (`buildSystemPrompt`) and dashboard prompts (`buildDashboardInsightsPrompt`). |
| **Action Executor** | Backend | `src/services/ai/actions.ts` | Handles DB transactions for all 13 core actions (transactions, budgets, categories, goals, bills). |
| **Orchestrator** | Backend | `src/services/ai-chat.service.ts` | Core logic file that coordinates fetching user data, compiles prompts, and invokes actions. |
| **Completion Brain** | Backend | `src/services/ai.service.ts` | Gathers context, builds system prompts, and executes DB actions. |
| **AI Chat Controller** | Backend | `src/controllers/ai-chat.controller.ts` | Exposes standard POST `/ai/chat` endpoint. |
| **Pino requestLogger**  | Backend | `src/middleware/request-logger.middleware.ts`| Intercepts and logs all request/response cycles in high fidelity. |
| **API Network Fetcher** | Frontend | `src/services/api.ts` | Maps legacy edge functions to clean NestJS routes. |
| **Mock Supabase Client**| Frontend | `src/services/supabase.ts` | Emulates database queries, redirecting them to NestJS. |
| **Frontend Config** | Frontend | `src/types/ai.ts` | Centralizes the list of 14 active models, names, providers, icons, and pricing metadata. |
| **AI Chat Screen** | Frontend | `src/screens/AiChatScreen.tsx` | UI screen representing the Copilot Cockpit. |

---

## 💻 1. The Core AI Fallback Engine (`AiService`)

The file `src/services/ai.service.ts` contains the exact code to coordinate your **Local-to-Cloud fallback chain**. If Ollama is asleep or offline, the engine automatically catches the error and moves to the cloud, resolving default models from your central `ai/models.ts` configuration sheet.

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
  model?: string,
): Promise<{ responseText: string; providerUsed: string }> {
  const ollama = this.getOllamaConfig();
  const gemini = this.getGeminiConfig();
  const openai = this.getOpenAIConfig();

  const ollamaModel = model && model !== 'default' ? model : ollama.model;
  const geminiModel = model && model !== 'default' ? model : gemini.model;
  const openaiModel = model && model !== 'default' ? model : openai.model;

  // =========================================================================
  // STEP 1: Attempt Local Ollama (Gemma 3)
  // =========================================================================
  if (preferredProvider === 'local' || preferredProvider === 'ollama') {
    try {
      console.log(`Attempting chat with Local Ollama (${ollamaModel})...`);
      const formattedHistory = history
        .map(
          (msg) =>
            `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`,
        )
        .join('\n');
      const fullPrompt = `${systemPrompt}\n\nChat History:\n${formattedHistory}\nUser: ${message}\n\nAssistant Response (JSON format only):`;

      const response = await this.fetchWithTimeout(
        ollama.url,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: ollamaModel,
            prompt: fullPrompt,
            format: 'json',
            stream: false,
          }),
        },
        5000, // 5s timeout so your app never hangs if local computer is asleep!
      );

      if (response.ok) {
        const resJson = await response.json();
        if (resJson.response?.trim()) {
          return {
            responseText: resJson.response.trim(),
            providerUsed: 'ollama',
          };
        }
      } else if (preferredProvider === 'ollama') {
        throw new Error(
          `Ollama API returned status ${response.status}: ${await response.text()}`,
        );
      }
    } catch (err) {
      console.warn(
        'Ollama chat failed or offline. Checking fallbacks...',
        err instanceof Error ? err.message : err,
      );
      if (preferredProvider === 'ollama') {
        throw err;
      }
    }
  }

  // =========================================================================
  // STEP 2: Fallback to Google Gemini 2.5 Flash-Lite (Free Tier / Ultra-cheap)
  // =========================================================================
  if (preferredProvider === 'gemini' || preferredProvider === 'local') {
    if (gemini.apiKey) {
      try {
        console.log(`Attempting chat with Google Gemini (${geminiModel})...`);
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent`;

        // Map history to Gemini's strict alternating user/model format
        const contents: GeminiContent[] = [];
        let lastRole: string | null = null;

        for (const msg of history) {
          const role = msg.role === 'user' ? 'user' : 'model';
          if (role === lastRole) {
            // Append consecutive same-role messages together to prevent Gemini 400 errors!
            if (contents.length > 0 && contents[contents.length - 1]) {
              contents[contents.length - 1].parts[0].text += `\n\n${msg.content}`;
            }
          } else {
            contents.push({
              role: role,
              parts: [{ text: msg.content }],
            });
            lastRole = role;
          }
        }

        if (lastRole === 'user' && contents[contents.length - 1]) {
          contents[contents.length - 1].parts[0].text += `\n\nUser: ${message}`;
        } else {
          contents.push({
            role: 'user',
            parts: [{ text: message }],
          });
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
              systemInstruction: {
                parts: [{ text: systemPrompt }],
              },
              contents: contents,
              generationConfig: {
                responseMimeType: 'application/json', // Enforces structured JSON output!
              },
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
          const errText = await response.text();
          console.warn(`Gemini API returned status ${response.status}: ${errText}`);
          if (preferredProvider === 'gemini') {
            throw new Error(`Gemini API returned status ${response.status}: ${errText}`);
          }
        }
      } catch (err) {
        console.warn(
          'Gemini chat failed. Checking fallbacks...',
          err instanceof Error ? err.message : err,
        );
        if (preferredProvider === 'gemini') {
          throw err;
        }
      }
    } else if (preferredProvider === 'gemini') {
      throw new Error('Google Gemini API key is missing');
    }
  }

  // =========================================================================
  // STEP 3: Fallback to OpenAI gpt-5-nano (Bulletproof Cloud Brain)
  // =========================================================================
  if (preferredProvider === 'openai' || preferredProvider === 'local') {
    if (openai.apiKey) {
      try {
        console.log(`Attempting chat with OpenAI (${openaiModel})...`);
        const url = 'https://api.openai.com/v1/chat/completions';

        const messages = [
          { role: 'system', content: systemPrompt },
          ...history.map((msg) => ({
            role: msg.role === 'assistant' ? 'assistant' : 'user',
            content: msg.content,
          })),
          { role: 'user', content: message },
        ];

        const response = await this.fetchWithTimeout(
          url,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${openai.apiKey}`,
            },
            body: JSON.stringify({
              model: openaiModel,
              messages: messages,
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
        } else {
          const errText = await response.text();
          console.warn(`OpenAI API returned status ${response.status}: ${errText}`);
          if (preferredProvider === 'openai') {
            throw new Error(`OpenAI API returned status ${response.status}: ${errText}`);
          }
        }
      } catch (err) {
        console.error(
          'OpenAI chat failed:',
          err instanceof Error ? err.message : err,
        );
        if (preferredProvider === 'openai') {
          throw err;
        }
      }
    } else if (preferredProvider === 'openai') {
      throw new Error('OpenAI API key is missing');
    }
  }

  throw new Error('All AI providers are currently unavailable or unconfigured');
}
```

---

## ⚙️ 2. Gaining Live Context & Executing Actions (`AiChatService`)

The file `src/services/ai-chat.service.ts` coordinates gathering your live personal and joint financial data, dynamically compiling prompts via `src/services/ai/prompts.ts`, invoking completions, and delegating action mutations cleanly to `src/services/ai/actions.ts`.

### **The Clean Orchestration Lifecycle**
```typescript
async processChat(
  message: string,
  history: { role: string; content: string }[],
  provider = 'local',
  model?: string,
) {
  const supabase = this.getClient();

  const userRes = await supabase.auth.getUser();
  const user = userRes.data.user;
  if (!user) throw new Error('User not found');

  // 1. Fetch ALL Financial Endpoints Context (automatic RLS applies)
  const accountsRes = await supabase.from('accounts').select('*');
  const accounts: Account[] | null = accountsRes.data as Account[];

  const categoriesRes = await supabase.from('categories').select('*');
  const categories: Category[] | null = categoriesRes.data as Category[];

  const recentTransactionsRes = await supabase
    .from('transactions')
    .select('*, categories(name)')
    .order('date', { ascending: false })
    .limit(150);
  const recentTransactions: Transaction[] | null =
    recentTransactionsRes.data as Transaction[];

  const budgetsRes = await supabase
    .from('budgets')
    .select('*, categories(name)');
  const budgets: Budget[] | null = budgetsRes.data as Budget[];

  const recurringBillsRes = await supabase
    .from('recurring_transactions')
    .select('*')
    .eq('is_active', true);
  const recurringBills: RecurringBill[] | null =
    recurringBillsRes.data as RecurringBill[];

  const savingGoalsRes = await supabase.from('saving_goals').select('*');
  const savingGoals: SavingGoal[] | null =
    savingGoalsRes.data as SavingGoal[];

  const totalBalance =
    accounts?.reduce((acc, curr) => acc + (curr.balance || 0), 0) || 0;

  // 2. Format Context from ALL Endpoints for the LLM
  const formattedAccounts =
    accounts
      ?.map(
        (acc) => `- ${acc.name} (${acc.type}): $${acc.balance.toFixed(2)}`,
      )
      .join('\n') || 'No accounts linked';

  const formattedCategories =
    categories?.map((cat) => `- ${cat.name} (${cat.type})`).join('\n') ||
    'No categories custom created';

  const formattedTransactions =
    recentTransactions
      ?.map((tx) => {
        const catRaw = tx.categories;
        const cat = Array.isArray(catRaw) ? catRaw[0] : catRaw;
        const catName = cat?.name || 'Uncategorized';
        return `- ${tx.type === 'income' ? 'Income' : 'Expense'}: $${tx.amount} on ${tx.date} under "${catName}" (Note: "${tx.note || ''}")`;
      })
      .join('\n') || 'No recent transactions';

  const formattedBudgets =
    budgets
      ?.map((b) => {
        const catRaw = b.categories;
        const cat = Array.isArray(catRaw) ? catRaw[0] : catRaw;
        const catName = cat?.name || 'Category';
        return `- Budget for "${catName}": Limit of $${b.amount.toFixed(2)} (Month: ${b.month}/${b.year})`;
      })
      .join('\n') || 'No category limits or budgets set';

  const formattedBills =
    recurringBills
      ?.map(
        (b) =>
          `- Recurring Subscription/Bill: $${b.amount.toFixed(2)} (${b.frequency}), Next billing date: ${b.next_run_date || 'N/A'} (Note: "${b.note || ''}")`,
      )
      .join('\n') || 'No active recurring subscriptions or bills';

  const formattedSavingGoals =
    savingGoals
      ?.map(
        (s) =>
          `- Saving Goal: "${s.name}" - Target: $${s.target_amount.toFixed(2)}, Current Saved: $${s.current_amount.toFixed(2)} (Target Date: ${s.target_date || 'N/A'})`,
      )
      .join('\n') || 'No savings goals set';

  // 3. Compile prompt dynamically from src/services/ai/prompts.ts
  const systemPrompt = buildSystemPrompt({
    totalBalance,
    formattedAccounts,
    formattedBudgets,
    formattedSavingGoals,
    formattedBills,
    formattedCategories,
    formattedTransactions,
  });

  // 4. Send query through the fault-tolerant provider fallback
  const { responseText } = await this.aiService.getAiChatCompletion(
    systemPrompt,
    history,
    message,
    provider,
    model,
  );

  console.log('AI Copilot Agent Response:', responseText);
  const agentData = this.cleanAndParseJson(responseText) as unknown as AgentData;

  let actionExecutedResult: Record<string, unknown> | null = null;

  // 5. Intercept and Execute Database Actions in src/services/ai/actions.ts
  if (agentData.action) {
    actionExecutedResult = await executeAction(
      supabase,
      agentData.action,
      user,
      categories || [],
      accounts || [],
    );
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
export const callEdgeFunction = async (
    functionName: string,
    method: string = 'POST',
    body?: any,
    queryParams?: Record<string, string>,
    isRetry: boolean = false
): Promise<any> => {
    const { data: { session } } = await supabase.auth.getSession();
    
    let queryString = '';
    if (queryParams) {
        queryString = '?' + new URLSearchParams(queryParams).toString();
    } else if (body?.id) {
        queryString = `?id=${body.id}`;
    }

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

    const baseUrl = process.env.EXPO_PUBLIC_BACKEND_URL;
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
Inside your Chat Screen, sending a message is as simple as sending your input, history, and the modular imported `MODELS` parameters, then awaiting the clean JSON payload back!

```typescript
const handleSend = async () => {
    const text = inputText.trim();
    if (!text || isLoading) return;

    setInputText('');
    const userMsgId = Date.now().toString();
    const userMsg: Message = {
        id: userMsgId,
        role: 'user',
        content: text,
        timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
        // Build simple conversation history
        const history = messages
            .slice(-10) // Limit to last 10 messages for token efficiency
            .filter(m => m.id !== 'welcome')
            .map(m => ({
                role: m.role,
                content: m.content
            }));

        // Fetch with modular MODELS array imported from '../types/ai'
        const result = await callEdgeFunction('ai-chat', 'POST', {
            message: text,
            history,
            provider: selectedModel.provider,
            model: selectedModel.model
        });

        const assistantMsg: Message = {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: result.reply,
            actionExecuted: result.actionExecuted, // Displays interactive receipts!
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
* **LLM Provider Overrides**: Centralized fallbacks are linked to your matrices. OpenAI queries route to **`gpt-5-nano`** ($0.05/$0.40) by default, while Gemini queries route directly to the cheapest baseline **`gemini-2.5-flash-lite`** ($0.10/$0.40).
* **Mathematical rule fallbacks**: If Ollama or cloud connections fail completely when calculating insights, the backend initiates its static rule engine to populate balances, category caps warnings, monthly savings rate, and liquidity status cleanly on the front screen.
* **Resilient local model processing**: If Ollama is active on your device, LLaMA-based local instances process structured JSON templates completely for free and entirely offline, maintaining complete server-independent privacy!
