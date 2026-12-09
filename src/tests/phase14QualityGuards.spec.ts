import * as fs from "fs";
import * as path from "path";

const SRC_ROOT = path.resolve(__dirname, "..");
const APP_ROOT = path.resolve(__dirname, "../..");

function collectFiles(
  dir: string,
  extFilter: (filePath: string) => boolean,
  acc: string[] = [],
): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "tests" || entry.name === "node_modules") continue;
      collectFiles(full, extFilter, acc);
    } else if (extFilter(full)) {
      acc.push(full);
    }
  }
  return acc;
}

describe("Phase 14, Milestone 14.3 — Full-App Quality & Release Guardrails", () => {
  it("keeps every .tsx file under src/ strictly under 500 lines", () => {
    const tsxFiles = collectFiles(SRC_ROOT, (p) => p.endsWith(".tsx"));
    expect(tsxFiles.length).toBeGreaterThan(40);

    const oversized: string[] = [];
    for (const file of tsxFiles) {
      const lines = fs.readFileSync(file, "utf8").split(/\r?\n/).length;
      if (lines >= 500) {
        oversized.push(`${path.relative(APP_ROOT, file)} (${lines} lines)`);
      }
    }
    expect(oversized).toEqual([]);
  });

  it("enforces zero emojis across all .tsx UI files", () => {
    const emojiRe = /\p{Extended_Pictographic}/u;
    const tsxFiles = collectFiles(SRC_ROOT, (p) => p.endsWith(".tsx"));
    const withEmojis: string[] = [];
    for (const file of tsxFiles) {
      const content = fs.readFileSync(file, "utf8");
      if (emojiRe.test(content)) {
        withEmojis.push(path.relative(APP_ROOT, file));
      }
    }
    expect(withEmojis).toEqual([]);
  });

  it("enforces zero direct supabase.from() queries and zero AsyncStorage/localStorage preference storage in src/", () => {
    const sourceFiles = collectFiles(
      SRC_ROOT,
      (p) => p.endsWith(".ts") || p.endsWith(".tsx"),
    );

    const directDbHits: string[] = [];
    const localStorageHits: string[] = [];

    for (const file of sourceFiles) {
      const content = fs.readFileSync(file, "utf8");
      if (content.includes("supabase.from(")) {
        directDbHits.push(path.relative(APP_ROOT, file));
      }
      if (/\b(AsyncStorage|localStorage)\b/.test(content)) {
        localStorageHits.push(path.relative(APP_ROOT, file));
      }
    }

    expect(directDbHits).toEqual([]);
    expect(localStorageHits).toEqual([]);
  });

  it("keeps app.json and package.json aligned on release version 1.1.0 with appVersion runtime policy", () => {
    const appJson = JSON.parse(
      fs.readFileSync(path.join(APP_ROOT, "app.json"), "utf8"),
    );
    const pkgJson = JSON.parse(
      fs.readFileSync(path.join(APP_ROOT, "package.json"), "utf8"),
    );
    expect(appJson.expo.version).toBe("1.1.0");
    expect(pkgJson.version).toBe("1.1.0");
    expect(appJson.expo.runtimeVersion?.policy).toBe("appVersion");
  });
});
