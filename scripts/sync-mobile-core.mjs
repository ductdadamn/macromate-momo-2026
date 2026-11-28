#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const webSrc = path.join(rootDir, "src");
const mobileCore = path.join(rootDir, "mobile", "src", "core");

const FILES_TO_SYNC = [
  { from: "types/macromate.ts", to: "types/macromate.ts" },
  { from: "data/category-benchmarks.ts", to: "data/category-benchmarks.ts" },
  { from: "data/fresh-foods-vn.ts", to: "data/fresh-foods-vn.ts" },
  { from: "data/judge-demo-items.ts", to: "data/judge-demo-items.ts" },
  { from: "lib/nutrition-math.ts", to: "lib/nutrition-math.ts" },
  { from: "lib/compare-engine.ts", to: "lib/compare-engine.ts" },
];

for (const entry of FILES_TO_SYNC) {
  const srcPath = path.join(webSrc, entry.from);
  const destPath = path.join(mobileCore, entry.to);
  let content = fs.readFileSync(srcPath, "utf8");

  // Rewrite Next.js "@/..." alias imports to relative imports for Expo Metro
  content = content
    .replaceAll('"@/types/', '"../types/')
    .replaceAll('"@/data/', '"../data/')
    .replaceAll('"@/lib/', '"../lib/');

  const header =
    "// AUTO-GENERATED from src/ via scripts/sync-mobile-core.mjs — DO NOT EDIT DIRECTLY.\n\n";
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, header + content, "utf8");
}

console.log(`Synced ${FILES_TO_SYNC.length} shared core files into mobile/src/core/`);
