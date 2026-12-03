# Chess RPG — Open Questions & Tuning Log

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
