/**
 * Save-data migration framework (stub).
 * Full implementation: Prompt 12 (Persistence, Saves, and Migrations).
 *
 * This module defines the migration registration interface so that
 * the shape is established before any migrators are written.
 */

import type { SchemaVersion } from "@chess-rpg/shared-types";

/** A single migration step from one schema version to the next. */
export interface Migration {
  /** The schema version this migration reads from. */
  readonly fromVersion: SchemaVersion;
  /** The schema version this migration produces. */
  readonly toVersion: SchemaVersion;
  /** Apply the migration to raw save data. Returns the migrated data. */
  migrate(data: unknown): unknown;
}

/** Registry of all registered migrations, in application order. */
const migrations: Migration[] = [];

/** Register a migration.  Migrations must be registered in ascending order. */
export function registerMigration(m: Migration): void {
  migrations.push(m);
}

/** Return a copy of all registered migrations. */
export function getRegisteredMigrations(): readonly Migration[] {
  return [...migrations];
}

/** Stub: apply migrations to bring data up to targetVersion. */
export function applyMigrations(
  data: unknown,
  _fromVersion: SchemaVersion,
  _toVersion: SchemaVersion,
): unknown {
  // No migrations registered yet.  Full chain runner added in Prompt 12.
  return data;
}
