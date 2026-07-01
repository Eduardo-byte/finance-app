import { useSettingsStore } from "../store/useSettingsStore";
import * as SecureStore from "expo-secure-store";

jest.mock("expo-secure-store", () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
}));

describe("useSettingsStore", () => {
  beforeEach(() => {
    useSettingsStore.setState({ showAiInsights: false });
    jest.clearAllMocks();
  });

  it("should default showAiInsights to false", () => {
    expect(useSettingsStore.getState().showAiInsights).toBe(false);
  });

  it("should load settings from SecureStore", async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValue("true");

    await useSettingsStore.getState().loadSettings();

    expect(SecureStore.getItemAsync).toHaveBeenCalledWith("show_ai_insights");
    expect(useSettingsStore.getState().showAiInsights).toBe(true);
  });

  it("should save settings to SecureStore", async () => {
    await useSettingsStore.getState().setAiInsights(true);

    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
      "show_ai_insights",
      "true",
    );
    expect(useSettingsStore.getState().showAiInsights).toBe(true);
  });
});
