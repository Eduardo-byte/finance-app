import fs from "fs";
import path from "path";

const PROJECT_ROOT = path.resolve(__dirname, "../..");
const VALID_EXTENSIONS = [
  "",
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".json",
  "/index.ts",
  "/index.tsx",
  "/index.js",
];

function collectSourceFiles(dir: string, files: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".expo") continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectSourceFiles(fullPath, files);
    } else if (/\.(ts|tsx|js|jsx)$/.test(entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
}

describe("Frontend relative imports & asset require() paths", () => {
  it("resolves every relative import and require() path across App.tsx, index.ts, and src/", () => {
    const sourceFiles = [
      path.join(PROJECT_ROOT, "App.tsx"),
      path.join(PROJECT_ROOT, "index.ts"),
      ...collectSourceFiles(path.join(PROJECT_ROOT, "src")),
    ];

    const pattern =
      /(?:from\s+|require\s*\(\s*|import\s*\(\s*)["'](\.\.?\/[^"']+)["']/g;
    const unresolved: string[] = [];

    for (const file of sourceFiles) {
      const content = fs.readFileSync(file, "utf8");
      let match: RegExpExecArray | null;
      while ((match = pattern.exec(content)) !== null) {
        const specifier = match[1];
        const target = path.resolve(path.dirname(file), specifier);
        const exists = VALID_EXTENSIONS.some((ext) =>
          fs.existsSync(`${target}${ext}`),
        );
        if (!exists) {
          unresolved.push(
            `${path.relative(PROJECT_ROOT, file)} -> ${specifier}`,
          );
        }
      }
    }

    expect(unresolved).toEqual([]);
  });
});
