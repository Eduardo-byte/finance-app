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
      aiProviderOrder: ["openai", "gemini", "ollama"],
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

  it("defaults showAiInsights to false and aiProviderOrder to openai -> gemini -> ollama", () => {
    expect(useSettingsStore.getState().showAiInsights).toBe(false);
    expect(useSettingsStore.getState().aiProviderOrder).toEqual([
      "openai",
      "gemini",
      "ollama",
    ]);
    expect(useSettingsStore.getState().selectedAiModelId).toBe("auto");
  });

  it("hydrates all AI and theme preferences from Supabase GET /user/profile", async () => {
    (UserService.getProfile as jest.Mock).mockResolvedValueOnce({
      show_ai_insights: true,
      ai_provider_order: ["ollama", "openai", "gemini"],
      selected_ai_model_id: "gpt-5.4-mini",
      theme_mode: "dark",
    });

    await useSettingsStore.getState().loadSettings();

    expect(UserService.getProfile).toHaveBeenCalledTimes(1);
    expect(useSettingsStore.getState().showAiInsights).toBe(true);
    expect(useSettingsStore.getState().aiProviderOrder).toEqual([
      "ollama",
      "openai",
      "gemini",
    ]);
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

  it("persists preset, custom up/down provider priority order, and selected model to Supabase", async () => {
    (UserService.updateProfile as jest.Mock)
      .mockResolvedValueOnce({
        ai_provider_order: ["gemini", "openai", "ollama"],
      })
      .mockResolvedValueOnce({
        ai_provider_order: ["gemini", "ollama", "openai"],
      })
      .mockResolvedValueOnce({
        selected_ai_model_id: "ollama-gemma4-e4b",
      });

    await useSettingsStore
      .getState()
      .setAiProviderOrder(["gemini", "openai", "ollama"]);
    expect(UserService.updateProfile).toHaveBeenNthCalledWith(1, {
      ai_provider_order: ["gemini", "openai", "ollama"],
    });
    expect(useSettingsStore.getState().aiProviderOrder).toEqual([
      "gemini",
      "openai",
      "ollama",
    ]);

    // Move 'ollama' (index 2) up to index 1
    await useSettingsStore.getState().moveAiProvider(2, "up");
    expect(UserService.updateProfile).toHaveBeenNthCalledWith(2, {
      ai_provider_order: ["gemini", "ollama", "openai"],
    });
    expect(useSettingsStore.getState().aiProviderOrder).toEqual([
      "gemini",
      "ollama",
      "openai",
    ]);

    await useSettingsStore.getState().setSelectedAiModelId("ollama-gemma4-e4b");
    expect(UserService.updateProfile).toHaveBeenNthCalledWith(3, {
      selected_ai_model_id: "ollama-gemma4-e4b",
    });
    expect(useSettingsStore.getState().selectedAiModelId).toBe(
      "ollama-gemma4-e4b",
    );
  });

  it("resets all preferences cleanly on logout", () => {
    useSettingsStore.setState({
      showAiInsights: true,
      aiProviderOrder: ["ollama", "gemini", "openai"],
      selectedAiModelId: "gpt-5.4",
      isLoaded: true,
    });
    useThemeStore.setState({ isDarkMode: true });

    useSettingsStore.getState().resetSettings();

    expect(useSettingsStore.getState().showAiInsights).toBe(false);
    expect(useSettingsStore.getState().aiProviderOrder).toEqual([
      "openai",
      "gemini",
      "ollama",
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
      ai_provider_order: ["ollama", "gemini", "openai"],
      theme_mode: "dark",
    });
    await loadPromise;

    expect(useSettingsStore.getState().showAiInsights).toBe(false);
    expect(useThemeStore.getState().isDarkMode).toBe(false);
  });
});
