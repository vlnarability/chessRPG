/**
 * Command/result conventions.
 *
 * The domain exposes validated commands and resulting state snapshots.
 * The UI submits intent via commands; it never mutates domain state
 * directly (TDD §2.1, §4).
 *
 * Pattern:
 *   - Command<TPayload>  – intent submitted by the presentation layer.
 *   - CommandResult<TOk> – discriminated union: ok (with snapshot) or
 *     err (with structured error list). Never throws.
 */

import type { SchemaVersion } from "./ids.js";

// ---------------------------------------------------------------------------
// Command envelope
// ---------------------------------------------------------------------------

/** Every command includes a type discriminant and a payload. */
export interface Command<TType extends string, TPayload = void> {
  readonly type: TType;
  readonly payload: TPayload;
}

// ---------------------------------------------------------------------------
// Result conventions
// ---------------------------------------------------------------------------

/** An individual validation/domain error. */
export interface DomainError {
  /** Machine-readable error code (snake_case). */
  readonly code: string;
  /** Human-readable message (English; for logs/debug only). */
  readonly message: string;
  /** Optional context – which field or entity caused the error. */
  readonly field?: string;
}

/** Successful command result. */
export interface OkResult<T> {
  readonly ok: true;
  readonly value: T;
}

/** Failed command result – the command was rejected; state is unchanged. */
export interface ErrResult {
  readonly ok: false;
  readonly errors: readonly DomainError[];
}

/** Discriminated union returned by every domain command handler. */
export type CommandResult<T> = OkResult<T> | ErrResult;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

export function ok<T>(value: T): OkResult<T> {
  return { ok: true, value };
}

export function err(...errors: DomainError[]): ErrResult {
  return { ok: false, errors };
}

export function domainError(code: string, message: string, field?: string): DomainError {
  return { code, message, ...(field !== undefined ? { field } : {}) };
}

/** Type-guard: narrow a CommandResult to its ok branch. */
export function isOk<T>(result: CommandResult<T>): result is OkResult<T> {
  return result.ok === true;
}

/** Type-guard: narrow a CommandResult to its err branch. */
export function isErr<T>(result: CommandResult<T>): result is ErrResult {
  return result.ok === false;
}

// ---------------------------------------------------------------------------
// Versioned snapshot envelope
// ---------------------------------------------------------------------------

/**
 * Every serialisable snapshot embeds schema versioning so that
 * migrations can detect incompatible data (TDD §13.1, §14.1).
 */
export interface VersionedEnvelope {
  /** Schema version this record was written with. */
  readonly schemaVersion: SchemaVersion;
  /** Game engine version that produced this record. */
  readonly gameVersion: string;
  /** Content-pack version that was active when this was produced. */
  readonly contentVersion: string;
}
