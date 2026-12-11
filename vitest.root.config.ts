import { defineConfig } from "vitest/config";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  test: {
    // Run tests from packages, tools, and the root tests/ directory
    include: [
      "packages/*/src/**/*.test.ts",
      "packages/*/src/**/__tests__/**/*.test.ts",
      "tools/*/src/**/*.test.ts",
      "tools/*/src/**/__tests__/**/*.test.ts",
      "tests/**/*.test.ts",
    ],
    exclude: [
      "**/node_modules/**",
      "**/dist/**",
      "**/apps/**",
    ],
    environment: "node",
    // Print seed on failure for reproducibility (TDD §16)
    reporters: ["verbose"],
    // Allow importing TypeScript source directly (no build step needed for tests)
    globals: false,
  },
  resolve: {
    alias: {
      "@chess-rpg/shared-types": resolve(__dirname, "packages/shared-types/src/index.ts"),
      "@chess-rpg/game-core": resolve(__dirname, "packages/game-core/src/index.ts"),
      "@chess-rpg/content": resolve(__dirname, "packages/content/src/index.ts"),
    },
  },
});
