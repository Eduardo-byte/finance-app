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
  it("is defined", () => {
    expect(apiClient).toBeDefined();
  });

  it("prefers real NestJS data.message (including ValidationPipe arrays) over generic data.error", async () => {
    const handlers = (apiClient.interceptors.response as any).handlers;
    const rejectedHandler = handlers[0].rejected as (err: unknown) => Promise<never>;

    await expect(
      rejectedHandler({
        config: {},
        response: {
          status: 400,
          data: {
            statusCode: 400,
            error: "Bad Request",
            message: "Amount must be greater than £0.",
          },
        },
        message: "Request failed with status code 400",
      }),
    ).rejects.toThrow("Amount must be greater than £0.");

    await expect(
      rejectedHandler({
        config: {},
        response: {
          status: 400,
          data: {
            statusCode: 400,
            error: "Bad Request",
            message: ["amount must be positive", "date must be YYYY-MM-DD"],
          },
        },
        message: "Request failed with status code 400",
      }),
    ).rejects.toThrow("amount must be positive\ndate must be YYYY-MM-DD");
  });
});
