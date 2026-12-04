/**
 * Bundler-friendly entry point for Next.js / webpack.
 *
 * This file avoids Node.js-style .js extension imports that break
 * webpack's module resolution. It re-exports the essential constants
 * that the web prototype needs.
 *
 * Full ESM entry (requires Node.js 18+ or Vite): import from "@chess-rpg/game-core"
 * Webpack/Next.js: import from "@chess-rpg/game-core/web"
 *
 * Note: This limitation is tracked in docs/OPEN_QUESTIONS.md.
 * A proper build pipeline (Prompt 23+) will eliminate this workaround.
 */

export const GAME_CORE_VERSION = "0.1.0";

export const STATE_OWNERSHIP_RULE = "domain-authoritative" as const;
