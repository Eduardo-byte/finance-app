export type AiCloudOrLocalProvider = "openai" | "gemini" | "ollama";

export type AiProviderTier = "on_device" | AiCloudOrLocalProvider;

export type AiTierModelPreferences = Partial<Record<AiProviderTier, string>>;

export type AiModelIconKind = "auto" | AiProviderTier;

export interface AiChoiceOption {
  text: string;
  value: string;
}

export interface AiDraftEditableField {
  key: string;
  label: string;
  fieldType: "text" | "number" | "date" | "select" | "boolean";
  value: unknown;
  options?: { label: string; value: string }[];
  required?: boolean;
}

export interface AiActionDraft {
  actionType?: string;
  domain?: string;
  title?: string;
  summary?: string;
  riskLevel?: "normal" | "destructive";
  editableFields?: AiDraftEditableField[];
  payload?: Record<string, unknown>;
  confidence?: number;
  needsConfirmation?: boolean;
  // Legacy flat fields kept for TransactionDraftCard & AccountDraftCard
  type?: string;
  amount?: number;
  description?: string;
  categoryName?: string;
  categoryId?: string;
  accountId?: string;
  savingGoalId?: string;
  scope?: "private" | "shared" | "household";
  date?: string;
  payerId?: string;
  allocatedUserId?: string;
  allocationMode?: string;
  responsibility_type?: string;
  transfer_to_account_id?: string;
  status?: string;
  name?: string;
  account_type?: string;
  balance?: number;
  is_joint?: boolean;
  account_purpose?: string;
  included_in_safe_to_spend?: boolean;
}

export interface TransactionDraft extends AiActionDraft {
  amount: number;
  description: string;
  categoryName: string;
  type:
    | "income"
    | "expense"
    | "transfer"
    | "saving"
    | "debt_payment"
    | "refund";
  scope: "private" | "shared" | "household";
  confidence: number;
  needsConfirmation: boolean;
}

export interface AiConfirmedActionReceipt {
  success: boolean;
  actionType: string;
  domain: string;
  summary: string;
  data?: unknown;
  nextSteps?: AiChoiceOption[];
}

export interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  receipt?: AiConfirmedActionReceipt | null;
  actionExecuted?: { type?: string; data?: Record<string, unknown> } | null;
  draft?: AiActionDraft | null;
  choices?: AiChoiceOption[] | null;
  nextSteps?: AiChoiceOption[] | null;
  providerUsed?: string;
  modelUsed?: string;
  timestamp: Date;
}

export interface AiModelOption {
  id: string;
  name: string;
  provider: "auto" | AiProviderTier;
  model: string;
  group: "smart_default" | "on_device" | "openai" | "gemini" | "ollama";
  tier: string;
  bestFor: string;
  isDefault: boolean;
  available: boolean;
  discoveredDynamically: boolean;
}

export interface AiProviderOrderPreset {
  id: "phone_first" | "mac_first" | "openai_first" | "gemini_first";
  label: string;
  description: string;
  order: AiProviderTier[];
}

export interface AiModelsDiscoveryResponse {
  defaultProviderOrder: AiProviderTier[];
  providerOrderPresets: AiProviderOrderPreset[];
  providers: {
    openai: { configured: boolean; defaultModel: string };
    gemini: { configured: boolean; defaultModel: string };
    ollama: {
      reachable: boolean;
      activeHost: string | null;
      hostsChecked: number;
      installedModels: string[];
      defaultModel: string;
    };
  };
  models: AiModelOption[];
}

export const DEFAULT_AI_PROVIDER_ORDER: AiProviderTier[] = [
  "openai",
  "gemini",
  "ollama",
  "on_device",
];

export const AI_PROVIDER_LABELS: Record<AiProviderTier, string> = {
  on_device: "Phone (On-Device)",
  ollama: "Mac (Local Ollama)",
  openai: "OpenAI Cloud",
  gemini: "Google Gemini",
};

export const AI_PROVIDER_ORDER_PRESETS: AiProviderOrderPreset[] = [
  {
    id: "phone_first",
    label: "Phone First",
    description: "Phone -> Mac -> OpenAI -> Gemini",
    order: ["on_device", "ollama", "openai", "gemini"],
  },
  {
    id: "mac_first",
    label: "Mac First",
    description: "Mac -> Phone -> OpenAI -> Gemini",
    order: ["ollama", "on_device", "openai", "gemini"],
  },
  {
    id: "openai_first",
    label: "OpenAI First",
    description: "OpenAI -> Gemini -> Mac -> Phone",
    order: ["openai", "gemini", "ollama", "on_device"],
  },
  {
    id: "gemini_first",
    label: "Gemini First",
    description: "Gemini -> OpenAI -> Mac -> Phone",
    order: ["gemini", "openai", "ollama", "on_device"],
  },
];

export interface AiTierPresetChoice {
  model: string;
  label: string;
  note: string;
}

export const AI_TIER_MODEL_PRESETS: Record<
  AiProviderTier,
  AiTierPresetChoice[]
> = {
  on_device: [
    {
      model: "gemma-4-e4b",
      label: "Gemma 4 E4B",
      note: "Best quality (12+ GB RAM)",
    },
    {
      model: "gemma-4-e2b",
      label: "Gemma 4 E2B",
      note: "Fast & light (8 GB RAM)",
    },
  ],
  ollama: [
    {
      model: "gemma4:latest",
      label: "Gemma 4 (Latest)",
      note: "Default private Mac",
    },
    { model: "gemma4:12b", label: "Gemma 4 12B", note: "Desktop reasoning" },
    { model: "gemma4:e4b", label: "Gemma 4 E4B", note: "Edge 4B Mac" },
    { model: "gemma4:e2b", label: "Gemma 4 E2B", note: "Fast local Mac" },
    { model: "llama3.2:3b", label: "Llama 3.2 3B", note: "Compact local" },
  ],
  openai: [
    { model: "gpt-5.4-nano", label: "GPT-5.4 Nano", note: "Lowest cost" },
    { model: "gpt-5.4-mini", label: "GPT-5.4 Mini", note: "Everyday default" },
    { model: "gpt-5.4", label: "GPT-5.4", note: "Multi-step planning" },
    { model: "gpt-5.4-pro", label: "GPT-5.4 Pro", note: "Deepest strategy" },
  ],
  gemini: [
    {
      model: "gemini-3.5-flash-lite",
      label: "Gemini 3.5 Flash-Lite",
      note: "Lowest cost",
    },
    {
      model: "gemini-3.8-flash",
      label: "Gemini 3.8 Flash",
      note: "Fast default",
    },
    {
      model: "gemini-4-hydrogen",
      label: "Gemini 4 Hydrogen",
      note: "Structured planning",
    },
    {
      model: "gemini-4-neon",
      label: "Gemini 4 Neon",
      note: "Deepest reasoning",
    },
  ],
};

export const DEFAULT_MODELS: AiModelOption[] = [
  {
    id: "auto",
    name: "Auto (My Order)",
    provider: "auto",
    model: "default",
    group: "smart_default",
    tier: "Smart Default",
    bestFor: "Follows your Settings provider priority order",
    isDefault: true,
    available: true,
    discoveredDynamically: false,
  },
  // OpenAI Cloud (4 Active GA)
  {
    id: "gpt-5.4-nano",
    name: "GPT-5.4 Nano",
    provider: "openai",
    model: "gpt-5.4-nano",
    group: "openai",
    tier: "Cheapest",
    bestFor: "Fast lowest-cost OpenAI tasks",
    isDefault: false,
    available: true,
    discoveredDynamically: false,
  },
  {
    id: "gpt-5.4-mini",
    name: "GPT-5.4 Mini",
    provider: "openai",
    model: "gpt-5.4-mini",
    group: "openai",
    tier: "Default",
    bestFor: "Balanced everyday financial copilot",
    isDefault: true,
    available: true,
    discoveredDynamically: false,
  },
  {
    id: "gpt-5.4",
    name: "GPT-5.4",
    provider: "openai",
    model: "gpt-5.4",
    group: "openai",
    tier: "Flagship",
    bestFor: "Multi-step planning and analysis",
    isDefault: false,
    available: true,
    discoveredDynamically: false,
  },
  {
    id: "gpt-5.4-pro",
    name: "GPT-5.4 Pro",
    provider: "openai",
    model: "gpt-5.4-pro",
    group: "openai",
    tier: "Best",
    bestFor: "Deep cash-flow and debt strategy",
    isDefault: false,
    available: true,
    discoveredDynamically: false,
  },
  // Google Gemini Cloud (4 Active GA)
  {
    id: "gemini-3.5-flash-lite",
    name: "Gemini 3.5 Flash-Lite",
    provider: "gemini",
    model: "gemini-3.5-flash-lite",
    group: "gemini",
    tier: "Cheapest",
    bestFor: "Lightweight replies",
    isDefault: false,
    available: true,
    discoveredDynamically: false,
  },
  {
    id: "gemini-3.8-flash",
    name: "Gemini 3.8 Flash",
    provider: "gemini",
    model: "gemini-3.8-flash",
    group: "gemini",
    tier: "Default",
    bestFor: "Fast agentic Gemini default",
    isDefault: true,
    available: true,
    discoveredDynamically: false,
  },
  {
    id: "gemini-4-hydrogen",
    name: "Gemini 4 Hydrogen",
    provider: "gemini",
    model: "gemini-4-hydrogen",
    group: "gemini",
    tier: "Upper-Middle",
    bestFor: "Structured planning and summaries",
    isDefault: false,
    available: true,
    discoveredDynamically: false,
  },
  {
    id: "gemini-4-neon",
    name: "Gemini 4 Neon",
    provider: "gemini",
    model: "gemini-4-neon",
    group: "gemini",
    tier: "Best",
    bestFor: "Deep multi-year financial reasoning",
    isDefault: false,
    available: true,
    discoveredDynamically: false,
  },
  // Mac Local Ollama
  {
    id: "ollama-gemma4-latest",
    name: "Ollama Gemma 4",
    provider: "ollama",
    model: "gemma4:latest",
    group: "ollama",
    tier: "Local Default",
    bestFor: "Private Mac Ollama default",
    isDefault: true,
    available: false,
    discoveredDynamically: false,
  },
  {
    id: "ollama-gemma4-12b",
    name: "Ollama Gemma 4 12B",
    provider: "ollama",
    model: "gemma4:12b",
    group: "ollama",
    tier: "Local Desktop",
    bestFor: "Desktop-grade private local Gemma 4",
    isDefault: false,
    available: false,
    discoveredDynamically: false,
  },
  {
    id: "ollama-gemma4-e4b",
    name: "Ollama Gemma 4 E4B",
    provider: "ollama",
    model: "gemma4:e4b",
    group: "ollama",
    tier: "Local Edge 4B",
    bestFor: "Private Mac Ollama Edge 4B (E4B <-> E2B)",
    isDefault: false,
    available: false,
    discoveredDynamically: false,
  },
  {
    id: "ollama-gemma4-e2b",
    name: "Ollama Gemma 4 E2B",
    provider: "ollama",
    model: "gemma4:e2b",
    group: "ollama",
    tier: "Local Fast",
    bestFor: "Fast private local model (E2B <-> E4B)",
    isDefault: false,
    available: false,
    discoveredDynamically: false,
  },
  {
    id: "ollama-llama3.2-3b",
    name: "Ollama Llama 3.2 3B",
    provider: "ollama",
    model: "llama3.2:3b",
    group: "ollama",
    tier: "Local Compact",
    bestFor: "Compact local Llama option",
    isDefault: false,
    available: false,
    discoveredDynamically: false,
  },
];

// Alias kept for backwards compatibility with any caller importing MODELS
export const MODELS = DEFAULT_MODELS;
