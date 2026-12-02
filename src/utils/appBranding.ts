export const DEFAULT_APP_NAME = "Cadence";
export const DEFAULT_APP_TAGLINE =
  "Calm, clear control over your personal and shared money.";

/**
 * Returns the configured brand display name from environment variables,
 * falling back cleanly to the default product name.
 *
 * Uses static dot-notation default (process.env.EXPO_PUBLIC_APP_NAME) so
 * Expo Metro / babel-preset-expo reliably inlines the value in release builds.
 */
export function getAppName(
  configuredName: string | undefined = process.env.EXPO_PUBLIC_APP_NAME,
): string {
  const candidate = configuredName?.trim();
  return candidate && candidate.length > 0 ? candidate : DEFAULT_APP_NAME;
}

/**
 * Validates and returns an optional HTTPS remote logo URL from environment
 * variables for runtime UI display. Non-HTTPS schemes are rejected to avoid
 * unsafe image URIs.
 */
export function getRemoteBrandIconUrl(
  configuredUrl: string | undefined = process.env.EXPO_PUBLIC_APP_ICON_URL,
): string | null {
  const candidate = configuredUrl?.trim();
  if (!candidate) {
    return null;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}
