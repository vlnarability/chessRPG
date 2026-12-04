# Chess RPG — Progress Log

| Prompt # | Branch | Merge SHA | Deliverables / Summary | Tests Passed | Known Issues / Open Questions Added |
|---|---|---|---|---|---|
| 01 | main | 741d21b | Repository created & bootstrapped | n/a (bootstrap) | none |
| 02 | chore/m0-docs-import | 9ab5516 | Design documents imported into docs/; PROGRESS.md, OPEN_QUESTIONS.md, ASSETS_TODO.md, BLOCKED.md created | n/a (docs) | License undecided |
| 03 | chore/m0-foundation | c63720f | Monorepo (pnpm workspaces, strict TS, Vitest, ESLint); shared-types (IDs, coordinate model, commands, events, state-ownership, schema versioning, structured logger); game-core skeleton (TDD §3.3 subfolders, no UI imports); content schemas + loader (Zod); tools (content-validator, campaign-simulator, balance-sim, migration); deterministic fixtures + regression replay runner; Next.js shell (builds, imports game-core); Godot 4 stub + GUT smoke test; GitHub Actions CI; staged secret-scan pre-commit hook; docs/CONTENT_SCHEMA.md, docs/TEST_PLAN.md | 67/67 (13 files) | OPEN_QUESTIONS #9-#12 |
