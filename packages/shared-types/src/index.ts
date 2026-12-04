/**
 * @chess-rpg/shared-types
 *
 * Stable contracts shared across all packages:
 * - Branded ID types
 * - Variable-width/height coordinate model
 * - Command/result conventions
 * - Domain-event envelope
 * - State-ownership rules
 * - JSON schema versioning + localization-key conventions
 * - Structured logger + diagnostic-bundle type
 */

export * from "./ids.js";
export * from "./coordinates.js";
export * from "./commands.js";
export * from "./state-ownership.js";
export * from "./schema-versioning.js";
export * from "./logger.js";
