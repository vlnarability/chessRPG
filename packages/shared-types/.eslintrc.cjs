/** @type {import('eslint').Linter.Config} */
module.exports = {
  extends: ["../../.eslintrc.cjs"],
  parserOptions: {
    project: "./tsconfig.json",
    tsconfigRootDir: __dirname,
  },
  rules: {
    // shared-types must not import game logic or UI packages
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          { group: ["react", "react-dom", "next"], message: "shared-types must not import UI packages." },
          { group: ["@chess-rpg/game-core"], message: "shared-types must not depend on game-core." },
        ],
      },
    ],
  },
};
