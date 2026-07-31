import AppLogger from "../utils/logger";

describe("AppLogger", () => {
  let logSpy: jest.SpyInstance;
  let warnSpy: jest.SpyInstance;
  let errorSpy: jest.SpyInstance;

  beforeEach(() => {
    // Enable __DEV__ for testing logger behavior
    (global as any).__DEV__ = true;
    logSpy = jest.spyOn(console, "log").mockImplementation(() => {});
    warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
    errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should log info messages during development", () => {
    AppLogger.info("Test Message", { key: "val" });
    expect(logSpy).toHaveBeenCalledWith("🔵 [INFO] Test Message", {
      key: "val",
    });
  });

  it("should log warning messages during development", () => {
    AppLogger.warn("Test Warning", { key: "val" });
    expect(warnSpy).toHaveBeenCalledWith("🟠 [WARN] Test Warning", {
      key: "val",
    });
  });

  it("should log error messages during development", () => {
    AppLogger.error("Test Error", "Stack Trace");
    expect(errorSpy).toHaveBeenCalledWith(
      "🔴 [ERROR] Test Error",
      "Stack Trace",
    );
  });

  it("should log auth messages during development", () => {
    AppLogger.auth("User Auth Event", "user@example.com");
    expect(logSpy).toHaveBeenCalledWith(
      "🔐 [AUTH] User Auth Event",
      "user@example.com",
    );
  });

  it("should log network messages during development", () => {
    AppLogger.network("Network Request", "GET /api");
    expect(logSpy).toHaveBeenCalledWith(
      "🌐 [NETWORK] Network Request",
      "GET /api",
    );
  });

  it("should NOT log messages when __DEV__ is false", () => {
    // Modify private static property directly for this test
    (AppLogger as any).isDev = false;
    AppLogger.info("Test Message");
    expect(logSpy).not.toHaveBeenCalled();
    // Restore it
    (AppLogger as any).isDev = true;
  });
});
