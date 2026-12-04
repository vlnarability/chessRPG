#!/usr/bin/env node
/**
 * Godot GUT test runner placeholder.
 *
 * Full Godot headless testing is deferred to Prompt 23 because
 * the Godot headless binary requires a specific Linux build that
 * is not available in the current environment.
 *
 * This script:
 *   - Checks whether the Godot headless binary exists at GODOT_BIN.
 *   - If found, runs GUT tests headlessly.
 *   - If not found, prints a documented notice and exits 0 (placeholder).
 *
 * To enable: set the GODOT_BIN environment variable to the path of the
 * Godot 4 headless binary (e.g. /usr/local/bin/godot4-headless).
 *
 * Blocked reason: Godot 4 headless binary not yet obtained.
 * Tracked in: docs/BLOCKED.md, docs/OPEN_QUESTIONS.md.
 */

import { existsSync } from "node:fs";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const GODOT_BIN = process.env.GODOT_BIN ?? "";
const PROJECT_DIR = join(__dirname, "..", "apps", "godot-game");

if (!GODOT_BIN || !existsSync(GODOT_BIN)) {
  console.log(
    "[test:godot] NOTICE: Godot headless binary not available.\n" +
    "  Set GODOT_BIN=/path/to/godot4-headless to enable Godot GUT tests.\n" +
    "  This is a known placeholder - tracked in docs/BLOCKED.md.\n" +
    "  Skipping Godot tests (exit 0).",
  );
  process.exit(0);
}

console.log(`[test:godot] Running GUT tests with ${GODOT_BIN}...`);
try {
  execSync(
    `"${GODOT_BIN}" --headless --path "${PROJECT_DIR}" -s addons/gut/gut_cmdln.gd`,
    { stdio: "inherit" },
  );
  console.log("[test:godot] GUT tests passed.");
  process.exit(0);
} catch (e) {
  console.error("[test:godot] GUT tests FAILED.", e.message);
  process.exit(1);
}
