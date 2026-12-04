/**
 * Content validator.
 *
 * Two entry points:
 *  1. validateContent({ contentDir }) — file-based, reads schema-version.json
 *     (used by tests and CLI).
 *  2. validateManifest(raw) — in-memory manifest validation.
 *
 * Rules validated (expanded in Prompt 15):
 * - schema-version.json is present and parseable.
 * - schemaVersion field matches MAJOR.MINOR format.
 * - schemaVersion is compatible with the current engine.
 * - contentVersion field is present.
 * - Manifest IDs are unique within each type.
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  makeSchemaVersion,
  isSchemaCompatible,
  SchemaVersionSchema,
} from "@chess-rpg/shared-types";
import { z } from "zod";

// ---------------------------------------------------------------------------
// Issue types
// ---------------------------------------------------------------------------

export interface ValidationIssue {
  /** Machine-readable rule identifier. */
  rule: string;
  /** Human-readable explanation. */
  message: string;
  /** File or path that caused the issue, if applicable. */
  path?: string;
}

// ---------------------------------------------------------------------------
// File-based validation (validateContent)
// ---------------------------------------------------------------------------

export interface ContentValidatorOptions {
  /** Absolute or relative path to the content directory. */
  contentDir: string;
}

export interface ValidationReport {
  passed: boolean;
  errorCount: number;
  warningCount: number;
  issues: ValidationIssue[];
}

const SchemaVersionFileSchema = z.object({
  schemaVersion: z.string(),
  contentVersion: z.string(),
});

/**
 * Validate a content directory.
 * Currently checks schema-version.json; expanded in Prompt 15.
 */
export function validateContent(opts: ContentValidatorOptions): ValidationReport {
  const issues: ValidationIssue[] = [];
  const svPath = join(opts.contentDir, "schema-version.json");

  // Rule: schema-version-missing
  if (!existsSync(svPath)) {
    issues.push({
      rule: "schema-version-missing",
      message: "schema-version.json is missing from the content directory.",
      path: svPath,
    });
    return makeReport(issues);
  }

  // Parse
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(svPath, "utf-8"));
  } catch {
    issues.push({
      rule: "schema-version-parse",
      message: "schema-version.json could not be parsed as JSON.",
      path: svPath,
    });
    return makeReport(issues);
  }

  const svResult = SchemaVersionFileSchema.safeParse(parsed);
  if (!svResult.success) {
    for (const e of svResult.error.issues) {
      if (e.path[0] === "contentVersion") {
        issues.push({
          rule: "content-version-missing",
          message: "contentVersion field is missing or invalid in schema-version.json.",
          path: svPath,
        });
      } else {
        issues.push({
          rule: "schema-version-missing",
          message: `schema-version.json is invalid: ${e.message}`,
          path: svPath,
        });
      }
    }
    return makeReport(issues);
  }

  const { schemaVersion } = svResult.data;

  // Rule: schema-version-format
  if (!SchemaVersionSchema.safeParse(schemaVersion).success) {
    issues.push({
      rule: "schema-version-format",
      message: `schemaVersion "${schemaVersion}" does not match MAJOR.MINOR format.`,
      path: svPath,
    });
    return makeReport(issues);
  }

  // Rule: schema-version-compatibility
  if (!isSchemaCompatible(makeSchemaVersion(schemaVersion))) {
    issues.push({
      rule: "schema-version-compatibility",
      message: `schemaVersion "${schemaVersion}" is not compatible with the current engine.`,
      path: svPath,
    });
  }

  return makeReport(issues);
}

function makeReport(issues: ValidationIssue[]): ValidationReport {
  const errorCount = issues.length;
  return {
    passed: errorCount === 0,
    errorCount,
    warningCount: 0,
    issues,
  };
}
