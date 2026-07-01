import { useAuthStore } from "../store/useAuthStore";
import * as SecureStore from "expo-secure-store";

jest.mock("expo-secure-store", () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

describe("useAuthStore", () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, session: null, isLoading: true });
    jest.clearAllMocks();
  });

  it("should set user correctly", () => {
    const mockUser = { id: "user-1", email: "user@example.com" };
    useAuthStore.getState().setUser(mockUser);
    expect(useAuthStore.getState().user).toEqual(mockUser);
  });

  it("should set session and save to SecureStore", async () => {
    const mockSession = {
      access_token: "token-123",
      user: { id: "user-1", email: "user@example.com" },
    };

    await useAuthStore.getState().setSession(mockSession);

    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
      "user_session",
      JSON.stringify(mockSession),
    );
    expect(useAuthStore.getState().session).toEqual(mockSession);
    expect(useAuthStore.getState().user).toEqual(mockSession.user);
    expect(useAuthStore.getState().isLoading).toBe(false);
  });

  it("should delete session from SecureStore on sign out", async () => {
    await useAuthStore.getState().signOut();

    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith("user_session");
    expect(useAuthStore.getState().session).toBeNull();
    expect(useAuthStore.getState().user).toBeNull();
  });
});
