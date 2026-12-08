import {
  AccountInstitution,
  AccountPurpose,
  AccountRecord,
} from "../services/accounts/accounts";

const NON_SPENDABLE_LEGACY_TYPES = new Set([
  "credit",
  "credit_card",
  "savings",
  "investment",
  "isa",
]);

export const ACCOUNT_PURPOSE_OPTIONS: {
  value: AccountPurpose;
  label: string;
  defaultType: string;
  defaultSpendable: boolean;
}[] = [
  {
    value: "spending",
    label: "Spending",
    defaultType: "bank",
    defaultSpendable: true,
  },
  {
    value: "savings",
    label: "Savings",
    defaultType: "savings",
    defaultSpendable: false,
  },
  {
    value: "emergency_fund",
    label: "Emergency Fund",
    defaultType: "savings",
    defaultSpendable: false,
  },
  {
    value: "credit_card",
    label: "Credit Card",
    defaultType: "credit_card",
    defaultSpendable: false,
  },
  {
    value: "investment",
    label: "Investment",
    defaultType: "investment",
    defaultSpendable: false,
  },
];

export const ACCOUNT_INSTITUTION_OPTIONS: {
  value: AccountInstitution;
  label: string;
}[] = [
  { value: "hsbc", label: "HSBC" },
  { value: "chase", label: "Chase" },
  { value: "revolut", label: "Revolut" },
  { value: "lloyds", label: "Lloyds" },
  { value: "monzo", label: "Monzo" },
  { value: "other", label: "Other" },
];

export function isAccountSpendable(
  account: Pick<
    AccountRecord,
    "type" | "account_purpose" | "included_in_safe_to_spend"
  >,
): boolean {
  if (account.included_in_safe_to_spend === false) {
    return false;
  }

  const normalizedType = (account.type || "").trim().toLowerCase();
  if (normalizedType === "credit" || normalizedType === "credit_card") {
    return false;
  }

  const normalizedPurpose = (account.account_purpose || "")
    .trim()
    .toLowerCase();
  if (normalizedPurpose) {
    return normalizedPurpose === "spending";
  }

  if (NON_SPENDABLE_LEGACY_TYPES.has(normalizedType)) {
    return false;
  }

  return true;
}

export function inferAccountPurpose(
  account?: Pick<AccountRecord, "account_purpose" | "type"> | null,
): AccountPurpose {
  if (account?.account_purpose) {
    const match = ACCOUNT_PURPOSE_OPTIONS.find(
      (option) => option.value === account.account_purpose,
    );
    if (match) return match.value;
  }

  const normalizedType = (account?.type || "").trim().toLowerCase();
  if (normalizedType === "credit" || normalizedType === "credit_card") {
    return "credit_card";
  }
  if (normalizedType === "savings") {
    return "savings";
  }
  if (normalizedType === "investment" || normalizedType === "isa") {
    return "investment";
  }
  return "spending";
}

export function formatAccountPurposeLabel(
  purpose?: AccountPurpose | string | null,
  legacyType?: string | null,
): string {
  const resolved = inferAccountPurpose({
    account_purpose: purpose as AccountPurpose | undefined,
    type: legacyType || "",
  });
  return (
    ACCOUNT_PURPOSE_OPTIONS.find((item) => item.value === resolved)?.label ??
    "Spending"
  );
}

export function formatInstitutionLabel(
  institution?: AccountInstitution | string | null,
): string | null {
  if (!institution) return null;
  const normalized = institution.trim().toLowerCase();
  return (
    ACCOUNT_INSTITUTION_OPTIONS.find((item) => item.value === normalized)
      ?.label ?? null
  );
}

export interface AccountsPortfolioSummary {
  totalNetWorth: number;
  liquidSpendable: number;
  protectedBalance: number;
  spendableCount: number;
  protectedCount: number;
}

export function summarizeAccountsPortfolio(
  accounts: AccountRecord[],
): AccountsPortfolioSummary {
  let totalMinor = 0;
  let liquidMinor = 0;
  let protectedMinor = 0;
  let spendableCount = 0;
  let protectedCount = 0;

  for (const account of accounts) {
    const balanceMinor = Number.isFinite(account.balance)
      ? Math.round(account.balance * 100)
      : 0;
    totalMinor += balanceMinor;

    if (isAccountSpendable(account)) {
      liquidMinor += balanceMinor;
      spendableCount += 1;
    } else {
      protectedMinor += balanceMinor;
      protectedCount += 1;
    }
  }

  return {
    totalNetWorth: totalMinor / 100,
    liquidSpendable: liquidMinor / 100,
    protectedBalance: protectedMinor / 100,
    spendableCount,
    protectedCount,
  };
}
