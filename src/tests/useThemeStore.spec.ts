import { Alert } from "react-native";
import { useThemeStore } from "../store/useThemeStore";
import { useAuthStore } from "../store/useAuthStore";
import { UserService } from "../services/user/user";

jest.mock("../services/user/user", () => ({
  UserService: {
    updateProfile: jest.fn(),
  },
}));

describe("useThemeStore (Supabase public.profiles backed)", () => {
  beforeEach(() => {
    useThemeStore.setState({ isDarkMode: false });
    useAuthStore.setState({ session: null, user: null, isLoading: false });
    jest.clearAllMocks();
    jest.spyOn(Alert, "alert").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("defaults isDarkMode to false", () => {
    expect(useThemeStore.getState().isDarkMode).toBe(false);
  });

  it("toggles theme locally without API call when signed out", async () => {
    await useThemeStore.getState().toggleTheme();
    expect(useThemeStore.getState().isDarkMode).toBe(true);
    expect(UserService.updateProfile).not.toHaveBeenCalled();

    await useThemeStore.getState().toggleTheme();
    expect(useThemeStore.getState().isDarkMode).toBe(false);
  });

  it("persists theme_mode to Supabase PUT /user/profile when signed in", async () => {
    useAuthStore.setState({
      session: {
        access_token: "token-123",
        user: { id: "user-1", email: "ed@example.com" },
      },
      user: { id: "user-1", email: "ed@example.com" },
      isLoading: false,
    });
    (UserService.updateProfile as jest.Mock).mockResolvedValue({
      theme_mode: "dark",
    });

    await useThemeStore.getState().toggleTheme();
    expect(useThemeStore.getState().isDarkMode).toBe(true);
    expect(UserService.updateProfile).toHaveBeenCalledWith({
      theme_mode: "dark",
    });
  });

  it("reverts theme_mode if Supabase persistence fails", async () => {
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    useAuthStore.setState({
      session: {
        access_token: "token-123",
        user: { id: "user-1" },
      },
      user: { id: "user-1" },
      isLoading: false,
    });
    (UserService.updateProfile as jest.Mock).mockRejectedValueOnce(
      new Error("DB error"),
    );

    await useThemeStore.getState().toggleTheme();
    expect(useThemeStore.getState().isDarkMode).toBe(false);
    expect(Alert.alert).toHaveBeenCalled();
    errSpy.mockRestore();
  });
});
