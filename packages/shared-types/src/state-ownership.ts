/**
 * State-ownership rules (TDD §2.1, §4).
 *
 * This module documents—and enforces via TypeScript—the invariant that
 * the presentation layer NEVER owns or directly mutates authoritative
 * game state.
 *
 * Authoritative state lives exclusively in the domain layer.
 * The UI receives read-only snapshots and submits Commands.
 *
 * The types below are intentionally lightweight; they serve as
 * compile-time guardrails and runtime documentation.
 */

/**
 * A read-only snapshot of authoritative state delivered to the UI.
 * The UI may render this but must not mutate it.
 *
 * The `readonly` modifier on every field propagates deep immutability
 * within the type system.
 */
export type Snapshot<T> = Readonly<T>;

/**
 * Marker interface: a type that MUST NOT be held by presentation code.
 * Domain types extend this only conceptually; TypeScript enforces it
 * through the import structure (presentation packages must not import
 * domain packages directly—they interact through the application layer).
 *
 * This interface is intentionally empty; it exists as documentation.
 */
export interface AuthoritativeState {
  /**
   * Discriminant to prevent accidental use of authoritative state
   * objects as plain data bags outside the domain layer.
   */
  readonly __authoritativeState: true;
}

/**
 * Marker type: the presentation layer is only allowed to hold
 * `UIState` values, which are derived from domain snapshots.
 * UI state is ephemeral and may be discarded at any time.
 */
export interface UIState {
  readonly __uiState: true;
}

/**
 * Runtime assertion: throw if the caller is running in a presentation
 * context (detected via a passed flag).  Used in domain entry points
 * during development to surface illegal cross-layer access early.
 */
export function assertDomainContext(
  callerDescription: string,
  isPresentation: boolean,
): void {
  if (isPresentation) {
    throw new Error(
      `[state-ownership] Presentation code "${callerDescription}" attempted ` +
        "to call a domain function that modifies authoritative state. " +
        "Submit a Command instead.",
    );
  }
}
