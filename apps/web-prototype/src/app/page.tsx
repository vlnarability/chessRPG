/**
 * Root page – UI shell only.
 *
 * This component deliberately renders nothing authoritative (TDD §2.1).
 * It imports GAME_CORE_VERSION purely to verify that the game-core
 * package is reachable from the web prototype at build time.
 *
 * No game state, no chess logic, no authoritative data lives here.
 */

import { GAME_CORE_VERSION } from "@chess-rpg/game-core";

export default function HomePage(): React.JSX.Element {
  return (
    <main>
      <h1>Chess RPG – Web Prototype</h1>
      <p>Pre-alpha. No game content yet.</p>
      {/* Version shown only in development; remove before shipping UI */}
      <p aria-hidden="true" data-testid="game-core-version">
        game-core v{GAME_CORE_VERSION}
      </p>
    </main>
  );
}
