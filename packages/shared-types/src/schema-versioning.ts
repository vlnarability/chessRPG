/**
 * JSON schema versioning and validation helpers (TDD §13.1, §14.1).
 *
 * Every content definition and save envelope embeds a schemaVersion
 * field.  This module provides:
 *   - The canonical CURRENT_SCHEMA_VERSION constant.
 *   - A Zod schema for schema-version strings.
 *   - A utility to compare versions and decide compatibility.
 *   - Localization-key naming conventions (documented as a constant).
 */

import { z } from "zod";
import type { SchemaVersion } from "./ids.js";
import { makeSchemaVersion } from "./ids.js";

// ---------------------------------------------------------------------------
// Version constants
// ---------------------------------------------------------------------------

/** The schema version produced by the current engine build. */
export const CURRENT_SCHEMA_VERSION: SchemaVersion = makeSchemaVersion("1.0");

/** The oldest schema version the current engine can migrate from. */
export const MINIMUM_SUPPORTED_SCHEMA_VERSION: SchemaVersion = makeSchemaVersion("1.0");

// ---------------------------------------------------------------------------
// Zod validator
// ---------------------------------------------------------------------------

/**
 * Schema version must be "MAJOR.MINOR" where both parts are
 * non-negative integers.
 */
export const SchemaVersionSchema = z
  .string()
  .regex(/^\d+\.\d+$/, "Schema version must match MAJOR.MINOR (e.g. '1.0')");

// ---------------------------------------------------------------------------
// Comparison helpers
// ---------------------------------------------------------------------------

/** Parse a SchemaVersion into { major, minor }. */
function parseVersion(v: SchemaVersion): { major: number; minor: number } {
  const [major, minor] = v.split(".").map(Number);
  return { major, minor };
}

/** Compare two schema versions. Returns -1 / 0 / +1. */
export function compareSchemaVersions(
  a: SchemaVersion,
  b: SchemaVersion,
): -1 | 0 | 1 {
  const pa = parseVersion(a);
  const pb = parseVersion(b);
  if (pa.major !== pb.major) return pa.major < pb.major ? -1 : 1;
  if (pa.minor !== pb.minor) return pa.minor < pb.minor ? -1 : 1;
  return 0;
}

/** True if `candidate` is compatible with the current engine schema. */
export function isSchemaCompatible(candidate: SchemaVersion): boolean {
  const minCmp = compareSchemaVersions(candidate, MINIMUM_SUPPORTED_SCHEMA_VERSION);
  const maxCmp = compareSchemaVersions(candidate, CURRENT_SCHEMA_VERSION);
  // Compatible if candidate >= minimum AND candidate <= current
  return minCmp >= 0 && maxCmp <= 0;
}

// ---------------------------------------------------------------------------
// Localization-key naming conventions (TDD §8.1, §13.1)
// ---------------------------------------------------------------------------

/**
 * Localization keys follow the pattern:
 *   <category>.<entityId>.<field>
 *
 * Examples:
 *   ability.rally.name
 *   ability.rally.description
 *   status.stun.name
 *   piece.knight.name
 *   trait.courageous.name
 *   building.barracks.name
 *
 * This constant serves as executable documentation of the convention.
 */
export const LOCALIZATION_KEY_PATTERN = /^[a-z_]+\.[a-z0-9_]+\.[a-z_]+$/;

export const LocalizationKeySchema = z
  .string()
  .regex(
    LOCALIZATION_KEY_PATTERN,
    "Localization key must match <category>.<entityId>.<field>",
  );
