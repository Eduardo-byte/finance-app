import fs from "fs";
import path from "path";
import apiClient from "../services/core/apiClient";
import { CalendarService } from "../services/calendar/calendar";
import { IncomeSourcesService } from "../services/income/incomeSources";
import { RecurringService } from "../services/transactions/recurring";
import {
  addDaysToIso,
  buildUkMonthGrid,
  formatLocalIsoDate,
  getDayProjectionTone,
  getMonthRange,
  getUkWeekRange,
  isEventActionableForPayment,
  isValidIsoDate,
  normalizeRecurringMonthlyAmount,
  PLANNED_EVENT_TYPES,
  stepCalendarMonth,
  validateAndBuildIncomeSourcePayload,
  validateAndBuildPlannedEventPayload,
  validateAndBuildRecurringBillPayload,
} from "../utils/calendarMetrics";

jest.mock("../services/core/apiClient", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

const mockedApi = apiClient as jest.Mocked<typeof apiClient>;

describe("Milestone 11.1 — Financial Calendar, Recurring Bills & Income Sources", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("formats UK BST-safe local ISO dates without off-by-one shifts and builds Monday-first grids", () => {
    expect(formatLocalIsoDate(2026, 7, 1)).toBe("2026-07-01");
    expect(isValidIsoDate("2026-12-24")).toBe(true);
    expect(isValidIsoDate("2026-02-30")).toBe(false);
    expect(isValidIsoDate("24/12/2026")).toBe(false);

    expect(getMonthRange(2026, 2)).toEqual({
      from: "2026-02-01",
      to: "2026-02-28",
      daysInMonth: 28,
    });
    expect(stepCalendarMonth(2026, 12, 1)).toEqual({ year: 2027, month: 1 });
    expect(stepCalendarMonth(2026, 1, -1)).toEqual({ year: 2025, month: 12 });
    expect(addDaysToIso("2026-12-30", 3)).toBe("2027-01-02");

    // 2026-12-08 is a Tuesday -> UK week is Mon 2026-12-07 to Sun 2026-12-13
    expect(getUkWeekRange("2026-12-08")).toEqual({
      from: "2026-12-07",
      to: "2026-12-13",
    });

    // December 2026 starts on Tuesday -> 1 leading blank cell in Mon-Sun UK grid
    const grid = buildUkMonthGrid(2026, 12);
    expect(grid.length % 7).toBe(0);
    expect(grid[0]).toEqual({ isoDate: null, dayNumber: null });
    expect(grid[1]).toEqual({ isoDate: "2026-12-01", dayNumber: 1 });
    expect(grid.filter((cell) => cell.isoDate !== null)).toHaveLength(31);
  });

  it("covers all 13 PRD planned event types, day tones, payment actionability, and recurring normalization", () => {
    expect(PLANNED_EVENT_TYPES).toHaveLength(13);

    expect(getDayProjectionTone({ isNegative: true, belowBuffer: true })).toBe(
      "negative",
    );
    expect(getDayProjectionTone({ isNegative: false, belowBuffer: true })).toBe(
      "low_buffer",
    );
    expect(
      getDayProjectionTone({ isNegative: false, belowBuffer: false }),
    ).toBe("healthy");

    expect(
      isEventActionableForPayment({
        status: "planned",
        direction: "outflow",
        reconciled_transaction_id: null,
      }),
    ).toBe(true);
    expect(
      isEventActionableForPayment({
        status: "paid",
        direction: "outflow",
        reconciled_transaction_id: "tx-1",
      }),
    ).toBe(false);
    expect(
      isEventActionableForPayment({
        status: "planned",
        direction: "milestone",
        reconciled_transaction_id: null,
      }),
    ).toBe(false);

    expect(normalizeRecurringMonthlyAmount(120, "yearly")).toBe(10);
    expect(normalizeRecurringMonthlyAmount(50, "monthly")).toBe(50);
    expect(normalizeRecurringMonthlyAmount(25, "weekly")).toBe(108.33);
  });

  it("validates planned event, recurring bill, and income source forms (happy + negative cases)", () => {
    expect(
      validateAndBuildPlannedEventPayload({
        title: "   ",
        event_type: "one_off",
        direction: "outflow",
        amount: "50",
        due_date: "2026-12-20",
        status: "planned",
        account_id: "acc-1",
        category_id: "",
        responsibility_type: "personal",
        scope: "shared",
        note: "",
      }).error,
    ).toMatch(/name/i);

    expect(
      validateAndBuildPlannedEventPayload({
        title: "MOT",
        event_type: "one_off",
        direction: "outflow",
        amount: "0",
        due_date: "2026-12-20",
        status: "planned",
        account_id: "acc-1",
        category_id: "",
        responsibility_type: "personal",
        scope: "shared",
        note: "",
      }).error,
    ).toMatch(/£0\.00/);

    expect(
      validateAndBuildPlannedEventPayload({
        title: "MOT",
        event_type: "one_off",
        direction: "outflow",
        amount: "55",
        due_date: "2026-02-31",
        status: "planned",
        account_id: "acc-1",
        category_id: "",
        responsibility_type: "personal",
        scope: "shared",
        note: "",
      }).error,
    ).toMatch(/YYYY-MM-DD/);

    const okEvent = validateAndBuildPlannedEventPayload({
      title: "Car Service",
      event_type: "one_off",
      direction: "outflow",
      amount: "185.5",
      due_date: "2026-12-22",
      status: "planned",
      account_id: "acc-1",
      category_id: "",
      responsibility_type: "personal",
      scope: "private",
      note: "Annual check",
    });
    expect(okEvent.error).toBeUndefined();
    expect(okEvent.payload).toMatchObject({
      title: "Car Service",
      amount: 185.5,
      due_date: "2026-12-22",
      scope: "private",
    });

    expect(
      validateAndBuildRecurringBillPayload({
        note: "Broadband",
        amount: "42",
        frequency: "monthly",
        next_run_date: "2026-12-15",
        account_id: "",
        category_id: "",
        is_shared: true,
        responsibility_type: "agreed_responsibility",
        scope: "household",
      }).error,
    ).toMatch(/bank account/i);

    expect(
      validateAndBuildIncomeSourcePayload({
        name: "Salary",
        expected_amount: "3200",
        frequency: "monthly",
        payday_day: "35",
        weekend_adjustment: "previous_working_day",
        next_expected_date: "",
        account_id: "acc-1",
        is_primary: true,
        is_household_visible: false,
        is_active: true,
      }).error,
    ).toMatch(/1 to 31/);
  });

  it("calls the exact NestJS Calendar, Income Sources, and Recurring endpoints", async () => {
    mockedApi.get.mockResolvedValue([]);
    mockedApi.post.mockResolvedValue({ id: "ev-1" });
    mockedApi.put.mockResolvedValue({ id: "ev-1" });
    mockedApi.delete.mockResolvedValue({ success: true });

    await CalendarService.getProjection({
      from: "2026-12-01",
      to: "2026-12-31",
      view: "household",
    });
    expect(mockedApi.get).toHaveBeenCalledWith(
      "/calendar/projection?from=2026-12-01&to=2026-12-31&view=household",
    );

    await CalendarService.getEvents({
      from: "2026-12-01",
      to: "2026-12-31",
      view: "personal",
      include_materialized: true,
    });
    expect(mockedApi.get).toHaveBeenCalledWith(
      "/calendar/events?from=2026-12-01&to=2026-12-31&view=personal&include_materialized=true",
    );

    await CalendarService.reconcileEvent("ev-1", {
      create_transaction: true,
      amount: 45,
      date: "2026-12-08",
    });
    expect(mockedApi.post).toHaveBeenCalledWith(
      "/calendar/events/ev-1/reconcile",
      {
        create_transaction: true,
        amount: 45,
        date: "2026-12-08",
      },
    );

    await IncomeSourcesService.getAll(true);
    expect(mockedApi.get).toHaveBeenCalledWith(
      "/income-sources?includeHousehold=true",
    );

    await RecurringService.update({
      id: "rec-1",
      amount: 45,
      frequency: "monthly",
    });
    expect(mockedApi.put).toHaveBeenCalledWith(
      "/transactions/recurring?id=rec-1",
      { amount: 45, frequency: "monthly" },
    );

    await RecurringService.pay("rec-1", { amount: 45, date: "2026-12-08" });
    expect(mockedApi.post).toHaveBeenCalledWith(
      "/transactions/recurring/rec-1/pay",
      { amount: 45, date: "2026-12-08" },
    );
  });

  it("enforces <500-line file cap, zero emojis, zero direct supabase.from(), zero toISOString date shifts, and AI refresh wiring", () => {
    const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
    const filesToCheck = [
      "src/screens/money-hub/MoneyHubScreen.tsx",
      "src/components/money-hub/BillsAndCalendarTab.tsx",
      "src/components/money-hub/CalendarProjectionView.tsx",
      "src/components/money-hub/CalendarMonthGrid.tsx",
      "src/components/money-hub/CalendarEventRow.tsx",
      "src/components/money-hub/RecurringAndIncomeSections.tsx",
      "src/components/money-hub/PlannedEventModal.tsx",
      "src/components/money-hub/RecurringBillModal.tsx",
      "src/components/money-hub/IncomeSourceModal.tsx",
      "src/hooks/useCalendarAndBills.ts",
    ];

    for (const rel of filesToCheck) {
      const fullPath = path.resolve(__dirname, "../..", rel);
      const source = fs.readFileSync(fullPath, "utf8");
      const lineCount = source.split("\n").length;

      expect(lineCount).toBeLessThan(500);
      expect(emojiRegex.test(source)).toBe(false);
      expect(source).not.toContain("supabase.from(");
      expect(source).not.toContain("toISOString()");
    }

    const hookSource = fs.readFileSync(
      path.resolve(__dirname, "../hooks/useCalendarAndBills.ts"),
      "utf8",
    );
    expect(hookSource).toContain("useRefreshOnAiMutation");
    expect(hookSource).toContain("useFinanceRefreshStore");

    // Regression guard: blank placeholder cells in UK month grid must never render a default black border on Android
    const monthGridSource = fs.readFileSync(
      path.resolve(__dirname, "../components/money-hub/CalendarMonthGrid.tsx"),
      "utf8",
    );
    expect(monthGridSource).toContain("styles.blankCell");
    expect(monthGridSource).toContain('borderColor: "transparent"');
  });
});
