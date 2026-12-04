/**
 * game-core/state – authoritative state type stubs.
 *
 * Full state shapes are progressively filled in by later prompts.
 * This file establishes the ownership contract and re-exports the
 * shared-types state primitives so game-core consumers only need one
 * import.
 */

export type {
  AuthoritativeState,
  Snapshot,
  UIState,
} from "@chess-rpg/shared-types";

export { assertDomainContext } from "@chess-rpg/shared-types";
