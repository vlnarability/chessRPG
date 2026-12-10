# Chess RPG  Open Questions & Tuning Log

> Log of unresolved design decisions, tuning parameters, and open questions added during development per Prompt 00 §G.

## Unresolved Design Points (Carried from Audit / Prompt 00)
1. **License undecided:** Project license has not yet been selected (added Prompt 02).
2. **Promotion reversion cost/availability:** Whether/how a promoted piece can revert to Pawn.
3. **Character rarity tier:** Whether a universal character rarity tier exists alongside recruit-pool quality.
4. **Randomized map generation algorithm:** Exact algorithm for optional regional node generation (constrained by fixed world geography and regional connections).
5. **Custom difficulty UI ranges:** Exact interface, parameter ranges, and Elo ladder interactions for custom difficulty profiles.
6. **Half-day construction rounding tie behavior:** Consistent rule for rounding half-day construction durations (resolved and tested in implementation).
7. **Encounter probabilities & balance coefficients:** Exact probabilities, reward coefficients, and scaling curves.
8. **Construction half-day rounding:** Tie-breaking behavior when construction duration lands on exact half-days.

## Prompt 03 Additions

9. **Godot headless binary:** Godot 4 headless binary not yet obtained for the current WSL/Windows environment. `test:godot` is a documented placeholder (see docs/BLOCKED.md BLOCKED-01). Enabled in Prompt 23.
10. **Extra-action chain caps (config):** Per-unit and total action chain caps are configuration values to be determined through balance testing (TDD §7.3). Logged here as tuning-TBD; defaults will be placed in a config file when implemented in Prompt 06.
11. **AI difficulty time/depth budgets:** Maximum search time (60 s noted in TDD §10.3), node counts, and candidate-selection numbers are tuning-TBD. Logged here; full parameters defined in Prompt 11.
12. **Next.js webpack ESM import resolution (Prompt 03):** Workspace TypeScript packages use `.js` extensions in ESM imports (Node.js convention). Next.js/webpack cannot resolve these without a custom webpack alias. The web prototype uses `@chess-rpg/game-core/web` (a bundler-friendly entry point without `.js` extension chain imports) as a workaround. A proper build pipeline (Vite or compiled outputs) will eliminate this workaround in Prompt 23+.

## Prompt 04 Additions

13. **Custom minimax Steam Deck performance:** Custom TypeScript engine achieves ~80-160k nodes/sec in Node.js; estimated 3-5x slower on Steam Deck (Zen 2, 2.4 GHz). Depth/time budgets in Prompt 11 must account for this.
14. **Evaluation weight tuning (Prompt 04/11/32):** Handcrafted evaluation terms (material, king safety, center control, piece activity, pawn structure, aggression, territory) need calibration via simulation. Initial weights in ADR-001 are starting points; Prompt 32 balance pass will finalize.
15. **Nonstandard action search branching:** Modified pawns, abilities, and triggers increase branching factor. Action-chain caps (Prompt 06 config) and move ordering must contain search explosion.
16. **Web Worker / Godot thread integration:** Custom engine must run off main thread. Interface defined in Prompt 04; implementation in Prompt 11 (web) and Prompt 24 (Godot).
17. **Determinism across runtimes:** Same seed + profile must yield identical decisions in TypeScript (web) and GDScript (Godot). Cross-runtime parity gate (Prompt 25) will verify.
18. **chess.js as rules baseline only:** chess.js adapter provides no search; used only for standard chess move-generation validation in benchmark suite.
