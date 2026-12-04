import { dirname, resolve } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config) => {
    // Map workspace packages to their TypeScript source for webpack bundling.
    // We do this instead of transpilePackages because ESM .js extension imports
    // in the source files are not resolvable by webpack without this alias.
    config.resolve.alias = {
      ...config.resolve.alias,
      "@chess-rpg/shared-types": resolve(__dirname, "../../packages/shared-types/src/index.ts"),
      "@chess-rpg/game-core": resolve(__dirname, "../../packages/game-core/src/index.ts"),
    };
    // Allow .js imports to resolve to .ts files (for ESM-style imports in TS source)
    config.resolve.extensionAlias = {
      ".js": [".ts", ".tsx", ".js", ".jsx"],
    };
    return config;
  },
};

export default nextConfig;
