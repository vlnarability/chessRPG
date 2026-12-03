# Chess RPG Design Questionnaire Audit

**Audit baseline:** GDD v1.0 and TDD v1.0, compared against the original questionnaire answers and the directly supplied Questions 161–248.

**Updated documents:** GDD v1.1 and TDD v1.1.

## 1. Source coverage

All 380 numbered design questions are represented in the audit source set:

| Questions | Source | Status |
|---|---|---|
| 1–160 | `Pasted text(20261124-181531).txt` | Inspected |
| 161–248 | User's full pasted answers in the conversation | Inspected |
| 249–292 | `Pasted text(20261201-192557).txt` | Inspected |
| 293–336 | `Pasted text(20261201-213851).txt` | Inspected |
| 337–380 | `Pasted text(20261201-220545).txt` | Inspected |

The original source numbering is continuous: 1–160, 161–248, 249–292, 293–336, and 337–380. Questions 161–248 were not recovered as a separate file because the user supplied those answers directly in the conversation; that message was treated as the source.

## 2. Coverage map

| Question range | Main subject matter | Primary GDD location | Primary TDD location |
|---|---|---|---|
| 1–20 | Game identity, tone, campaign premise, chess rules, board size, win conditions, retreat | §§1–7, §21.11 | §§6–7, §21.11 |
| 21–45 | Roster, piece identity, character individuality, progression, traits, relationships, history | §§5, 8, 21.2, 21.11 | §§5, 13, 21.11 |
| 46–60 | Ability types, charges, deviations from chess, traits, map abilities | §§8–9, 21.11 | §§7–8, 21.11 |
| 61–70 | XP, capture/survival/loss rewards, injury, repeat battles | §§7–8, 21.11 | §§5, 21.6, 21.11 |
| 71–100 | Campaign map, regions, nodes, objectives, enemy composition, AI/difficulty | §§5–7, 11, 14, 21.1–21.3 | §§9–12, 21.2, 21.8 |
| 101–120 | Gold, recruitment, regional pools, buildings, services, campaign economy | §§13, 21.2, 21.5–21.6 | §§11–12, 21.3–21.4, 21.7 |
| 121–160 | Campaign scope, modes, loss consequences, monetization, Steam/platform direction | §§3–5, 17, 21.10 | §§14–20, 21.10 |
| 161–187 | Capital/Keep, plots, building categories, upgrade branches, stacking, construction | §§13.7, 21.5 | §§11, 21.3 |
| 188–214 | World map, random nodes, encounters, timers, diplomacy, ambushes | §§6.1–6.4, 21.1, 21.7–21.8 | §§5, 11, 21.2, 21.5 |
| 215–228 | Encounter lifecycle, rare permanent changes, journal, notifications | §§6.3–6.4, 21.7–21.8 | §§5, 11, 13, 21.5 |
| 229–248 | Regions, factions, bosses, buildings, recruitment, equipment, rewards, economy balance | §§10–13, 21.5–21.6, 21.10 | §§5, 12–13, 21.3–21.7 |
| 249–265 | Visual direction, battle UI, map, roster, progression, recruitment | §15, §21.9 | §§2, 4, 21.9 |
| 266–275 | Economy UI, policy projections, capital/region UI, journal, events | §§13, 15, 21.8–21.9 | §§5, 11–13, 21.9 |
| 276–292 | Modes/difficulty, tutorials, settings, accessibility, saves, results, stats, postgame | §§4, 15–17, 21.9–21.10 | §§14–18, 21.9–21.10 |
| 293–320 | Engine/platform, modular architecture, custom chess engine, rules, abilities, AI, campaign architecture | §§3, 7, 9, 14, 17–20 | §§1–13, 21.1–21.8 |
| 321–336 | Saves, performance, testing, debug tools, milestones, scope, docs, GitHub workflow | §§16–18 | §§5, 14–20, 21.10 |
| 337–380 | QA gates, accessibility, web prototype, Steam release, modding, maintenance, DoD | §§15–18 | §§13–20, 21.9–21.10 |

## 3. Corrections made in v1.1

The original GDD/TDD captured most high-level decisions but compressed or omitted a number of operational details. The following have now been restored or clarified.

### GDD corrections

- Added main-story versus optional-node generation distinction, optional encounter avoidance/revisit behavior, and expansion-map foreshadowing.
- Restored Gold as the sole campaign currency and documented its spending categories.
- Added regional/faction recruitment pools, Inn upgrade influence, paid/day refresh, unique mission-gated recruits, and temporary mercenary duration.
- Added King progression unlocks for piece identities and relic/equipment capacity.
- Restored explicit no-HP/no-damage-stat design, standard King movement, and campaign King/enemy King distinction.
- Added custom difficulty controls and clarified that difficulty affects both AI and enemy composition/board conditions.
- Added early small boards (e.g. 5×5), bespoke boss-board inspirations, objective examples, and stalemate's partial rewards/no-node-completion rule.
- Restored the repeat-battle XP diminishing-return sequence.
- Added building unlock sources, shallow dependencies, exact plot rules, Keep plot-capacity requirement, sequential compounding modifiers, construction rounding/minimum duration/warning, upkeep modifiers, and regional builder-access restrictions.
- Replaced ambiguous encounter expiry wording with an explicit countdown and one-full-day empty period.
- Added encounter intrinsic rarity versus probability modifiers, one-action consumption, refusal/failure consequences, rare permanent world changes, and random-node-to-permanent-node conversion.
- Added event influences, factual journal requirements, ending statistics, milestone map focus, and detailed UI/Assist Mode behavior.
- Added the 50% optional-content completion balance assumption and deferred exact regional content volumes except the major-boss requirement.
- Corrected the building catalogue target to 15–25 distinct ordinary building types overall, excluding Keep. The prior wording incorrectly implied 15–25 types per region.

### TDD corrections

- Explicitly separated the custom authoritative chess rules engine from the AI engine reuse decision. The preferred low-effort AI path remains adapting an existing engine if the feasibility spike proves it viable.
- Added data requirements for buildings, plots, Keep branches, service costs, construction, and builder access.
- Added compounding construction modifier semantics, integer rounding, minimum one-day duration, and queue/refund/acceleration requirements.
- Added regional political eligibility state for builders, basic recruits, and unique faction recruits.
- Added a formal encounter-node lifecycle state machine, timer semantics, encounter definition fields, and permanent-node conversion.
- Added centralized reward calculation requirements and optional-content simulation targets.
- Added recruitment pool and temporary mercenary state requirements.
- Added custom difficulty parameters and faction/boss AI evaluation profiles.
- Added UI/journal/statistics/input/accessibility contracts and the requirement to serialize complete campaign state rather than reconstruct it from event history.
- Added release, migration, debug, web-to-Godot parity, and test requirements that were previously summarized too generally.

## 4. Decisions that were already represented and retained

The v1.0 documents already preserved the major architecture and gameplay decisions: ten-region campaign; Regular/Semi-Permadeath/Permadeath; chess legality and King safety; ability/trigger framework; XP/progression; political outcomes; Prestige/Alignment/Reputation; kingdom economy; save integrity; Next.js prototype and Godot production; Steam release; offline single-player; data-driven content; CLI/CI testing; accessibility; and postgame. These were not redesigned during the audit.

## 5. Source conflicts, superseded answers, and unresolved points

The audit did not silently resolve conflicting or underspecified answers.

1. **Semi-Permadeath injury duration:** Question 68 in the earliest questionnaire says 1–3 matches based on a random injury severity. Later consolidated decisions specify a grave injury lasting ten matches by default, reducible through healing. GDD v1.1 retains the later ten-match rule. The earlier answer is treated as superseded.
2. **Campaign length:** Early brainstorming entertained 30+ hours. The later explicit target is 10–20 hours for the main campaign. GDD retains 10–20 hours.
3. **Promotion reversion:** The earliest answer asks for the ability to revert a promoted piece to Pawn. Later promotion decisions specify a Level 1 promoted unit retaining traits/history and replacing abilities, but the final cost/availability of reverting is not clearly specified in the consolidated decisions. GDD/TDD identify reversion as unresolved rather than inventing a rule.
4. **Character rarity versus recruit rarity:** Early character design says characters do not have rarity tiers, while the recruitment answer describes recruit rarity as randomized and region-influenced. These may refer to different concepts (intrinsic character rarity versus recruit-pool quality), but the distinction is not explicitly settled. Do not implement a universal character rarity tier without clarification.
5. **Randomized map generation:** The initial preference is for randomized optional node layouts around a handcrafted main story. Later decisions establish fixed world geography and fixed regional connections. The documents therefore constrain randomization to optional regional node layout, subject to authored story routes and connectivity validation. The exact generation algorithm remains open.
6. **Custom difficulty UI:** The requirement for a customizable difficulty profile is confirmed, but its exact interface, parameter ranges, and interactions with the Elo ladder remain tuning/design work.
7. **Encounter probabilities and balance coefficients:** The existence of rarity, modifiers, scaling, and diminishing returns is confirmed. Exact probabilities, reward coefficients, and curves remain configurable tuning values.
8. **Construction rounding:** The decision says nearest whole day and a one-day minimum. The exact handling of a half-day tie should be chosen consistently in implementation and covered by tests; it was not specified by the questionnaire.

## 6. Audit conclusion

Questions 1–380 have now been reviewed against the available source material and mapped to the GDD/TDD. The v1.1 documents restore the specific omissions found during that comparison. This is a source-coverage audit, not a claim that every numerical tuning value or implementation algorithm has been finalized. Unresolved decisions are listed above and must remain visibly unresolved until decided.
