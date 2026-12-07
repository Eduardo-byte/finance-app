import apiClient from "../services/core/apiClient";

jest.mock("../store/useAuthStore", () => ({
  useAuthStore: {
    getState: jest.fn().mockReturnValue({
      session: { access_token: "mock-token", refresh_token: "mock-refresh" },
      setSession: jest.fn(),
      signOut: jest.fn(),
    }),
  },
}));

describe("apiClient", () => {
  it("should be defined", () => {
    expect(apiClient).toBeDefined();
  });
});
