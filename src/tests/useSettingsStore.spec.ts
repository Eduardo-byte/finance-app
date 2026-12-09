import { Alert } from "react-native";
import { useSettingsStore } from "../store/useSettingsStore";
import { useThemeStore } from "../store/useThemeStore";
import { UserService } from "../services/user/user";

jest.mock("../services/user/user", () => ({
  UserService: {
    getProfile: jest.fn(),
    updateProfile: jest.fn(),
  },
}));

describe("useSettingsStore (Supabase public.profiles backed)", () => {
  beforeEach(() => {
    useSettingsStore.setState({
      showAiInsights: false,
      aiProviderOrder: ["openai", "gemini", "ollama", "on_device"],
      aiLocalOnly: false,
      aiTierModels: {},
      selectedAiModelId: "auto",
      isLoaded: false,
      isSaving: false,
    });
    useThemeStore.setState({ isDarkMode: false });
    jest.clearAllMocks();
    jest.spyOn(Alert, "alert").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("defaults showAiInsights to false, aiLocalOnly to false, and aiProviderOrder to 4 providers", () => {
    expect(useSettingsStore.getState().showAiInsights).toBe(false);
    expect(useSettingsStore.getState().aiLocalOnly).toBe(false);
    expect(useSettingsStore.getState().aiTierModels).toEqual({});
    expect(useSettingsStore.getState().aiProviderOrder).toEqual([
      "openai",
      "gemini",
      "ollama",
      "on_device",
    ]);
    expect(useSettingsStore.getState().selectedAiModelId).toBe("auto");
  });

  it("hydrates all 4-provider AI, Local Only, tier models, and theme preferences from Supabase GET /user/profile", async () => {
    (UserService.getProfile as jest.Mock).mockResolvedValueOnce({
      show_ai_insights: true,
      ai_provider_order: ["on_device", "ollama", "openai", "gemini"],
      ai_local_only: true,
      ai_tier_models: {
        on_device: "gemma-4-e4b",
        ollama: "gemma4:12b",
        openai: "gpt-5.4-pro",
      },
      selected_ai_model_id: "gpt-5.4-mini",
      theme_mode: "dark",
    });

    await useSettingsStore.getState().loadSettings();

    expect(UserService.getProfile).toHaveBeenCalledTimes(1);
    expect(useSettingsStore.getState().showAiInsights).toBe(true);
    expect(useSettingsStore.getState().aiProviderOrder).toEqual([
      "on_device",
      "ollama",
      "openai",
      "gemini",
    ]);
    expect(useSettingsStore.getState().aiLocalOnly).toBe(true);
    expect(useSettingsStore.getState().aiTierModels).toEqual({
      on_device: "gemma-4-e4b",
      ollama: "gemma4:12b",
      openai: "gpt-5.4-pro",
    });
    expect(useSettingsStore.getState().selectedAiModelId).toBe("gpt-5.4-mini");
    expect(useSettingsStore.getState().isLoaded).toBe(true);
    expect(useThemeStore.getState().isDarkMode).toBe(true);
  });

  it("persists showAiInsights directly to Supabase PUT /user/profile", async () => {
    (UserService.updateProfile as jest.Mock).mockResolvedValueOnce({
      show_ai_insights: true,
    });

    await useSettingsStore.getState().setAiInsights(true);

    expect(UserService.updateProfile).toHaveBeenCalledWith({
      show_ai_insights: true,
    });
    expect(useSettingsStore.getState().showAiInsights).toBe(true);
  });

  it("rolls back state and alerts user if saving to Supabase fails", async () => {
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    (UserService.updateProfile as jest.Mock).mockRejectedValueOnce(
      new Error("Network error"),
    );

    await useSettingsStore.getState().setAiInsights(true);

    expect(useSettingsStore.getState().showAiInsights).toBe(false);
    expect(Alert.alert).toHaveBeenCalled();
    errSpy.mockRestore();
  });

  it("persists 4-provider presets, up/down reorder, Local Only, and per-tier custom model overrides to Supabase", async () => {
    (UserService.updateProfile as jest.Mock)
      .mockResolvedValueOnce({
        ai_provider_order: ["on_device", "ollama", "openai", "gemini"],
      })
      .mockResolvedValueOnce({
        ai_provider_order: ["ollama", "on_device", "openai", "gemini"],
      })
      .mockResolvedValueOnce({
        ai_local_only: true,
      })
      .mockResolvedValueOnce({
        ai_tier_models: { ollama: "qwen3:8b" },
      })
      .mockResolvedValueOnce({
        ai_tier_models: {},
      })
      .mockResolvedValueOnce({
        selected_ai_model_id: "ollama-gemma4-e4b",
      });

    await useSettingsStore
      .getState()
      .setAiProviderOrder(["on_device", "ollama", "openai", "gemini"]);
    expect(UserService.updateProfile).toHaveBeenNthCalledWith(1, {
      ai_provider_order: ["on_device", "ollama", "openai", "gemini"],
    });

    // Move 'ollama' (index 1) up to index 0
    await useSettingsStore.getState().moveAiProvider(1, "up");
    expect(UserService.updateProfile).toHaveBeenNthCalledWith(2, {
      ai_provider_order: ["ollama", "on_device", "openai", "gemini"],
    });

    await useSettingsStore.getState().setAiLocalOnly(true);
    expect(UserService.updateProfile).toHaveBeenNthCalledWith(3, {
      ai_local_only: true,
    });
    expect(useSettingsStore.getState().aiLocalOnly).toBe(true);

    await useSettingsStore.getState().setAiTierModel("ollama", "  qwen3:8b  ");
    expect(UserService.updateProfile).toHaveBeenNthCalledWith(4, {
      ai_tier_models: { ollama: "qwen3:8b" },
    });
    expect(useSettingsStore.getState().aiTierModels).toEqual({
      ollama: "qwen3:8b",
    });

    await useSettingsStore.getState().setAiTierModel("ollama", null);
    expect(UserService.updateProfile).toHaveBeenNthCalledWith(5, {
      ai_tier_models: {},
    });
    expect(useSettingsStore.getState().aiTierModels).toEqual({});

    await useSettingsStore.getState().setSelectedAiModelId("ollama-gemma4-e4b");
    expect(UserService.updateProfile).toHaveBeenNthCalledWith(6, {
      selected_ai_model_id: "ollama-gemma4-e4b",
    });
  });

  it("resets all preferences cleanly on logout", () => {
    useSettingsStore.setState({
      showAiInsights: true,
      aiProviderOrder: ["on_device", "ollama", "gemini", "openai"],
      aiLocalOnly: true,
      aiTierModels: { openai: "gpt-5.4" },
      selectedAiModelId: "gpt-5.4",
      isLoaded: true,
    });
    useThemeStore.setState({ isDarkMode: true });

    useSettingsStore.getState().resetSettings();

    expect(useSettingsStore.getState().showAiInsights).toBe(false);
    expect(useSettingsStore.getState().aiLocalOnly).toBe(false);
    expect(useSettingsStore.getState().aiTierModels).toEqual({});
    expect(useSettingsStore.getState().aiProviderOrder).toEqual([
      "openai",
      "gemini",
      "ollama",
      "on_device",
    ]);
    expect(useSettingsStore.getState().selectedAiModelId).toBe("auto");
    expect(useSettingsStore.getState().isLoaded).toBe(false);
    expect(useThemeStore.getState().isDarkMode).toBe(false);
  });

  it("ignores stale in-flight GET /user/profile if resetSettings runs during sign-out", async () => {
    let resolveProfile!: (value: Record<string, unknown>) => void;
    (UserService.getProfile as jest.Mock).mockReturnValueOnce(
      new Promise((resolve) => {
        resolveProfile = resolve;
      }),
    );

    const loadPromise = useSettingsStore.getState().loadSettings();
    useSettingsStore.getState().resetSettings();
    resolveProfile({
      show_ai_insights: true,
      ai_provider_order: ["on_device", "ollama", "gemini", "openai"],
      ai_local_only: true,
      ai_tier_models: { openai: "gpt-5.4" },
      theme_mode: "dark",
    });
    await loadPromise;

    expect(useSettingsStore.getState().showAiInsights).toBe(false);
    expect(useSettingsStore.getState().aiLocalOnly).toBe(false);
    expect(useSettingsStore.getState().aiTierModels).toEqual({});
    expect(useThemeStore.getState().isDarkMode).toBe(false);
  });
});
