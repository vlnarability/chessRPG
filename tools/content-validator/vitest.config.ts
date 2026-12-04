import { defineConfig } from "vitest/config";
import { resolve } from "path";

export default defineConfig({
  resolve: {
    alias: {
      "@chess-rpg/shared-types": resolve(__dirname, "../../packages/shared-types/src/index.ts"),
      "@chess-rpg/content": resolve(__dirname, "../../packages/content/src/index.ts"),
      "@chess-rpg/game-core": resolve(__dirname, "../../packages/game-core/src/index.ts"),
    },
  },
  test: {
    globals: false,
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
