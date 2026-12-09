import * as fs from "fs";
import * as path from "path";
import apiClient from "../services/core/apiClient";
import { AuthService } from "../services/auth/auth";

describe("AuthService & Legacy /db/query Proxy Removal", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("calls POST /auth/update-password via apiClient with a configured timeout", async () => {
    const postSpy = jest
      .spyOn(apiClient, "post")
      .mockResolvedValue({ success: true });

    const res = await AuthService.updatePassword("NewSecurePass123!");
    expect(res).toEqual({ success: true });
    expect(postSpy).toHaveBeenCalledWith("/auth/update-password", {
      password: "NewSecurePass123!",
    });
    expect(apiClient.defaults.timeout).toBe(15000);
  });

  it("confirms the legacy supabase.ts /db/query proxy has been deleted", () => {
    const legacyProxy = path.resolve(__dirname, "../services/core/supabase.ts");
    expect(fs.existsSync(legacyProxy)).toBe(false);
  });
});
