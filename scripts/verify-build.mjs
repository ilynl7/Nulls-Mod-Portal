#!/usr/bin/env node
/**
 * verify-build.mjs
 *
 * The frontend ships as a prebuilt static build in dist/ — there is no
 * compile step in this repository. This script verifies that the committed
 * build is complete and reports a summary. It is used by `npm run build`
 * (and `npm run check`) so that deployments and CI fail fast when the
 * bundle is missing or broken, instead of serving a blank page.
 *
 * Exit codes: 0 = build is complete, 1 = something is missing.
 */

import { existsSync, readdirSync, statSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dist = path.join(root, "dist");

let failed = false;

function check(ok, message) {
  if (!ok) {
    console.error(`✖ ${message}`);
    failed = true;
  }
}

// Root files required by index.html and the app shell.
for (const file of ["index.html", "logo.png", "logo.svg"]) {
  check(existsSync(path.join(dist, file)), `missing ${file} in dist/`);
}

// The compiled SPA bundle.
const assetsDir = path.join(dist, "assets");
check(
  existsSync(assetsDir) && statSync(assetsDir).isDirectory(),
  "missing dist/assets/ directory"
);
if (existsSync(assetsDir)) {
  const files = readdirSync(assetsDir).filter(
    (f) => f.endsWith(".js") || f.endsWith(".css")
  );
  check(files.some((f) => f.endsWith(".js")), "no JS bundle in dist/assets/");
  check(files.some((f) => f.endsWith(".css")), "no CSS bundle in dist/assets/");
}

// Game data tables used by the CSV explorer.
const csvCounts = {};
for (const dir of ["csv_logic", "csv_client"]) {
  const dirPath = path.join(dist, dir);
  check(
    existsSync(dirPath) && statSync(dirPath).isDirectory(),
    `missing dist/${dir}/ directory`
  );
  if (existsSync(dirPath) && statSync(dirPath).isDirectory()) {
    const tables = readdirSync(dirPath).filter((f) => f.endsWith(".csv"));
    check(tables.length > 0, `dist/${dir}/ contains no .csv tables`);
    csvCounts[dir] = tables.length;
  }
}

if (failed) {
  console.error("");
  console.error("Build verification failed. See the errors above.");
  process.exit(1);
}

console.log("Build verification passed:");
console.log("  dist/index.html       ok");
console.log("  dist/assets/          JS + CSS bundle present");
console.log(`  dist/csv_logic/       ${csvCounts.csv_logic} tables`);
console.log(`  dist/csv_client/      ${csvCounts.csv_client} tables`);
console.log("");
console.log("Nothing to compile — the frontend ships prebuilt in dist/.");
