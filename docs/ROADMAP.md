# Chess RPG --- Implementation Roadmap

**Version:** 1.0\
**Planning basis:** Consolidated GDD/TDD and resolved design decisions\
**Approach:** AI feasibility first, then authoritative domain
foundation, playable web demo, Godot parity port, Early Access, full
release.

## 1. Delivery strategy

The project should not begin with broad content production or UI polish.
The highest-risk unknown is whether an existing chess engine can support
the game's nonstandard action space and rules. Resolve that first.

The web prototype is a playable demo and design-validation environment.
Godot is the production runtime. Shared JSON content and
configuration-driven rules should minimize divergence. The player-facing
editor is deferred until after Early Access; CLI validation begins
early.

## 2. Milestones

### M0 --- Project foundation and contracts

**Goal:** Establish a maintainable repository and stable domain
interfaces.

Work: - Create monorepo and GitHub workflow. - Pin dependencies and
define build/test commands. - Define domain IDs, coordinate model, state
ownership, command/result conventions. - Define JSON schema versioning
and localization key conventions. - Create initial CI with unit test and
static checks. - Define debug/diagnostic conventions. - Create permanent
regression scenario format. - Create `/docs` structure and decision log.

Exit criteria: - Web and Godot projects build independently. - Domain
tests run without UI. - Shared type/schema validation works. - CI blocks
merge on failing tests. - No UI-owned authoritative state.

### M1 --- AI feasibility proof of concept (mandatory first technical spike)

**Goal:** Select an AI architecture before substantial campaign
development.

Work: 1. Implement minimal board/state representation sufficient for
benchmark positions. 2. Define legal action interface, including
nonstandard action descriptors. 3. Build benchmark suite: standard
chess, modified Pawn, variable board, nonstandard movement, multiple
attacks, ability actions, triggers, terrain, King safety, objectives,
retreat, boss action budgets/phases. 4. Evaluate candidate engines for
legal action support, state representation, extensibility, search
integration, licensing, platform support, and performance. 5. Prototype
candidate adapters. 6. Benchmark on average PC and Steam Deck class
hardware. 7. Decide existing-engine adaptation versus custom
minimax/alpha-beta engine. 8. Document decision and limitations.

Exit criteria: - Written benchmark report. - Demonstrated legal action
proposal and authoritative validation for representative nonstandard
cases. - Deterministic seeded behavior. - Explicit engine decision; no
untested assumption that Stockfish is suitable for campaign AI.

### M2 --- Board and chess domain core

**Goal:** Deliver a deterministic, testable chess foundation.

Work: - Board representation supporting configurable dimensions. - Piece
occupancy and side-to-move state. - Standard movement, castling, en
passant, promotion. - Check, checkmate, stalemate, draw conditions. -
Move history and repetition. - King safety invariant. - Standard 8×8
regression suite. - FEN/notation interoperability where useful. -
Classic Chess baseline ruleset.

Exit criteria: - Standard chess scenarios pass. - Variable board
definitions load. - King safety cannot be bypassed. - No UI dependency
in domain tests.

### M3 --- Battle rules, action economy, and event system

**Goal:** Implement the game's authoritative tactical rules.

Work: - Typed rule/effect model and priority resolution. - Explicit
ordinary-legality override scopes. - Status model and
duration/stacking/cancel semantics. - Standard chess action budget. -
Ability-defined extra moves/actions. - Per-unit and total extra-action
caps as configuration. - Boss action budgets using the same system. -
Structured domain event bus. - Trigger dispatcher with sequential
revalidation. - Trigger ordering, charges, depth and activation
safeguards. - Deterministic event/trigger processing.

Exit criteria: - Rules precedence regression suite passes. - Trigger
invalidation skips without charge consumption. - Chain limits stop loops
and log diagnostics. - Extra action chains are bounded. - Boss actions
use same engine path.

### M4 --- Objectives, battle result resolver, and retreat

**Goal:** Make battle outcomes authoritative and mode-neutral.

Work: - Objective schema/evaluator. - Mandatory/optional objective
state. - Victory/defeat/draw precedence. - Standard result
classifications and metadata. - Full retreat and partial retreat. -
Retreat zones and boss evacuation rules. - Result event log and
replay-friendly records. - Mode-neutral reward eligibility.

Exit criteria: - Simultaneous checkmate/defeat/objective cases pass. -
Stalemate always resolves as draw. - Full retreat is not mission
completion. - Partial retreat is defeat for mission completion. -
Retreat retries remain available. - Full retreat consequence fixture
matches GDD.

### M5 --- Roster, progression, abilities, and equipment

**Goal:** Implement persistent character systems.

Work: - Character definitions and runtime instances. - Roster, active
army, deployment limits. - XP award model and level 1--20 progression. -
Level 10 specialization and Level 20 mastery. - Respec and Training
Grounds reset behavior. - Traits and rerolls. - Ability
slots/loadouts. - Ability effect library and UI metadata. - Equipment,
damage, repair, upgrade, loss/recovery. - Character history,
relationships, memorial/death state. - Unique character flags/fallback
metadata.

Exit criteria: - Progression tests cover levels, caps, respec, modes. -
Ability data loads without custom scripts. - Equipment consequence tests
pass. - Roster/deployment constraints validated.

### M6 --- AI integration and simulation

**Goal:** Deliver campaign-capable enemy decision-making.

Work: - Integrate chosen engine/custom search. - AI consumes
authoritative legal action enumeration. - Faction profiles and boss
parameters. - Difficulty ladder and configurable search/time. -
Objective evaluation and ability planning. - Seeded deterministic
variation. - AI worker/process integration. - AI-vs-AI simulations and
replay diagnostics.

Exit criteria: - AI never commits an invalid action. - Same
state/seed/profile is reproducible. - Difficulty profiles show
measurable differentiation. - Performance budgets established. -
Boss/action economy regression suite passes.

### M7 --- Persistence, RNG, and mode consequences

**Goal:** Make campaign state safe and reproducible.

Work: - Complete serialized campaign/battle state. - Versioned schema
and migrations. - Regular/Semi save slots and five retained backups. -
Permadeath active save and transaction journal. - Immediate commits for
irreversible events. - Crash recovery and checkpoint protocol. - Steam
Cloud conflict UX design. - Campaign/battle RNG stream separation and
versioning. - Diagnostic replay bundle.

Exit criteria: - Save/load round-trip tests pass. - Migration tests
cover supported versions. - Incompatible saves preserved untouched. -
Permadeath crash injection tests never reverse committed events. -
External copy policy documented. - RNG reproduces recorded scenarios.

### M8 --- Campaign framework and content validator

**Goal:** Build the campaign's data and progression foundation.

Work: - Region/node/map data model. - Unlock/path/fog/scouting state. -
Encounter schema and pools. - Quest/story/dialogue flags and fallback
speakers. - Unique character fallback/missability declarations. -
Content validator and dependency graph. - Campaign simulation and
softlock detection. - Custom campaign schema, versioning, fail-closed
loading. - CLI tools for validation and batch operations.

Exit criteria: - Sample multi-region campaign validates. - Missing
references and invalid dependencies produce actionable reports. -
Mandatory paths survive supported character deaths/choices. - Declared
optional missables are accepted. - Invalid custom package cannot
partially load.

### M9 --- Campaign Day Processor, economy, politics, kingdom

**Goal:** Implement deterministic campaign simulation.

Work: - Campaign day action contract. - Twelve-step processor in GDD/TDD
order. - Construction queues and completion semantics. - Regional
income, tax, upkeep, services, prosperity. - Political outcomes,
Alignment, Reputation, Prestige. - Instability state machines. - Loans
and repayment. - Rebellion/overthrow state machine. - Buildings, Keep,
plots, upgrades, services. - Encounter timers/spawns and random
events. - Journal/day event aggregation.

Exit criteria: - Exact processing-order tests pass. - Building benefit
starts day after completion. - Spawn-before-random-event behavior
verified. - Five-/ten-day deficit thresholds verified. - Positive budget
resets deficit streak but does not erase existing unrest. - Rebellion
requires leader defeat and correction of underlying conditions. -
Regular vs Semi/Permadeath overthrow outcomes verified.

### M10 --- Web prototype vertical slice (Regions 1--2)

**Goal:** Deliver a genuinely playable browser demo using shared
schemas.

Scope: - Core chess/battle mechanics. - AI. - Progression through Level
10. - Traits, specializations, abilities/triggers. - Equipment subset. -
Objectives and battle results. - Roster/recruitment. - Region/node
map. - Basic economy/kingdom. - Story opening and Region 1--2 content. -
Save/load. - Debug/sandbox. - Automated tests and feature flags. -
Accessibility baseline.

Exit criteria: - Full playable loop from opening through Region 1--2
stopping point. - Stable/experimental/debug/disabled flags work. -
Content uses shared JSON schema. - No core gameplay High/Critical
defects. - Campaign validator and simulation pass.

### M11 --- Godot domain parity port

**Goal:** Port the domain and content to production runtime.

Work: - Port board/chess/rule/action systems. - Port
abilities/triggers/objectives/results. - Port
progression/roster/equipment. - Port campaign/economy/politics. - Port
persistence/migrations/RNG. - Port AI adapter/search. - Reuse JSON
definitions. - Build deterministic cross-runtime fixtures. - Verify
web/Godot save compatibility where declared.

Exit criteria: - Shared fixtures produce equivalent authoritative
results. - Save migration works for compatible web saves. - No
unintentional rule drift. - Domain tests run headlessly in Godot/CLI.

### M12 --- Godot presentation and Early Access preparation

**Goal:** Turn the verified domain into a polished production game.

Work: - Battle board, campaign map, roster, kingdom, dialogue, journal,
settings, results UI. - Art direction, portraits, regional identity,
boss presentation. - Animation and audio with reduced-motion/disable
options. - Keyboard navigation and Assist Mode. - Steam Deck readability
and performance. - Local logs and diagnostic export. - Steam integration
where required. - Public roadmap and known-issues list. -
QA/regression/performance/content validation.

Early Access gate: - Regions 1--2 complete and playable. - All three
campaign modes functional. - Core chess/RPG systems complete. -
Economy/kingdom management functional. - Save/load/recovery verified. -
AI difficulty functional. - Accessibility options implemented. -
Automated tests pass. - Zero Critical and zero core-gameplay High
bugs. - No mandatory softlocks. - Opening story arc has meaningful
stopping point. - Campaign continuity/migration plan documented.

### M13 --- Full campaign production (Regions 3--10)

**Goal:** Complete the ten-region campaign.

Work: - Region themes/factions/enemy templates. - Required and optional
minibosses. - Major bosses and unique mechanics. -
Recruitment/building/reward pools. - Political outcomes and story
dependencies. - Quests, dialogue, secrets, hidden routes. - Content
validation and campaign simulation per region. - Balance pass across
modes/difficulties.

Exit criteria: - Ten regions, full story/endings, all mandatory
dependencies valid. - No mandatory softlocks. - Full campaign simulation
and regression suite pass. - Unique rewards and postgame content behave
as specified.

### M14 --- Postgame, polish, and full release

**Goal:** Complete postgame and production readiness.

Work: - Region revisit and rematches. - Missed quests/recruits/content
access. - Continued kingdom management. - Repeatable content. - Final
art/audio/UI polish. - Performance and compatibility. - Localization
preparation and language selector. - Achievements/platform
integrations. - Release documentation and patch-note process.

Exit criteria: - Full release blockers in GDD are met. - Steam Deck
compatibility verified. - Offline functionality verified. - Save
migration and backup policies verified. - Content validator clean. -
Known issues disclosed; no release-blocking defects.

### M15 --- Post-launch editor and modding expansion

**Goal:** Deliver player-facing content creation after initial Early
Access.

Work: - Visual editor built on existing schemas/validator. - Campaign
package import/export with assets/metadata. - In-game custom campaign
browser/selection. - Local `/customCampaign` support. - Optional
Workshop integration later. - Multiplayer remains future/stretch.

## 3. Recommended development order

The strict early critical path is:

1.  M0 Foundation/contracts.
2.  M1 AI feasibility spike.
3.  M2 Board/chess core.
4.  M3 Battle rules/action economy/triggers.
5.  M4 Objectives/results/retreat.
6.  M5 Roster/progression/abilities/equipment.
7.  M6 AI integration.
8.  M7 Persistence/RNG/mode consequences.
9.  M8 Content schemas/validator/campaign graph.
10. M9 Campaign Day Processor/economy/politics.
11. M10 Web vertical slice.
12. M11 Godot parity port.
13. M12 Early Access preparation.
14. M13 Regions 3--10.
15. M14 Postgame/full release.
16. M15 Editor/modding expansion.

Some work can run in parallel after contracts stabilize: story/region
writing, art pipeline, accessibility wireframes, test scenario
authoring, and CLI validator development. Do not build broad campaign
content, visual editor, or extensive ability catalog before core rule
semantics and AI feasibility are proven.

## 4. Workstream classification

  ------------------------------------------------------------------------------
  Workstream                     Primary classification  Timing
  ------------------------------ ----------------------- -----------------------
  Domain/chess/battle core       Core/web                M0--M4

  Roster/progression/abilities   Core/web                M5

  Basic AI                       Core/web                M1, M6

  Campaign Regions 1--2          Core/web                M8--M10

  Basic economy/kingdom          Core/web                M9--M10

  Save/load and deterministic    Core/web                M0--M10
  tests                                                  

  Godot runtime/presentation     Steam-required          M11--M12

  Steam Deck support             Steam-required          M12

  Full ten-region content        Steam-required for full M13
                                 release                 

  Full story/endings/postgame    Steam-required for full M13--M14
                                 release                 

  Steam Cloud/achievements       Secondary               M12--M14

  CLI validation                 Core/web tooling        M0, expanded M8

  Player-facing editor           Secondary               M15

  Local custom campaigns         Secondary               M8/M15

  Steam Workshop                 Stretch                 Post-launch

  Multiplayer                    Stretch                 Future

  Puzzle & Training mode         Secondary/Stretch       After core release
                                                         decision

  macOS                          Secondary               As practical

  Voice acting                   Stretch/optional        Post-core content
  ------------------------------------------------------------------------------

Each feature receives exactly one primary classification in the backlog.
Additional tags identify dependencies and target milestone.

## 5. Feature Definition of Done

A feature is complete only when: 1. Requirements and acceptance criteria
are documented. 2. Domain implementation is complete. 3.
Unit/integration/regression tests are added. 4. Tests pass in CI. 5.
Content validation passes. 6. UI feedback and accessibility behavior
exist where applicable. 7. Error/failure behavior is defined. 8.
Save/load behavior is tested. 9. Debug/diagnostic support exists. 10.
Documentation is updated. 11. Regression scenario is added for any fixed
bug.

## 6. Risk gates

  ---------------------------------------------------------------------------
  Gate                    Risk addressed              Required
                                                      decision/evidence
  ----------------------- --------------------------- -----------------------
  AI gate                 Search engine incompatible  Benchmark report and
                          with custom rules           engine decision

  Rules gate              Ability/terrain/status      Formal rule precedence
                          conflicts                   tests

  Trigger gate            Infinite or stale chains    Revalidation and cap
                                                      tests

  Retreat/result gate     Mode consequences           Result matrix and
                          inconsistent                regression fixtures

  Save gate               Permadeath                  Crash injection and
                          rollback/corruption         transaction tests

  Campaign gate           Day ordering and economy    Processor-order tests
                          drift                       

  Content gate            Character/quest softlocks   Dependency graph and
                                                      simulations

  Parity gate             Web/Godot divergence        Cross-runtime fixtures

  Early Access gate       Incomplete first            EA checklist
                          installment                 

  Full release gate       Missing                     Full release criteria
                          campaign/postgame/quality   
  ---------------------------------------------------------------------------

## 7. Initial backlog (first actionable tasks)

### Foundation

-   [ ] Create repository and monorepo skeleton.
-   [ ] Add CI workflow and test runner.
-   [ ] Define shared IDs, coordinate conventions, command/result
    interfaces.
-   [ ] Define JSON schema versioning.
-   [ ] Add deterministic test fixture format.
-   [ ] Create decision log and issue labels.

### AI spike

-   [ ] Specify benchmark positions and expected legal action sets.
-   [ ] Implement minimal board/state adapter.
-   [ ] Evaluate candidate chess engines and licenses.
-   [ ] Test nonstandard Pawn and variable board.
-   [ ] Test ability-generated actions and triggers.
-   [ ] Test terrain, King safety, objectives, retreat, boss actions.
-   [ ] Benchmark on target hardware.
-   [ ] Write engine decision record.

### Battle core

-   [ ] Implement board and standard chess legality.
-   [ ] Add King safety invariant tests.
-   [ ] Implement typed rule/effect representation.
-   [ ] Implement action economy and configurable caps.
-   [ ] Implement event bus and trigger dispatcher.
-   [ ] Implement objective evaluator and result resolver.
-   [ ] Implement full/partial retreat and mode-neutral result data.

### Quality baseline

-   [ ] Add fixed-seed regression scenarios.
-   [ ] Add randomized simulation harness.
-   [ ] Add diagnostic replay bundle.
-   [ ] Add CI rule: no merge with failing tests.
