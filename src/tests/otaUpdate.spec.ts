import * as fs from "fs";
import * as path from "path";
import * as Updates from "expo-updates";
import { checkAndApplyOtaUpdate } from "../utils/checkOtaUpdate";

jest.mock("expo-updates", () => ({
  isEnabled: true,
  checkForUpdateAsync: jest.fn(),
  fetchUpdateAsync: jest.fn(),
  reloadAsync: jest.fn(),
}));

describe("Expo EAS OTA Auto-Update Pipeline & Helper", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (Updates as { isEnabled: boolean }).isEnabled = true;
  });

  it("skips update checks in development mode or when expo-updates is disabled", async () => {
    await expect(checkAndApplyOtaUpdate(true)).resolves.toBe(false);
    expect(Updates.checkForUpdateAsync).not.toHaveBeenCalled();

    (Updates as { isEnabled: boolean }).isEnabled = false;
    await expect(checkAndApplyOtaUpdate(false)).resolves.toBe(false);
    expect(Updates.checkForUpdateAsync).not.toHaveBeenCalled();
  });

  it("does not fetch or reload when app is already on the latest update", async () => {
    (Updates.checkForUpdateAsync as jest.Mock).mockResolvedValueOnce({
      isAvailable: false,
    });

    await expect(checkAndApplyOtaUpdate(false)).resolves.toBe(false);
    expect(Updates.checkForUpdateAsync).toHaveBeenCalledTimes(1);
    expect(Updates.fetchUpdateAsync).not.toHaveBeenCalled();
    expect(Updates.reloadAsync).not.toHaveBeenCalled();
  });

  it("fetches and reloads immediately when an OTA update is available", async () => {
    (Updates.checkForUpdateAsync as jest.Mock).mockResolvedValueOnce({
      isAvailable: true,
    });
    (Updates.fetchUpdateAsync as jest.Mock).mockResolvedValueOnce({
      isNew: true,
    });
    (Updates.reloadAsync as jest.Mock).mockResolvedValueOnce(undefined);

    await expect(checkAndApplyOtaUpdate(false)).resolves.toBe(true);
    expect(Updates.fetchUpdateAsync).toHaveBeenCalledTimes(1);
    expect(Updates.reloadAsync).toHaveBeenCalledTimes(1);
  });

  it("swallows network errors gracefully so offline startup never fails", async () => {
    (Updates.checkForUpdateAsync as jest.Mock).mockRejectedValueOnce(
      new Error("Offline"),
    );

    await expect(checkAndApplyOtaUpdate(false)).resolves.toBe(false);
  });

  it("binds preview and production environments in eas.json and configures GitHub Actions OTA workflow", () => {
    const easPath = path.resolve(__dirname, "../../eas.json");
    const easJson = JSON.parse(fs.readFileSync(easPath, "utf8")) as {
      build: Record<string, { environment?: string; channel?: string }>;
    };

    expect(easJson.build.preview.channel).toBe("preview");
    expect(easJson.build.preview.environment).toBe("preview");
    expect(easJson.build.production.channel).toBe("production");
    expect(easJson.build.production.environment).toBe("production");

    const workflowPath = path.resolve(
      __dirname,
      "../../.github/workflows/eas-update.yml",
    );
    const workflowYaml = fs.readFileSync(workflowPath, "utf8");
    expect(workflowYaml).toContain("secrets.EXPO_TOKEN");
    expect(workflowYaml).toContain(
      "eas update --branch preview --environment preview --auto --non-interactive",
    );
  });
});
