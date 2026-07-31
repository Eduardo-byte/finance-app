export interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  actionExecuted?: any;
  draft?: any; // Change from TransactionDraft to any to support other types like AccountDraft
  choices?: { text: string; value: string }[] | null;
  timestamp: Date;
}

export interface TransactionDraft {
  amount: number;
  description: string;
  categoryName: string;
  categoryId?: string;
  accountId?: string;
  type: "income" | "expense" | "transfer" | "saving" | "debt_payment" | "refund";
  scope: "private" | "shared" | "household";
  confidence: number;
  needsConfirmation: boolean;
}

export interface AiModel {
  id: string;
  name: string;
  icon: string;
  provider: string;
  model: string;
  inputPrice?: string;
  outputPrice?: string;
  bestFor?: string;
}

export const MODELS: AiModel[] = [
  // ⚙️ Core / Local defaults
  {
    id: "default",
    name: "Auto-Fallback",
    icon: "✨",
    provider: "local",
    model: "default",
    bestFor: "Auto-select cheapest fallback models",
  },
  {
    id: "ollama",
    name: "Local Ollama",
    icon: "🦙",
    provider: "ollama",
    model: "gemma3:1b",
    bestFor: "Free and offline local processing",
  },

  // 💬 OpenAI Models (Ranked by Total Cost)
  // {
  //   id: 'gpt-5-nano',
  //   name: 'GPT-5 Nano',
  //   icon: '💬',
  //   provider: 'openai',
  //   model: 'gpt-5-nano',
  //   inputPrice: '$0.05',
  //   outputPrice: '$0.40',
  //   bestFor: 'High-volume translation & strict text sorting',
  // },
  {
    id: "gpt-4.1-nano",
    name: "GPT-4.1 Nano",
    icon: "💬",
    provider: "openai",
    model: "gpt-4.1-nano",
    inputPrice: "$0.10",
    outputPrice: "$0.40",
    bestFor:
      "Cheapest OpenAI model for routing, classification, extraction, translation",
  },
  {
    id: "gpt-4o-mini",
    name: "GPT-4o Mini",
    icon: "💬",
    provider: "openai",
    model: "gpt-4o-mini",
    inputPrice: "$0.15",
    outputPrice: "$0.60",
    bestFor: "Cheap general chat and lightweight multimodal tasks",
  },
  {
    id: "gpt-4.1-mini",
    name: "GPT-4.1 Mini",
    icon: "💬",
    provider: "openai",
    model: "gpt-4.1-mini",
    inputPrice: "$0.40",
    outputPrice: "$1.60",
    bestFor: "Middle OpenAI model for better reasoning, extraction and coding",
  },
  {
    id: "gpt-4.1",
    name: "GPT-4.1",
    icon: "💬",
    provider: "openai",
    model: "gpt-4.1",
    inputPrice: "$2.00",
    outputPrice: "$8.00",
    bestFor: "Best OpenAI non-reasoning model for complex tasks",
  },
  //   {
  //     id: 'gpt-5.4-mini',
  //     name: 'GPT-5.4 Mini',
  //     icon: '💬',
  //     provider: 'openai',
  //     model: 'gpt-5.4-mini',
  //     inputPrice: '$0.75',
  //     outputPrice: '$4.50',
  //     bestFor: 'Cost-effective, general-purpose production',
  //   },
  //   {
  //     id: 'gpt-5.5-pro',
  //     name: 'GPT-5.5 Pro',
  //     icon: '💬',
  //     provider: 'openai',
  //     model: 'gpt-5.5-pro',
  //     inputPrice: '$30.00',
  //     outputPrice: '$180.00',
  //     bestFor: 'Maximum reasoning & complex systems interaction',
  //   },

  // ♊ Google Gemini Models (Ranked by Total Cost)
  {
    id: "gemini-2.5-flash-lite",
    name: "Gemini 2.5 Flash-Lite",
    icon: "♊",
    provider: "gemini",
    model: "gemini-2.5-flash-lite",
    inputPrice: "$0.10",
    outputPrice: "$0.40",
    bestFor: "The cheapest operational baseline available",
  },
  {
    id: "gemini-3.1-flash-lite",
    name: "Gemini 3.1 Flash-Lite",
    icon: "♊",
    provider: "gemini",
    model: "gemini-3.1-flash-lite",
    inputPrice: "$0.25",
    outputPrice: "$1.50",
    bestFor: "Next-gen compact processing at major discount",
  },
  {
    id: "gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    icon: "♊",
    provider: "gemini",
    model: "gemini-2.5-flash",
    inputPrice: "$0.30",
    outputPrice: "$2.50",
    bestFor: "Faster multimodal tasks involving media",
  },
  {
    id: "gemini-3-flash-preview",
    name: "Gemini 3 Flash Preview",
    icon: "♊",
    provider: "gemini",
    model: "gemini-3-flash-preview",
    inputPrice: "$0.50",
    outputPrice: "$3.00",
    bestFor: "Developer testing of the 3.x architecture",
  },
  {
    id: "gemini-3.5-flash",
    name: "Gemini 3.5 Flash",
    icon: "♊",
    provider: "gemini",
    model: "gemini-3.5-flash",
    inputPrice: "$1.50",
    outputPrice: "$9.00",
    bestFor: "Advanced processing and deep text formatting",
  },
  //   {
  //     id: 'gemini-2.5-pro',
  //     name: 'Gemini 2.5 Pro',
  //     icon: '♊',
  //     provider: 'gemini',
  //     model: 'gemini-2.5-pro',
  //     inputPrice: '$1.25',
  //     outputPrice: '$10.00',
  //     bestFor: 'High-quality reasoning up to 200k tokens',
  //   },
  //   {
  //     id: 'gemini-3.1-pro-preview',
  //     name: 'Gemini 3.1 Pro Preview',
  //     icon: '♊',
  //     provider: 'gemini',
  //     model: 'gemini-3.1-pro-preview',
  //     inputPrice: '$2.00',
  //     outputPrice: '$12.00',
  //     bestFor: 'Premium reasoning and multi-step complex tasks',
  //   },
];
