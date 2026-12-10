import * as fs from "fs";
import * as path from "path";
import apiClient from "../services/core/apiClient";
import {
  AI_CHAT_REQUEST_TIMEOUT_MS,
  AiChatService,
} from "../ai/services/aiChat";
import {
  AI_PROVIDER_ORDER_PRESETS,
  DEFAULT_AI_PROVIDER_ORDER,
  DEFAULT_MODELS,
} from "../ai/types/ai";
import { useFinanceRefreshStore } from "../store/useFinanceRefreshStore";
import { dedupeChatPills } from "../ai/utils/pillDedupe";
import {
  EMPTY_AI_REPLY_FALLBACK,
  OFFLINE_AI_ERROR_FALLBACK,
  formatAiChatErrorMessage,
  resolveAssistantReply,
} from "../ai/utils/chatResponseGuard";

jest.mock("../services/core/apiClient", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

describe("Phase 9B, Milestone 9B.4 — Modular Frontend AI Copilot", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useFinanceRefreshStore.setState({
      refreshVersion: 0,
      lastUpdatedDomain: null,
    });
  });

  it("enforces Rule F16 active model catalog with zero deprecated models and zero emojis", () => {
    const bannedPatterns = [
      "gemma3:1b",
      "gemini-2.5-",
      "gemini-3.1-flash-lite",
      "gemini-3.6-flash",
      "gpt-4o-mini",
      "gpt-4.1",
      "gpt-5-nano",
    ];
    const emojiRe = /\p{Extended_Pictographic}/u;

    expect(DEFAULT_AI_PROVIDER_ORDER).toEqual([
      "openai",
      "gemini",
      "ollama",
      "on_device",
    ]);
    expect(AI_PROVIDER_ORDER_PRESETS.map((p) => p.id)).toEqual([
      "phone_first",
      "mac_first",
      "openai_first",
      "gemini_first",
    ]);

    for (const model of DEFAULT_MODELS) {
      const lower = model.model.toLowerCase();
      for (const banned of bannedPatterns) {
        expect(lower).not.toContain(banned);
      }
      expect(emojiRe.test(model.name)).toBe(false);
      expect(emojiRe.test(model.bestFor)).toBe(false);
    }
    const defaultOllama = DEFAULT_MODELS.find(
      (model) => model.provider === "ollama" && model.isDefault,
    );
    expect(defaultOllama?.model).toBe("gemma4:latest");
  });

  it("wires AiChatService.getModels, chat (with 120s timeout & providerOrder), scanReceipt (120s timeout), and confirmAction to backend routes", async () => {
    (apiClient.get as jest.Mock).mockResolvedValueOnce({ models: DEFAULT_MODELS });
    await AiChatService.getModels();
    expect(apiClient.get).toHaveBeenCalledWith("/ai/models");

    (apiClient.post as jest.Mock).mockResolvedValueOnce({ reply: "OK" });
    await AiChatService.chat({
      message: "Show my budgets",
      history: [],
      provider: "auto",
      model: "default",
      providerOrder: ["ollama", "openai", "gemini"],
    });
    expect(AI_CHAT_REQUEST_TIMEOUT_MS).toBe(120000);
    expect(apiClient.post).toHaveBeenCalledWith(
      "/ai/chat",
      {
        message: "Show my budgets",
        history: [],
        provider: "auto",
        model: "default",
        providerOrder: ["ollama", "openai", "gemini"],
      },
      { timeout: 120000 },
    );

    (apiClient.post as jest.Mock).mockResolvedValueOnce({ reply: "Scanned" });
    await AiChatService.scanReceipt({
      imageBase64: "abc123",
      mimeType: "image/jpeg",
    });
    expect(apiClient.post).toHaveBeenCalledWith(
      "/ai/receipt/scan",
      {
        imageBase64: "abc123",
        mimeType: "image/jpeg",
      },
      { timeout: 120000 },
    );

    (apiClient.post as jest.Mock).mockResolvedValueOnce({
      success: true,
      actionType: "create_budget",
      domain: "budgets",
      summary: "Created budget.",
    });
    await AiChatService.confirmAction({
      actionType: "create_budget",
      payload: { category_name: "Groceries", amount: 400 },
    });
    expect(apiClient.post).toHaveBeenCalledWith("/ai/confirm-action", {
      actionType: "create_budget",
      payload: { category_name: "Groceries", amount: 400 },
    });
  });

  it("triggers live app refresh counter when an AI draft is confirmed", () => {
    expect(useFinanceRefreshStore.getState().refreshVersion).toBe(0);
    useFinanceRefreshStore.getState().triggerRefresh("budgets");
    expect(useFinanceRefreshStore.getState().refreshVersion).toBe(1);
    expect(useFinanceRefreshStore.getState().lastUpdatedDomain).toBe("budgets");
  });

  it("enforces the <500 line cap on every TSX file under src/ai/", () => {
    const aiDir = path.resolve(__dirname, "..", "ai");
    const tsxFiles: string[] = [];

    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else if (entry.name.endsWith(".tsx")) {
          tsxFiles.push(full);
        }
      }
    };
    walk(aiDir);

    expect(tsxFiles.length).toBeGreaterThanOrEqual(8);
    for (const file of tsxFiles) {
      const lineCount = fs.readFileSync(file, "utf8").split(/\r?\n/).length;
      expect(lineCount).toBeLessThan(500);
    }
  });

  it("forbids local storage (SecureStore / AsyncStorage / localStorage) in user settings & theme stores", () => {
    const storeFiles = [
      path.resolve(__dirname, "..", "store", "useSettingsStore.ts"),
      path.resolve(__dirname, "..", "store", "useThemeStore.ts"),
    ];

    for (const file of storeFiles) {
      const source = fs.readFileSync(file, "utf8");
      expect(source).not.toMatch(/expo-secure-store|SecureStore|AsyncStorage|localStorage/);
    }
  });

  it("harmonizes green choices and grey nextSteps without duplicate paraphrased buttons", () => {
    const duplicateAccounts = dedupeChatPills(
      [
        { text: "HSBC Main", value: "Use HSBC Main" },
        { text: "Lloyds Joint Current", value: "Use Lloyds Joint Current" },
      ],
      [
        { text: "Use HSBC Main", value: "Log this coffee from HSBC Main" },
        {
          text: "Use Lloyds Joint Current",
          value: "Log this coffee from Lloyds Joint Current",
        },
      ],
      false,
    );
    expect(duplicateAccounts.choices).toHaveLength(2);
    expect(duplicateAccounts.nextSteps).toHaveLength(0);

    const coffeeAmounts = dedupeChatPills(
      [
        { text: "£2.50", value: "£2.50" },
        { text: "£3.00", value: "£3.00" },
        { text: "£4.00", value: "£4.00" },
      ],
      [
        { text: "Use a different amount", value: "Use a different amount" },
        {
          text: "Make it a dining out expense",
          value: "Make it a dining out expense",
        },
        {
          text: "Show recent transactions",
          value: "Show recent transactions",
        },
      ],
      false,
    );
    expect(coffeeAmounts.choices).toHaveLength(3);
    expect(coffeeAmounts.nextSteps).toHaveLength(3);

    const pendingDraft = dedupeChatPills(
      null,
      [{ text: "Show dashboard", value: "Show dashboard" }],
      true,
    );
    expect(pendingDraft.nextSteps).toHaveLength(0);
  });

  it("wires live AI mutation auto-refresh into Dashboard, Transactions, Analytics, and all 5 Money Hub tabs", () => {
    const subscribedFiles = [
      path.resolve(__dirname, "..", "screens", "dashboard", "DashboardScreen.tsx"),
      path.resolve(__dirname, "..", "screens", "transactions", "TransactionsScreen.tsx"),
      path.resolve(__dirname, "..", "screens", "analytics", "AnalyticsScreen.tsx"),
      path.resolve(__dirname, "..", "components", "money-hub", "AccountsTab.tsx"),
      path.resolve(__dirname, "..", "components", "money-hub", "BudgetsTab.tsx"),
      path.resolve(__dirname, "..", "components", "money-hub", "CategoriesTab.tsx"),
      path.resolve(__dirname, "..", "hooks", "useCalendarAndBills.ts"),
      path.resolve(__dirname, "..", "hooks", "useDebtsHub.ts"),
      path.resolve(__dirname, "..", "components", "money-hub", "SavingsTab.tsx"),
    ];

    for (const file of subscribedFiles) {
      const source = fs.readFileSync(file, "utf8");
      expect(source).toContain("useRefreshOnAiMutation");
    }
  });

  it("keeps PageAiInsight emoji-free and guards dedupeChatPills against non-string entries", () => {
    const insightSource = fs.readFileSync(
      path.resolve(__dirname, "..", "ai", "components", "PageAiInsight.tsx"),
      "utf8",
    );
    expect(/\p{Extended_Pictographic}/u.test(insightSource)).toBe(false);

    const safe = dedupeChatPills(
      [{ text: 123 as unknown as string, value: "bad" }, { text: "OK", value: "OK" }],
      [{ text: null as unknown as string, value: "bad" }],
      false,
    );
    expect(safe.choices).toEqual([{ text: "OK", value: "OK" }]);
    expect(safe.nextSteps).toEqual([]);
  });

  it("guards against empty AI chat replies and surfaces informative backend 503 messages (Milestone 11.1B)", () => {
    expect(resolveAssistantReply("  Your balance is £450.00.  ")).toBe(
      "Your balance is £450.00.",
    );
    expect(resolveAssistantReply("")).toBe(EMPTY_AI_REPLY_FALLBACK);
    expect(resolveAssistantReply(undefined)).toBe(EMPTY_AI_REPLY_FALLBACK);

    const missingModelHint =
      'Model "gemma4:e4b" is not installed on your local Ollama host. Installed models: gemma4:12b, gemma4:latest.';
    expect(formatAiChatErrorMessage(new Error(missingModelHint))).toBe(
      missingModelHint,
    );
    expect(formatAiChatErrorMessage(new Error("Network Error"))).toBe(
      OFFLINE_AI_ERROR_FALLBACK,
    );
    expect(
      formatAiChatErrorMessage(new Error("Request failed with status code 500")),
    ).toBe(OFFLINE_AI_ERROR_FALLBACK);

    const chatThreadSource = fs.readFileSync(
      path.resolve(__dirname, "..", "ai", "components", "AiChatThread.tsx"),
      "utf8",
    );
    expect(chatThreadSource).toContain("resolveAssistantReply");
    expect(chatThreadSource).toContain("formatAiChatErrorMessage");
  });
});
