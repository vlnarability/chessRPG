const u = new URL("./packages/shared-types/src/index.ts", import.meta.url);
console.log("pathname:", u.pathname);
console.log("href:", u.href);
