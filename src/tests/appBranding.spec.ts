import {
  DEFAULT_APP_NAME,
  getAppName,
  getRemoteBrandIconUrl,
} from "../utils/appBranding";

import appJson from "../../app.json";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const resolveAppConfig = require("../../app.config.js");

describe("appBranding utility and dynamic Expo app.config.js", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("returns the default brand name when EXPO_PUBLIC_APP_NAME is unset or blank", () => {
    expect(getAppName(undefined)).toBe(DEFAULT_APP_NAME);
    expect(getAppName("   ")).toBe(DEFAULT_APP_NAME);
  });

  it("returns the trimmed EXPO_PUBLIC_APP_NAME override when configured", () => {
    expect(getAppName("  Cadence Home  ")).toBe("Cadence Home");
  });

  it("accepts only valid HTTPS URLs for optional remote runtime brand icons", () => {
    expect(
      getRemoteBrandIconUrl("https://cdn.example.com/cadence-icon.png"),
    ).toBe("https://cdn.example.com/cadence-icon.png");

    expect(
      getRemoteBrandIconUrl("http://cdn.example.com/insecure.png"),
    ).toBeNull();

    expect(getRemoteBrandIconUrl("javascript:alert(1)")).toBeNull();
    expect(getRemoteBrandIconUrl("")).toBeNull();
  });

  it("resolves dynamic app name and icon fields from env while preserving EAS identity", () => {
    delete process.env.EXPO_PUBLIC_APP_NAME;
    delete process.env.EXPO_PUBLIC_APP_ICON;
    delete process.env.EXPO_PUBLIC_ANDROID_ICON_FOREGROUND;
    delete process.env.EXPO_PUBLIC_ICON_BG_COLOR;

    const defaultConfig = resolveAppConfig({ config: appJson.expo });
    expect(defaultConfig.name).toBe("Cadence");
    expect(defaultConfig.slug).toBe("finance-app");
    expect(defaultConfig.icon).toBe("./assets/icon.png");
    expect(defaultConfig.android.package).toBe("com.edbrito.financeapp");
    expect(defaultConfig.android.adaptiveIcon.backgroundColor).toBe("#091119");
    expect(defaultConfig.extra.eas.projectId).toBe(
      "42e5fada-b5f5-4192-aae3-fe760a0f336e",
    );

    process.env.EXPO_PUBLIC_APP_NAME = "My Custom Finance";
    process.env.EXPO_PUBLIC_APP_ICON = "./assets/custom-icon.png";
    process.env.EXPO_PUBLIC_ANDROID_ICON_FOREGROUND = "./assets/custom-fg.png";
    process.env.EXPO_PUBLIC_ICON_BG_COLOR = "#0F172A";

    const overriddenConfig = resolveAppConfig({ config: appJson.expo });
    expect(overriddenConfig.name).toBe("My Custom Finance");
    expect(overriddenConfig.icon).toBe("./assets/custom-icon.png");
    expect(overriddenConfig.android.adaptiveIcon.foregroundImage).toBe(
      "./assets/custom-fg.png",
    );
    expect(overriddenConfig.android.adaptiveIcon.backgroundColor).toBe(
      "#0F172A",
    );
    expect(overriddenConfig.slug).toBe("finance-app");
    expect(overriddenConfig.android.package).toBe("com.edbrito.financeapp");
  });

  it("ignores invalid hex color values in EXPO_PUBLIC_ICON_BG_COLOR", () => {
    process.env.EXPO_PUBLIC_ICON_BG_COLOR = "not-a-hex-color";
    const resolved = resolveAppConfig({ config: appJson.expo });
    expect(resolved.android.adaptiveIcon.backgroundColor).toBe("#091119");
  });
});
