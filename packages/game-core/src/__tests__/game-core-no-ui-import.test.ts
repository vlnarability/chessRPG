/**
 * Regression guard: game-core must not import from any UI/presentation
 * packages (react, next, etc.).  This test cannot directly enforce the
 * constraint at runtime (since those packages aren't installed here),
 * but it documents the invariant and will be supplemented by the ESLint
 * "no-restricted-imports" rule that is wired in Prompt 05+.
 *
 * The actual package import test is: `import "@chess-rpg/game-core"`
 * must succeed without pulling in React or Next.
 */
import { describe, it, expect } from "vitest";
import { GAME_CORE_VERSION } from "../index.js";

describe("game-core package contract", () => {
  it("exports a version constant", () => {
    expect(typeof GAME_CORE_VERSION).toBe("string");
    expect(GAME_CORE_VERSION.length).toBeGreaterThan(0);
  });

  it("re-exports shared-types contracts", async () => {
    // Dynamically import to give a clear error message if the re-export chain
    // is broken.
    const mod = await import("../index.js");
    expect(typeof mod.ok).toBe("function");
    expect(typeof mod.err).toBe("function");
    expect(typeof mod.coordInBounds).toBe("function");
    expect(typeof mod.InMemoryLogger).toBe("function");
  });
});
