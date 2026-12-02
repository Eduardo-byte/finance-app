import * as Updates from "expo-updates";
import { Platform } from "react-native";

/**
 * Safely checks for an Over-the-Air EAS Update in installed release/preview builds
 * and reloads the app immediately when a new JS bundle is available.
 * Never throws or blocks startup in dev mode, web, Expo Go, or offline launches.
 */
export async function checkAndApplyOtaUpdate(
  isDev: boolean = typeof __DEV__ !== "undefined" ? __DEV__ : true,
): Promise<boolean> {
  if (isDev || Platform.OS === "web" || !Updates.isEnabled) {
    return false;
  }

  try {
    const update = await Updates.checkForUpdateAsync();
    if (!update.isAvailable) {
      return false;
    }

    await Updates.fetchUpdateAsync();
    await Updates.reloadAsync();
    return true;
  } catch {
    return false;
  }
}
