import * as fs from "fs";
import * as path from "path";
import apiClient from "../services/core/apiClient";
import { DashboardService } from "../services/dashboard/dashboard";
import { AlertsService } from "../services/alerts/alerts";
import { SettlementsService } from "../services/settlements/settlements";
import { HouseholdService } from "../services/household/household";
import {
  daysUntilUtcDate,
  formatGbp,
  formatMonthYearUtc,
  formatShortDateUtc,
} from "../utils/formatters";

jest.mock("../services/core/apiClient", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

describe("Phase 10, Milestone 10.1 — Modular Dashboard Cockpit v2", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("serializes DashboardService.getSummary view, cycle, and showAiInsights parameters", async () => {
    (apiClient.get as jest.Mock).mockResolvedValueOnce({ viewMode: "personal" });
    await DashboardService.getSummary({
      showAiInsights: "false",
      view: "personal",
    });
    expect(apiClient.get).toHaveBeenCalledWith(
      "/dashboard/summary?showAiInsights=false&view=personal",
    );

    (apiClient.get as jest.Mock).mockResolvedValueOnce({
      viewMode: "household",
    });
    await DashboardService.getSummary({
      showAiInsights: true,
      view: "household",
      cycle: "calendar",
    });
    expect(apiClient.get).toHaveBeenCalledWith(
      "/dashboard/summary?showAiInsights=true&view=household&cycle=calendar",
    );

    (apiClient.get as jest.Mock).mockResolvedValueOnce({});
    await DashboardService.getStats({ showAiInsights: "false" });
    expect(apiClient.get).toHaveBeenCalledWith(
      "/dashboard/stats?showAiInsights=false",
    );
  });

  it("wires AlertsService methods to backend /alerts routes", async () => {
    (apiClient.get as jest.Mock).mockResolvedValueOnce({ alerts: [] });
    await AlertsService.getAlerts({
      view: "household",
      includeDismissed: false,
    });
    expect(apiClient.get).toHaveBeenCalledWith(
      "/alerts?view=household&include_dismissed=false",
    );

    (apiClient.post as jest.Mock).mockResolvedValueOnce({
      id: "alert-1",
      is_dismissed: true,
    });
    await AlertsService.dismissAlert("alert-1");
    expect(apiClient.post).toHaveBeenCalledWith("/alerts/alert-1/dismiss", {});

    (apiClient.get as jest.Mock).mockResolvedValueOnce({});
    await AlertsService.getPreferences();
    expect(apiClient.get).toHaveBeenCalledWith("/alerts/preferences");

    (apiClient.put as jest.Mock).mockResolvedValueOnce({});
    await AlertsService.updatePreferences({
      promo_expiry_notice_days: [90, 60, 30, 7],
      upcoming_bill_notice_days: 5,
    });
    expect(apiClient.put).toHaveBeenCalledWith("/alerts/preferences", {
      promo_expiry_notice_days: [90, 60, 30, 7],
      upcoming_bill_notice_days: 5,
    });
  });

  it("wires SettlementsService methods to backend /settlements routes", async () => {
    (apiClient.get as jest.Mock).mockResolvedValueOnce([]);
    await SettlementsService.getAll();
    expect(apiClient.get).toHaveBeenCalledWith("/settlements");

    (apiClient.post as jest.Mock).mockResolvedValueOnce({ id: "s-1" });
    await SettlementsService.create({
      from_user_id: "u-partner",
      to_user_id: "u-me",
      amount: 50,
      note: "Dinner split",
    });
    expect(apiClient.post).toHaveBeenCalledWith("/settlements", {
      from_user_id: "u-partner",
      to_user_id: "u-me",
      amount: 50,
      note: "Dinner split",
    });

    (apiClient.delete as jest.Mock).mockResolvedValueOnce({ success: true });
    await SettlementsService.delete("s-1");
    expect(apiClient.delete).toHaveBeenCalledWith("/settlements?id=s-1");
  });

  it("wires HouseholdService methods to backend /household routes", async () => {
    (apiClient.get as jest.Mock).mockResolvedValueOnce({ partner: null });
    await HouseholdService.getHousehold();
    expect(apiClient.get).toHaveBeenCalledWith("/household");

    (apiClient.get as jest.Mock).mockResolvedValueOnce({ hasPartner: true });
    await HouseholdService.getJointTopUp({
      mode: "equal",
      month: 12,
      year: 2026,
    });
    expect(apiClient.get).toHaveBeenCalledWith(
      "/household/joint-topup?mode=equal&month=12&year=2026",
    );

    (apiClient.post as jest.Mock).mockResolvedValueOnce({ success: true });
    await HouseholdService.invitePartner("partner@example.com");
    expect(apiClient.post).toHaveBeenCalledWith("/household/invite", {
      email: "partner@example.com",
    });

    (apiClient.post as jest.Mock).mockResolvedValueOnce({ success: true });
    await HouseholdService.acceptInvite("inv-1");
    expect(apiClient.post).toHaveBeenCalledWith("/household/accept", {
      inviteId: "inv-1",
    });

    (apiClient.post as jest.Mock).mockResolvedValueOnce({ success: true });
    await HouseholdService.cancelInvite("inv-1");
    expect(apiClient.post).toHaveBeenCalledWith("/household/cancel", {
      inviteId: "inv-1",
    });

    (apiClient.delete as jest.Mock).mockResolvedValueOnce({ success: true });
    await HouseholdService.unlinkPartner();
    expect(apiClient.delete).toHaveBeenCalledWith("/household/unlink");
  });

  it("formats UK GBP currency and UTC-safe dates without BST day drift", () => {
    expect(formatGbp(3204.27)).toBe("£3,204.27");
    expect(formatGbp(-50)).toBe("-£50.00");
    expect(formatGbp(127.23, { showSign: true })).toBe("+£127.23");
    expect(formatShortDateUtc("2026-07-01")).toBe("1 Jul");
    expect(formatMonthYearUtc("2027-07-15")).toBe("Jul 2027");
    expect(
      daysUntilUtcDate("2026-12-25", new Date(Date.UTC(2026, 11, 8))),
    ).toBe(17);
  });

  it("enforces <500 lines, zero emojis, zero Budget Health Score, and AI refresh wiring across Dashboard v2", () => {
    const dashboardScreenPath = path.resolve(
      __dirname,
      "..",
      "screens",
      "dashboard",
      "DashboardScreen.tsx",
    );
    const dashboardHookPath = path.resolve(
      __dirname,
      "..",
      "hooks",
      "useDashboardCockpit.ts",
    );
    const dashboardDir = path.resolve(
      __dirname,
      "..",
      "components",
      "dashboard",
    );
    const componentFiles = fs
      .readdirSync(dashboardDir)
      .filter((name) => name.endsWith(".tsx"))
      .map((name) => path.join(dashboardDir, name));

    expect(componentFiles.length).toBeGreaterThanOrEqual(8);

    const emojiRe = /\p{Extended_Pictographic}/u;
    const allDashboardUiFiles = [dashboardScreenPath, ...componentFiles];

    for (const file of allDashboardUiFiles) {
      const source = fs.readFileSync(file, "utf8");
      const lineCount = source.split(/\r?\n/).length;
      expect(lineCount).toBeLessThan(500);
      expect(emojiRe.test(source)).toBe(false);
      expect(source).not.toMatch(/Budget Health Score|budgetHealth/);
    }

    const hookSource = fs.readFileSync(dashboardHookPath, "utf8");
    expect(emojiRe.test(hookSource)).toBe(false);

    const screenSource = fs.readFileSync(dashboardScreenPath, "utf8");
    expect(screenSource).toContain("useRefreshOnAiMutation");
    expect(screenSource).toContain("Try Again");
  });
});
