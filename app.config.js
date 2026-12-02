const DEFAULT_APP_NAME = "Cadence";
const DEFAULT_ICON_PATH = "./assets/icon.png";
const DEFAULT_ANDROID_FOREGROUND_PATH = "./assets/android-icon-foreground.png";
const DEFAULT_ANDROID_BACKGROUND_PATH = "./assets/android-icon-background.png";
const DEFAULT_ANDROID_MONOCHROME_PATH = "./assets/android-icon-monochrome.png";
const DEFAULT_ICON_BG_COLOR = "#091119";
const HEX_COLOR_PATTERN = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

function readNonEmptyEnv(value, fallback) {
  if (typeof value !== "string") {
    return fallback;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

function readValidHexColor(value, fallback) {
  const candidate = readNonEmptyEnv(value, fallback);
  return HEX_COLOR_PATTERN.test(candidate) ? candidate : fallback;
}

/**
 * Dynamic Expo configuration wrapping app.json so app branding (display name
 * and icon assets) can be overridden from .env locally or EAS Environment
 * Variables during cloud builds without changing the app slug or package ID.
 */
module.exports = ({ config }) => {
  const env = process.env;
  const existingAdaptiveIcon = config.android?.adaptiveIcon ?? {};

  const appName = readNonEmptyEnv(
    env["EXPO_PUBLIC_APP_NAME"],
    config.name || DEFAULT_APP_NAME,
  );
  const appIcon = readNonEmptyEnv(
    env["EXPO_PUBLIC_APP_ICON"],
    config.icon || DEFAULT_ICON_PATH,
  );
  const androidForegroundImage = readNonEmptyEnv(
    env["EXPO_PUBLIC_ANDROID_ICON_FOREGROUND"],
    existingAdaptiveIcon.foregroundImage || DEFAULT_ANDROID_FOREGROUND_PATH,
  );
  const androidBackgroundImage = readNonEmptyEnv(
    env["EXPO_PUBLIC_ANDROID_ICON_BACKGROUND"],
    existingAdaptiveIcon.backgroundImage || DEFAULT_ANDROID_BACKGROUND_PATH,
  );
  const androidMonochromeImage = readNonEmptyEnv(
    env["EXPO_PUBLIC_ANDROID_ICON_MONOCHROME"],
    existingAdaptiveIcon.monochromeImage || DEFAULT_ANDROID_MONOCHROME_PATH,
  );
  const iconBackgroundColor = readValidHexColor(
    env["EXPO_PUBLIC_ICON_BG_COLOR"],
    existingAdaptiveIcon.backgroundColor || DEFAULT_ICON_BG_COLOR,
  );

  return {
    ...config,
    name: appName,
    icon: appIcon,
    android: {
      ...config.android,
      adaptiveIcon: {
        ...existingAdaptiveIcon,
        backgroundColor: iconBackgroundColor,
        foregroundImage: androidForegroundImage,
        backgroundImage: androidBackgroundImage,
        monochromeImage: androidMonochromeImage,
      },
    },
  };
};
