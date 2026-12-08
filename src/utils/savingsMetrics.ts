import {
  SavingContributionReasonKind,
  SavingGoalRecord,
  SavingGoalType,
} from "../services/savings/savings";

export const SAVING_GOAL_TYPE_OPTIONS: {
  value: SavingGoalType;
  label: string;
  defaultProtected: boolean;
}[] = [
  { value: "emergency_fund", label: "Emergency Fund", defaultProtected: true },
  { value: "holiday", label: "Holiday", defaultProtected: false },
  { value: "vehicle", label: "Vehicle", defaultProtected: false },
  { value: "annual_mot", label: "Annual MOT", defaultProtected: false },
  { value: "christmas", label: "Christmas", defaultProtected: false },
  { value: "house_deposit", label: "House Deposit", defaultProtected: true },
  { value: "general", label: "General", defaultProtected: false },
  { value: "custom", label: "Custom", defaultProtected: false },
];

export const SAVING_PRIORITY_OPTIONS: { value: string; label: string }[] = [
  { value: "1", label: "P1 Top" },
  { value: "2", label: "P2 High" },
  { value: "3", label: "P3 Medium" },
  { value: "4", label: "P4 Low" },
  { value: "5", label: "P5 Later" },
];

export const WITHDRAWAL_REASON_OPTIONS: {
  value: SavingContributionReasonKind;
  label: string;
}[] = [
  { value: "goal_transfer", label: "Planned Goal Use" },
  { value: "emergency_use", label: "True Emergency" },
  { value: "ordinary_spending_cover", label: "Everyday Spending Cover" },
];

export const SAVING_GOAL_COLORS = [
  "#10b981",
  "#3b82f6",
  "#f59e0b",
  "#ec4899",
  "#8b5cf6",
] as const;

export function normalizeSavingGoalType(raw?: string | null): SavingGoalType {
  const match = SAVING_GOAL_TYPE_OPTIONS.find((opt) => opt.value === raw);
  return match ? match.value : "general";
}

export function formatGoalTypeLabel(raw?: string | null): string {
  const resolved = normalizeSavingGoalType(raw);
  return (
    SAVING_GOAL_TYPE_OPTIONS.find((opt) => opt.value === resolved)?.label ??
    "General"
  );
}

export function formatWithdrawalReasonLabel(raw?: string | null): string {
  return (
    WITHDRAWAL_REASON_OPTIONS.find((opt) => opt.value === raw)?.label ??
    "Goal Transfer"
  );
}

export function formatCoverageMonths(months: number | null | undefined): string {
  if (months === null || months === undefined || !Number.isFinite(months)) {
    return "Not set";
  }
  return `${months.toFixed(1)} mo`;
}

export function resolveMonthlyContribution(
  goal: Pick<
    SavingGoalRecord,
    "monthly_contribution" | "monthly_contribution_minor"
  >,
): number {
  if (
    goal.monthly_contribution !== null &&
    goal.monthly_contribution !== undefined &&
    Number.isFinite(Number(goal.monthly_contribution))
  ) {
    return Math.max(0, Number(goal.monthly_contribution));
  }
  if (
    goal.monthly_contribution_minor !== null &&
    goal.monthly_contribution_minor !== undefined &&
    Number.isFinite(Number(goal.monthly_contribution_minor))
  ) {
    return Math.max(0, Number(goal.monthly_contribution_minor) / 100);
  }
  return 0;
}

export interface SavingGoalProgress {
  current: number;
  target: number;
  remaining: number;
  ratio: number;
  percent: number;
  achieved: boolean;
}

export function computeGoalProgress(
  currentAmount?: number | null,
  targetAmount?: number | null,
): SavingGoalProgress {
  const safeCurrent = Number.isFinite(Number(currentAmount))
    ? Math.max(0, Number(currentAmount))
    : 0;
  const safeTarget = Number.isFinite(Number(targetAmount))
    ? Math.max(0, Number(targetAmount))
    : 0;

  const remainingMinor = Math.max(
    0,
    Math.round(safeTarget * 100) - Math.round(safeCurrent * 100),
  );
  const ratio = safeTarget > 0 ? Math.min(1, safeCurrent / safeTarget) : 0;
  const percent = Math.min(100, Math.round(ratio * 100));
  const achieved = safeTarget > 0 && safeCurrent >= safeTarget;

  return {
    current: safeCurrent,
    target: safeTarget,
    remaining: remainingMinor / 100,
    ratio,
    percent,
    achieved,
  };
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export interface SavingGoalFormState {
  name: string;
  targetText: string;
  currentText: string;
  monthlyText: string;
  targetDate: string;
  goalType: SavingGoalType;
  priority: string;
  isProtected: boolean;
  isShared: boolean;
  linkedAccountId: string | null;
  color: string;
}

export function buildInitialSavingGoalForm(
  editingGoal: SavingGoalRecord | null,
): SavingGoalFormState {
  if (editingGoal) {
    const monthly = resolveMonthlyContribution(editingGoal);
    return {
      name: editingGoal.name ?? "",
      targetText: String(editingGoal.target_amount ?? 0),
      currentText: String(editingGoal.current_amount ?? 0),
      monthlyText: monthly > 0 ? String(monthly) : "",
      targetDate: editingGoal.target_date ?? "",
      goalType: normalizeSavingGoalType(editingGoal.goal_type),
      priority: String(editingGoal.priority ?? 3),
      isProtected: Boolean(editingGoal.is_protected),
      isShared: Boolean(editingGoal.is_shared),
      linkedAccountId: editingGoal.linked_account_id ?? null,
      color: editingGoal.color || SAVING_GOAL_COLORS[0],
    };
  }

  return {
    name: "",
    targetText: "",
    currentText: "0",
    monthlyText: "",
    targetDate: "",
    goalType: "general",
    priority: "3",
    isProtected: false,
    isShared: false,
    linkedAccountId: null,
    color: SAVING_GOAL_COLORS[0],
  };
}

export function validateAndBuildSavingGoalPayload(
  form: SavingGoalFormState,
  editingGoalId?: string,
):
  | {
      ok: true;
      payload: {
        id?: string;
        name: string;
        target_amount: number;
        current_amount: number;
        monthly_contribution: number;
        target_date: string | null;
        goal_type: SavingGoalType;
        priority: number;
        is_protected: boolean;
        is_shared: boolean;
        linked_account_id: string | null;
        color: string;
      };
    }
  | { ok: false; error: string } {
  const trimmedName = form.name.trim();
  if (!trimmedName) {
    return { ok: false, error: "Enter a name for this savings goal." };
  }

  const parsedTarget = Number(form.targetText.trim().replace(/,/g, ""));
  if (!Number.isFinite(parsedTarget) || parsedTarget < 0) {
    return { ok: false, error: "Enter a valid target amount (£0 or higher)." };
  }

  const parsedCurrent =
    form.currentText.trim() === ""
      ? 0
      : Number(form.currentText.trim().replace(/,/g, ""));
  if (!Number.isFinite(parsedCurrent) || parsedCurrent < 0) {
    return {
      ok: false,
      error: "Enter a valid current saved amount (£0 or higher).",
    };
  }

  const parsedMonthly =
    form.monthlyText.trim() === ""
      ? 0
      : Number(form.monthlyText.trim().replace(/,/g, ""));
  if (!Number.isFinite(parsedMonthly) || parsedMonthly < 0) {
    return { ok: false, error: "Monthly target must be £0 or higher." };
  }

  const trimmedDate = form.targetDate.trim();
  if (trimmedDate && !ISO_DATE_RE.test(trimmedDate)) {
    return { ok: false, error: "Use YYYY-MM-DD format for the target date." };
  }

  return {
    ok: true,
    payload: {
      id: editingGoalId,
      name: trimmedName,
      target_amount: Number(parsedTarget.toFixed(2)),
      current_amount: Number(parsedCurrent.toFixed(2)),
      monthly_contribution: Number(parsedMonthly.toFixed(2)),
      target_date: trimmedDate || null,
      goal_type: form.goalType,
      priority: Number(form.priority) || 3,
      is_protected: form.isProtected,
      is_shared: form.isShared,
      linked_account_id: form.linkedAccountId,
      color: form.color,
    },
  };
}
