import { supabase } from "../services/core/supabase";
//import { useAuthStore } from '../store/useAuthStore';

// Mock useAuthStore and fetch globally
jest.mock("../store/useAuthStore", () => ({
  useAuthStore: {
    getState: jest.fn().mockReturnValue({
      session: { access_token: "mock-access-token" },
      user: { id: "mock-user-id", email: "user@example.com" },
    }),
  },
}));

describe("SupabaseQueryBuilder", () => {
  let fetchSpy: jest.SpyInstance;

  beforeEach(() => {
    process.env.EXPO_PUBLIC_BACKEND_URL = "http://localhost:3000";
    fetchSpy = jest.spyOn(global, "fetch").mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve([{ id: "1", name: "Mock Row" }]),
      } as any),
    );
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should build a simple select query and trigger a fetch request", async () => {
    const result = await supabase
      .from("accounts")
      .select("*")
      .eq("id", "acc-1");

    expect(fetchSpy).toHaveBeenCalledWith("http://localhost:3000/db/query", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer mock-access-token",
      },
      body: JSON.stringify({
        table: "accounts",
        method: "GET",
        filters: { id: "acc-1" },
        data: null,
        select: "*",
        order: null,
        limit: 0,
      }),
    });

    expect(result).toEqual({
      data: [{ id: "1", name: "Mock Row" }],
      error: null,
    });
  });

  it("should build insert queries correctly", async () => {
    const insertData = { name: "New Account", balance: 100 };
    await supabase.from("accounts").insert(insertData);

    expect(fetchSpy).toHaveBeenCalledWith("http://localhost:3000/db/query", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer mock-access-token",
      },
      body: JSON.stringify({
        table: "accounts",
        method: "POST",
        filters: {},
        data: insertData,
        select: "*",
        order: null,
        limit: 0,
      }),
    });
  });

  it("should build update queries with filters correctly", async () => {
    const updateData = { balance: 200 };
    await supabase.from("accounts").update(updateData).eq("id", "acc-1");

    expect(fetchSpy).toHaveBeenCalledWith("http://localhost:3000/db/query", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer mock-access-token",
      },
      body: JSON.stringify({
        table: "accounts",
        method: "PUT",
        filters: { id: "acc-1" },
        data: updateData,
        select: "*",
        order: null,
        limit: 0,
      }),
    });
  });

  it("should return errors when the fetch fails", async () => {
    fetchSpy.mockImplementation(() =>
      Promise.resolve({
        ok: false,
        json: () => Promise.resolve({ message: "Database error occurred" }),
      } as any),
    );

    const result = await supabase.from("accounts").select("*");
    expect(result.data).toBeNull();
    expect(result.error).toEqual({ message: "Database error occurred" });
  });
});
