import * as fs from "fs";
import * as path from "path";
import apiClient from "../services/core/apiClient";
import { UserService } from "../services/user/user";
import { AlertsService } from "../services/alerts/alerts";

jest.mock("../services/core/apiClient", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

describe("Phase 10, Milestone 10.2 — Modular Settings, HouseholdService & Calm Alert Preferences", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("sends full payday cycle and weekend adjustment fields via UserService.updateProfile", async () => {
    (apiClient.put as jest.Mock).mockResolvedValueOnce({
      payday_day: 25,
      minimum_safe_buffer: 250,
      payday_weekend_adjustment: "previous_working_day",
      reporting_cycle_mode: "payday",
    });

    await UserService.updateProfile({
      payday_day: 25,
      minimum_safe_buffer: 250,
      payday_weekend_adjustment: "previous_working_day",
      reporting_cycle_mode: "payday",
    });

    expect(apiClient.put).toHaveBeenCalledWith("/user/profile", {
      payday_day: 25,
      minimum_safe_buffer: 250,
      payday_weekend_adjustment: "previous_working_day",
      reporting_cycle_mode: "payday",
    });
  });

  it("sends 90/60/30/7 promo notice windows and toggles via AlertsService.updatePreferences", async () => {
    (apiClient.put as jest.Mock).mockResolvedValueOnce({
      promo_expiry_notice_days: [90, 60, 30, 7],
      upcoming_bill_notice_days: 7,
      low_balance_threshold: 250,
      notify_overdraft_risk: true,
      notify_loan_completion: true,
      notify_missed_savings: false,
      notify_annual_expenses: true,
    });

    await AlertsService.updatePreferences({
      promo_expiry_notice_days: [90, 60, 30, 7],
      upcoming_bill_notice_days: 7,
      low_balance_threshold: 250,
      notify_overdraft_risk: true,
      notify_loan_completion: true,
      notify_missed_savings: false,
      notify_annual_expenses: true,
    });

    expect(apiClient.put).toHaveBeenCalledWith("/alerts/preferences", {
      promo_expiry_notice_days: [90, 60, 30, 7],
      upcoming_bill_notice_days: 7,
      low_balance_threshold: 250,
      notify_overdraft_risk: true,
      notify_loan_completion: true,
      notify_missed_savings: false,
      notify_annual_expenses: true,
    });
  });

  it("enforces <500 lines, zero supabase.from calls (Rule 8), zero emojis, and clean Settings header", () => {
    const settingsScreenPath = path.resolve(
      __dirname,
      "..",
      "screens",
      "settings",
      "SettingsScreen.tsx",
    );
    const settingsDir = path.resolve(__dirname, "..", "components", "settings");
    const navigatorPath = path.resolve(
      __dirname,
      "..",
      "navigation",
      "AppNavigator.tsx",
    );

    const componentFiles = fs
      .readdirSync(settingsDir)
      .filter((name) => name.endsWith(".tsx"))
      .map((name) => path.join(settingsDir, name));

    expect(componentFiles.length).toBeGreaterThanOrEqual(4);

    const emojiRe = /\p{Extended_Pictographic}/u;
    const allSettingsFiles = [settingsScreenPath, ...componentFiles];

    for (const file of allSettingsFiles) {
      const source = fs.readFileSync(file, "utf8");
      const lineCount = source.split(/\r?\n/).length;
      expect(lineCount).toBeLessThan(500);
      expect(source).not.toMatch(/supabase\.from\(/);
      expect(emojiRe.test(source)).toBe(false);
    }

    const navigatorSource = fs.readFileSync(navigatorPath, "utf8");
    expect(navigatorSource).not.toContain("Settings Cog");
    expect(emojiRe.test(navigatorSource)).toBe(false);

    const combinedSettingsSource = allSettingsFiles
      .map((file) => fs.readFileSync(file, "utf8"))
      .join("\n");
    expect(combinedSettingsSource).toContain("HouseholdService");
    expect(combinedSettingsSource).toContain("AlertsService");
    expect(combinedSettingsSource).toContain("payday_weekend_adjustment");
    expect(combinedSettingsSource).toContain("reporting_cycle_mode");
    expect(combinedSettingsSource).toContain("promo_expiry_notice_days");
  });
});
