import { dirname, resolve } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config) => {
    // Map workspace packages to their TypeScript source for webpack bundling.
    // We use the 'web' entry point for game-core to avoid ESM .js extension
    // imports that break webpack's module resolution.
    config.resolve.alias = {
      ...config.resolve.alias,
      "@chess-rpg/game-core/web": resolve(__dirname, "../../packages/game-core/src/web-entry.ts"),
      "@chess-rpg/game-core": resolve(__dirname, "../../packages/game-core/src/web-entry.ts"),
      "@chess-rpg/shared-types": resolve(__dirname, "../../packages/shared-types/src/index.ts"),
    };
    return config;
  },
};

export default nextConfig;
