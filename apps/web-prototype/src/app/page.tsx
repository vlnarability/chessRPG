/**
 * Root page of the Chess RPG web prototype.
 *
 * IMPORTANT: This component renders only display-safe, non-authoritative content.
 * No authoritative game state is owned by any UI component (TDD §2.1).
 * Game state lives in the domain layer (@chess-rpg/game-core).
 *
 * Note: We import from the web entry point which avoids Node.js ESM
 * .js extension imports that break webpack. Full game-core access is
 * available via the Node.js / Vite path. See docs/OPEN_QUESTIONS.md.
 */

import { GAME_CORE_VERSION, STATE_OWNERSHIP_RULE } from "@chess-rpg/game-core/web";

export default function HomePage() {
  return (
    <main>
      <h1>Chess RPG — Web Prototype</h1>
      <p>Pre-alpha. Domain logic lives in the game-core package.</p>
      <p>
        State ownership rule: <em>{STATE_OWNERSHIP_RULE}</em>
      </p>
      <p aria-hidden="true" style={{ display: "none" }} data-testid="version">
        game-core v{GAME_CORE_VERSION}
      </p>
    </main>
  );
}
