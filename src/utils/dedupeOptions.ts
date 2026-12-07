export const DEFAULT_ACCOUNT_TYPE_NAMES = [
  "bank",
  "credit_card",
  "cash",
  "investment",
  "isa",
  "savings",
] as const;

export interface NamedOptionLike {
  id?: string;
  name?: string | null;
  user_id?: string | null;
}

/**
 * Case-insensitively deduplicates household-shared option rows (e.g. account_types
 * or expense_natures) by trimmed name, preferring the signed-in user's own row
 * whenever both partners share the same option name.
 */
export function dedupeNamedOptions<T extends NamedOptionLike>(
  items: T[] | null | undefined,
  currentUserId?: string | null,
): T[] {
  if (!Array.isArray(items) || items.length === 0) {
    return [];
  }

  const byKey = new Map<string, T>();

  for (const item of items) {
    const rawName = typeof item?.name === "string" ? item.name.trim() : "";
    if (!rawName) continue;
    const key = rawName.toLowerCase();
    const existing = byKey.get(key);

    if (!existing) {
      byKey.set(key, item);
      continue;
    }

    if (
      currentUserId &&
      item.user_id === currentUserId &&
      existing.user_id !== currentUserId
    ) {
      byKey.set(key, item);
    }
  }

  return Array.from(byKey.values());
}

/**
 * Returns unique, trimmed account type names for UI picker pills, falling back
 * to the 6 standard default types when none are loaded.
 */
export function dedupeAccountTypeNames(
  items: NamedOptionLike[] | null | undefined,
): string[] {
  const uniqueNames: string[] = [];
  const seen = new Set<string>();

  if (Array.isArray(items)) {
    for (const item of items) {
      const rawName = typeof item?.name === "string" ? item.name.trim() : "";
      if (!rawName) continue;
      const key = rawName.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        uniqueNames.push(rawName);
      }
    }
  }

  return uniqueNames.length > 0
    ? uniqueNames
    : [...DEFAULT_ACCOUNT_TYPE_NAMES];
}
