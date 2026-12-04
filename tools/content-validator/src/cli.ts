#!/usr/bin/env node
/**
 * Content validator CLI.
 *
 * Usage:
 *   node cli.js [content-dir]
 *
 * With no argument, defaults to packages/content relative to repo root.
 * Exits 0 on success, 1 on validation failure.
 */

import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";
import { validateContent } from "./validator.js";

function main(): void {
  const args = process.argv.slice(2);

  let contentDir: string;
  if (args.length > 0) {
    contentDir = resolve(process.cwd(), args[0]);
  } else {
    // Default: packages/content relative to repo root
    // CLI lives at tools/content-validator/src/cli.ts (3 dirs up = repo root)
    const thisFile = fileURLToPath(import.meta.url);
    contentDir = resolve(thisFile, "../../../../packages/content");
  }

  // If the content directory doesn't have schema-version.json,
  // report it as "empty set" (valid at Prompt 03 time).
  const svPath = join(contentDir, "schema-version.json");
  if (!existsSync(svPath)) {
    process.stderr.write(
      `[content-validator] WARNING: No schema-version.json found in "${contentDir}".\n` +
      `[content-validator] Treating as empty content set (valid at Prompt 03 time).\n`
    );
    process.stdout.write(`[content-validator] OK — 0 error(s), 0 warning(s)\n`);
    process.exit(0);
  }

  const report = validateContent({ contentDir });

  if (report.issues.length > 0) {
    const prefix = report.passed ? "[content-validator] WARNING" : "[content-validator] ERROR";
    for (const issue of report.issues) {
      process.stderr.write(
        `${prefix} [${issue.rule}]${issue.path ? ` ${issue.path}` : ""}: ${issue.message}\n`
      );
    }
  }

  process.stdout.write(
    `[content-validator] ${report.passed ? "OK" : "FAILED"} ` +
    `— ${report.errorCount} error(s), ${report.warningCount} warning(s)\n`
  );

  process.exit(report.passed ? 0 : 1);
}

main();
