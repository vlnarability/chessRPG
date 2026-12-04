/** @type {import('next').NextConfig} */
const nextConfig = {
  // Transpile monorepo workspace packages
  transpilePackages: ["@chess-rpg/game-core", "@chess-rpg/shared-types"],
};

export default nextConfig;
