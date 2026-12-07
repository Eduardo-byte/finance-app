import {
  DEFAULT_ACCOUNT_TYPE_NAMES,
  dedupeAccountTypeNames,
  dedupeNamedOptions,
} from "../utils/dedupeOptions";

describe("dedupeOptions utility", () => {
  it("deduplicates partner-shared default account types into unique picker keys while preserving custom partner types", () => {
    const partnerSeededRows = [
      { id: "edu-1", name: "bank", user_id: "edu" },
      { id: "edu-2", name: "cash", user_id: "edu" },
      { id: "edu-3", name: "credit_card", user_id: "edu" },
      { id: "edu-4", name: "investment", user_id: "edu" },
      { id: "edu-5", name: "isa", user_id: "edu" },
      { id: "edu-6", name: "savings", user_id: "edu" },
      { id: "mon-1", name: "Bank ", user_id: "mon" },
      { id: "mon-2", name: "cash", user_id: "mon" },
      { id: "mon-3", name: "credit_card", user_id: "mon" },
      { id: "mon-4", name: "investment", user_id: "mon" },
      { id: "mon-5", name: "isa", user_id: "mon" },
      { id: "mon-6", name: "savings", user_id: "mon" },
      { id: "mon-7", name: "premium_bonds", user_id: "mon" },
    ];

    const names = dedupeAccountTypeNames(partnerSeededRows);
    expect(names).toEqual([
      "bank",
      "cash",
      "credit_card",
      "investment",
      "isa",
      "savings",
      "premium_bonds",
    ]);
    expect(new Set(names.map((n) => n.toLowerCase())).size).toBe(names.length);
  });

  it("falls back to the 6 standard default account types when empty", () => {
    expect(dedupeAccountTypeNames([])).toEqual([...DEFAULT_ACCOUNT_TYPE_NAMES]);
    expect(dedupeAccountTypeNames(null)).toEqual([
      ...DEFAULT_ACCOUNT_TYPE_NAMES,
    ]);
  });

  it("prefers the signed-in user's own row when deduplicating named options", () => {
    const rows = [
      { id: "mon-1", name: "One-Off", user_id: "mon" },
      { id: "edu-1", name: "one-off", user_id: "edu" },
      { id: "mon-2", name: "Holiday", user_id: "mon" },
    ];

    const deduped = dedupeNamedOptions(rows, "edu");
    expect(deduped).toEqual([
      { id: "edu-1", name: "one-off", user_id: "edu" },
      { id: "mon-2", name: "Holiday", user_id: "mon" },
    ]);
  });
});
