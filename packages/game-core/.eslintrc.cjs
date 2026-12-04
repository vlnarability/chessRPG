/** @type {import('eslint').Linter.Config} */
module.exports = {
  extends: ["../../.eslintrc.cjs"],
  parserOptions: {
    project: "./tsconfig.json",
    tsconfigRootDir: __dirname,
  },
  rules: {
    // game-core must not import UI packages (TDD §2.1)
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          {
            group: ["react", "react-dom", "next", "next/*"],
            message: "game-core is a domain package and must not import UI libraries.",
          },
        ],
      },
    ],
  },
};
