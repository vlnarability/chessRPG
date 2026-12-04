/**
 * @chess-rpg/game-core
 *
 * The authoritative domain layer.  All game-logic entry points are
 * exported from this file.  The presentation layer (Next.js, Godot)
 * must only import from here – never from internal sub-paths.
 *
 * Sub-modules are populated incrementally across Prompts 05-17.
 * This stub ensures the package can be imported by the web-prototype
 * and the content-validator at Prompt 03 time.
 */

// Re-export shared contracts so consumers don't need a second import.
export * from "@chess-rpg/shared-types";

// State layer
export * from "./state/index.js";

/** Package identity constant (useful for version assertions in tests). */
export const GAME_CORE_VERSION = "0.1.0";
