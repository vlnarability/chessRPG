# Chess RPG --- Technical Design Document

**Version:** 1.1\
**Status:** Consolidated technical baseline\
**Production engine:** Godot 4.x\
**Prototype:** Next.js / TypeScript\
**Architecture:** Modular, data-driven, domain-authoritative,
deterministic where practical

> This document consolidates the original TDD and all resolved
> technical/design decisions. It distinguishes confirmed architecture
> from implementation choices that require a proof of concept or
> testing.

## 1. Technical objectives

1.  Build a playable Next.js prototype rapidly.
2.  Keep domain/game logic independent of React and browser UI.
3.  Port core rules and content definitions to Godot without redesigning
    gameplay.
4.  Use data-driven definitions for abilities, encounters, progression,
    regions, buildings, quests, and campaign rules.
5.  Keep authoritative game state serializable and deterministic where
    practical.
6.  Establish automated tests from the beginning, including CLI/CI tests
    without opening the game.
7.  Support robust local persistence, schema migrations, backups, and
    Permadeath transactions.
8.  Avoid backend/multiplayer infrastructure in initial scope.
9.  Build an AI feasibility proof of concept before substantial campaign
    development.

## 2. Architecture

Use modular layers with strict ownership.

### 2.1 Presentation layer

Web: Next.js/React. Production: Godot scenes, UI, input, animation,
audio.

Responsibilities: - Rendering and layout. - Input handling. -
Menus/screens. - Animation and visual effects. - Accessibility
presentation. - UI-only transient state.

Presentation never owns chess legality, campaign rules, authoritative
battle state, or reward calculations.

### 2.2 Application layer

Coordinates use cases and lifecycle: - Mode initialization. -
Campaign/battle lifecycle. - Commands and validation orchestration. -
Turn progression. - Battle resolution. - Campaign progression. -
Recruitment/training/equipment. - Rewards and day advancement. - Save
orchestration.

### 2.3 Domain layer

Engine-independent authoritative logic: - Board and chess rules. -
Battle state/action economy. - Rule overrides and statuses. - Trigger
dispatcher. - Objectives and result classification. - Pieces, roster,
progression, traits, abilities, equipment. - Campaign state, map,
politics, economy, buildings, quests, encounters. - RNG stream
management. - Content dependency semantics.

### 2.4 Infrastructure layer

-   Persistence and file management.
-   AI adapter/search process.
-   JSON/content loading.
-   Asset loading.
-   Logging/diagnostics.
-   Configuration and feature flags.
-   Save migrations and backups.
-   Steam platform adapters (later).

## 3. Technology and repository structure

### 3.1 Web prototype

-   Next.js, TypeScript, React.
-   Initially evaluate chess.js for standard chess support, but do not
    assume it is the final rules engine.
-   Evaluate Stockfish or other existing engines during the mandatory AI
    spike.
-   AI computation off the UI thread (Web Worker).
-   IndexedDB for local campaign saves.
-   JSON content definitions.
-   TypeScript test framework and CLI validation/simulation commands.
-   Pin dependency versions and update deliberately.

### 3.2 Godot production

-   Godot 4.x.
-   GDScript is the likely default; native libraries only when justified
    by compatibility, licensing, performance, and maintainability.
-   Core battle logic independent of scene tree and presentation timing.
-   AI runs off the main thread/process when practical. AI proposes an
    action; authoritative main-thread/domain validation decides whether
    it is legal.
-   60 FPS target on average PC/Steam Deck; lightweight older systems.
    Detailed performance budgets are established by profiling.

### 3.3 Repository

``` text
chess-rpg/
├── apps/
│   ├── web-prototype/
│   └── godot-game/
├── packages/
│   ├── game-core/
│   │   ├── board/
│   │   ├── chess/
│   │   ├── battle/
│   │   ├── rules/
│   │   ├── triggers/
│   │   ├── objectives/
│   │   ├── roster/
│   │   ├── progression/
│   │   ├── abilities/
│   │   ├── equipment/
│   │   ├── campaign/
│   │   ├── economy/
│   │   ├── politics/
│   │   ├── rng/
│   │   ├── state/
│   │   └── tests/
│   ├── content/
│   │   ├── characters/
│   │   ├── pieces/
│   │   ├── abilities/
│   │   ├── traits/
│   │   ├── items/
│   │   ├── encounters/
│   │   ├── objectives/
│   │   ├── regions/
│   │   ├── factions/
│   │   ├── buildings/
│   │   ├── quests/
│   │   └── dialogue/
│   └── shared-types/
├── tools/
│   ├── content-validator/
│   ├── campaign-simulator/
│   ├── balance-sim/
│   └── migration/
├── docs/
│   ├── GDD.md
│   ├── TDD.md
│   ├── DECISIONS.md
│   ├── DEPENDENCIES.md
│   ├── ROADMAP.md
│   ├── TEST_PLAN.md
│   └── CONTENT_SCHEMA.md
└── tests/
```

Exact folders may change. Separation of presentation, domain logic,
infrastructure, and content is mandatory.

## 4. Core command/state model

The domain exposes validated commands and resulting state, not UI
callbacks.

Commands include: - StartGame / StartClassicChess / StartCampaign. -
StartBattle. - SelectPiece (presentation-only where appropriate). -
MakeMove. - UseAbility. - EndTurn. - RequestRetreat / EvacuateUnit. -
ResolveBattle. - RecruitPiece / DismissPiece. - TrainPiece /
RespecPiece. - EquipItem / RepairItem. - ClaimReward. - TravelToLocation
/ EnterNode. - Invest / StartConstruction / CancelConstruction. -
ChangePolicy. - TakeLoan / RepayLoan. - ResolvePoliticalOutcome.

Commands validate against current authoritative state. The UI renders
snapshots/events and submits intent. No UI component directly mutates
domain state.

## 5. Authoritative state model

### 5.1 Campaign state

Includes: - Campaign ID, mode, seed, game/content/schema version. -
Current region/location/day. - Unlocked regions/nodes/routes and
fog/scouting state. - Roster, active army, inventory/equipment. - Gold,
Prestige, Alignment, per-kingdom Reputation. - Region/political
arrangements, rulers, prosperity, instability, income, infrastructure. -
Kingdom policies, budget, financial state, debt/loans, buildings,
construction queue. - Quests, story flags, character
availability/death/recruitment flags. - Encounter-node timers and event
schedules. - Separate RNG stream states. - Journal and notification
records. - Save/transaction metadata.

### 5.2 Battle state

Includes: - Battle/encounter ID and immutable encounter
definition/version. - Board dimensions, tiles, terrain, hazards,
objective markers. - Pieces/occupancy and piece runtime state. - Side to
move, turn number, castling/en passant where applicable, move history. -
Unit action budgets and per-turn usage. - Active ability allowance and
charges. - Trigger charges, queue, chain depth/activation counters. -
Statuses, modifiers, rule effects, environmental state. - Objective
state, retreat zones/eligibility. - RNG stream state. - Result
classification and metadata. - Event log/replay data.

### 5.3 Piece instance

-   Unique instance ID and character definition ID.
-   Name, piece type, level, XP.
-   Trait choices and progression choices.
-   Learned abilities and equipped loadout.
-   Equipment and condition/damage.
-   Current status, injury, death/capture state.
-   Battle/character history, relationships, origin, recruitment source.
-   Unique-character story flags.

Static definitions remain separate from runtime instances.

## 6. Chess/board engine

The board model supports variable width/height and data-driven
definitions. Standard chess behavior is implemented/tested independently
of campaign modifiers.

Responsibilities: - Board state and occupancy. - Base movement
generation. - Castling and en passant. - Promotion. - Check, checkmate,
stalemate, draw conditions. - King safety. - Move history and
repetition. - Standard notation/FEN interoperability where applicable.

Do not assume an off-the-shelf library can support variable boards and
custom rules. The AI spike and chess-core evaluation determine reuse
boundaries.

## 7. Battle rules engine

### 7.1 Rule model

Represent rules as structured effects with: - Stable ID/source. - Scope
(unit, side, square, board, action, encounter). - Category: additive,
restrictive, override, negate, immunity. - Priority. - Condition. -
Effect/permission. - Duration/expiry. - Stacking and conflict policy. -
Explicit bypass targets (which restrictions or rules are overridden). -
Provenance for logs/debugging.

### 7.2 Rule resolution

Absolute invariants, especially King safety, cannot be overridden.
Ordinary chess legality can be overridden only by an explicit rule.

Resolution precedence: 1. Absolute invariants (King safety). 2. Explicit
immunity/negation. 3. Explicit ability overrides. 4. Status
restrictions. 5. Environment restrictions. 6. Ordinary chess legality.

The original movement pipeline remains a processing sequence, but it is
not itself the entire conflict-resolution model: 1. Generate base
movement. 2. Apply movement modifiers. 3. Apply ability rules. 4. Apply
restrictions/statuses. 5. Apply environment. 6. Validate destination. 7.
Enforce absolute invariants, including King safety. 8. Resolve/commit
action.

Where a special rule intentionally changes ordinary legality, its
override is explicit, scoped, prioritized, and testable. No ability
permits a King to move into check or remain in check when it must
resolve check.

### 7.3 Action economy

Default side turn is standard chess: one move by one eligible unit. A
unit ordinarily acts once per side turn.

Actions/permissions are distinct: - Normal chess move. - Unit action. -
Active ability activation. - Triggered ability activation. - Extra
action. - Extra move. - Boss-configured extra action budget.

Abilities specify exactly what they grant. Extra actions can chain.
Per-unit and total chain caps are configuration values determined
through balance testing. Bosses use the same action model with
configurable budgets.

One active ability per side/player turn globally. Rally grants extra
actions but consumes that allowance. Active abilities normally consume
the acting unit's action unless defined otherwise. Passive abilities do
not consume the active allowance.

### 7.4 Trigger dispatcher

Pipeline: 1. Receive structured event. 2. Collect potentially eligible
triggers. 3. Evaluate conditions against current state. 4. Order by
priority and deterministic tie-break. 5. Revalidate immediately before
activation. 6. Skip invalid triggers without consuming charge. 7.
Consume charge at activation according to definition. 8. Apply effect.
9. Emit resulting events and enqueue permitted chains. 10. Enforce depth
and activation caps. 11. Revalidate state and pending work. 12. Return
control when the chain is resolved.

Default is automatic resolution. Player choice is only used where
ability definition requests it. Immediate and queued effects have
explicit timing/expiry. Chain limits are both maximum depth and maximum
activations per action; values are Tuning TBD.

### 7.5 Battle result resolver

Central result enum: - Victory. - ObjectiveVictory. - Defeat. - Draw. -
FullRetreat. - PartialRetreat. - KingCaptured.

Mission-specific data is metadata, not arbitrary new result classes.

Precedence: 1. Checkmate victory. 2. Mandatory victory conditions. 3.
Mandatory defeat conditions. 4. Draw/stalemate. 5. Retreat. 6. Continue.

Checkmate overrides simultaneous defeat/objective events. Objective
completion concurrent with player King capture is defeat. Stalemate is
draw even with incomplete objectives. Objective victory may occur
without enemy checkmate.

Retreat is a separate escape path: - Full retreat when all eligible
survivors evacuate: no victory rewards/Prestige/survival XP; normal
non-victory XP consequences; day +1; no mission completion; survivors
and their equipment retained; earlier casualties/irreversible outcomes
persist; fallen/abandoned equipment is not recovered. Retry remains
possible subject to normal node rules. - Partial retreat: King evacuates
while others are abandoned; mission counts as defeat; mode-specific
abandonment consequences apply. - King captured: explicit defeat. -
Retreat allowed whenever configured rules permit; mission restrictions
may block or add consequences but cannot silently redefine result type.

## 8. Ability, status, and event systems

### 8.1 Ability definitions

Data schema should include: - ID/version/name/description. - Type
(active/passive/triggered/campaign). - Eligible piece types/classes. -
Unlock and equip conditions. - Target schema. - Trigger
event/conditions. - Effects (typed effect list). - Charges and reset
policy. - Action permissions/cost. - Priority/conflict rules. -
Duration/expiry. - Stack/cancel/negate/immunity behavior. - Explicit
rule bypasses. - UI/preview metadata. - AI metadata. - Localization
keys.

No arbitrary script execution for player custom campaigns. Custom
content uses supported effect types and mechanics.

### 8.2 Effect system

Typed effects include status application/removal, movement/attack
permissions, target marking, information reveal, objective modification,
trigger reaction, capture consequence modification, temporary modifiers,
reward modification, and other explicitly supported effects.

Statuses confirmed in the design: Stun, Disarmed, Silenced, Empowered.
Rooted, Shield, and Poison were rejected in current design. Statuses do
not create a general HP/damage/defense model.

### 8.3 Event bus

Structured domain events include PieceMoved, PieceCaptured,
CheckStarted, Checkmate, BattleStarted, BattleResultCommitted,
ObjectiveProgressed, PieceLevelledUp, PieceRecruited, PieceLost,
AbilityActivated, StatusChanged, CampaignDayStarted,
ConstructionCompleted, IncomeProcessed, EncounterSpawned,
RandomEventTriggered, LoanTaken, LoanRepaid, PoliticalOutcomeChanged,
and QuestCompleted.

Event processing must be deterministic, ordered, observable, and
bounded. Avoid circular event loops. Trigger chains use the dedicated
dispatcher and safeguards.

## 9. Objectives and encounters

Objective definitions are data-driven: - ID/version/type/parameters. -
Completion/failure conditions. - Mandatory/optional classification. -
Evaluation timing and precedence. - Rewards and result metadata. - UI
disclosure/scouting requirements. - AI relevance/priority.

Encounter definitions include board, pieces, placements, ruleset,
terrain, objectives, faction, AI profile, rewards, optional objectives,
retry/rematch behavior, node dependencies, and content version.

## 10. AI architecture and mandatory feasibility spike

### 10.1 Requirement

AI must propose actions that are valid under the same battle state/rules
as the player. The authoritative domain validates every proposed action.
AI runs off the UI/main thread where practical.

### 10.2 Feasibility spike (first technical milestone)

Test existing engines/adaptation against a staged suite: 1. Standard 8×8
chess. 2. Modified Pawn movement/attacks. 3. Variable board dimensions.
4. Nonstandard movement and multiple attacks. 5. Ability-generated
actions. 6. Trigger chains and reaction ordering. 7.
Terrain/blockers/hazards. 8. King-safety invariant and explicit
ordinary-legality overrides. 9. Objective-based victories and retreat.
10. Boss action budgets/phases. 11. Deterministic seeded variation. 12.
Performance on target PC/Steam Deck.

Evaluate licensing, platform support, extensibility, performance, and
whether the engine can search the actual legal action space rather than
only standard chess moves.

### 10.3 Decision gate

-   If an existing engine can be adapted without major modification and
    can model required state/actions, build an adapter and test parity.
-   Otherwise build a custom minimax/alpha-beta search engine with
    configurable evaluation functions and action generation.
-   Do not commit to Stockfish as the campaign engine until proven.
-   Classic Chess may use a separate standard chess engine if
    appropriate.
-   Difficulty uses search depth/time, candidate selection, evaluation
    complexity, planning, and controlled seeded variation. Do not inject
    scripted random blunders.
-   Same state + seed + difficulty profile must produce deterministic
    decisions.
-   Faction profiles and boss parameters are data/configuration.
-   AI objective priorities include checkmate, mission objectives, and
    protecting valuable units; exact weights are tuning parameters.

## 11. Campaign Day Processor

A single authoritative processor handles every campaign-day advancement.

Confirmed processing order: 1. Commit the action's immediate results. 2.
Advance campaign day. 3. Resolve construction progress and completions.
4. Calculate regional income, taxes, upkeep, and services. 5. Resolve
financial instability and rebellion thresholds. 6. Update political and
regional instability. 7. Update encounter-node timers and expiration. 8.
Roll new encounter nodes. 9. Resolve scheduled quests, events, and
character timers. 10. Roll random events. 11. Generate the day's event
summary and notifications. 12. Commit completed day state.

Construction benefits begin the day after completion. Encounter nodes
spawn before random events so events may interact with newly spawned
nodes. All eligible world systems process globally, including unvisited
unlocked regions; locked regions do not roll encounter nodes. Action
effects are committed before the day processor runs.

All income, tax, upkeep, services, prosperity, construction, and
political calculations are centralized domain services. Avoid duplicated
formulas in UI or content scripts.

## 12. Campaign economy, politics, and RNG

### 12.1 Financial and political state machines

Financial and regional political instability are separate state machines
with defined modifiers. Financial states include Stable, Deficit,
Financial Crisis, Rebellion plus numerical severity. Deficit streak
resets immediately on positive budget; existing instability/events
recover independently. Risk may continue at reduced rate when budget is
positive but unrest remains severe.

Five consecutive deficit days triggers financial instability; ten makes
rebellion events eligible. Severity/risk curves are tunable. Rebellion
leader defeat and correction of underlying finances/instability are both
required to restore control.

Loans use principal, term/deadline, fixed term-based interest
percentage, and early repayment reduction. Multiple loans subject to
lender limits and global debt ceiling. Early repayment proportionally
restores some Prestige/Reputation, never all. Exact formulas are
configuration values.

### 12.2 Campaign RNG

Every campaign has a persistent seed. Independent RNG streams are used
for encounters, random events, recruitment, traits, loot/rewards, AI
variation, and other domains as needed. Battle RNG is separate from
campaign RNG.

All random outcomes must be reproducible from seed and action history.
Debug tools and diagnostic exports expose seeds; normal player UI need
not. Simulation failures record campaign seed, battle seed, difficulty,
game version, content/config versions, and relevant state/action
history.

RNG stream versioning and consumption rules must prevent changes in one
stream from unexpectedly perturbing unrelated systems.

## 13. Content schema and validation

### 13.1 Format

JSON is the first shared content format for web and Godot. Use Godot
Resources only where necessary; code is reserved for mechanics that
cannot be expressed through supported data definitions.

Every definition has stable IDs, schema version, localization keys,
references, and explicit prerequisites/effects. Web and Godot consume
the same definitions where practical, with platform/ruleset
configuration differences.

### 13.2 Validator

CLI validator checks: - Duplicate IDs and missing references. - Asset
paths and metadata. - Board dimensions/tiles/placements. -
Abilities/effects/triggers and unsupported operations. - Objectives and
impossible targets. - Recruitment/building/region requirements. - Quest
prerequisites and completion dependencies. - Rewards, dialogue, fallback
speakers, unique characters. - Boss/miniboss definitions. - Node
connectivity, hidden paths, and region progression. - Political outcomes
and mutually exclusive conditions. - Building dependencies, plot limits,
and services. - Progression/level caps/ability slots. - Custom campaign
schema and version compatibility.

Dependency graph and campaign simulation: - Every required unique
character/content dependency declares fallback or intentional
missability. - Mandatory paths are simulated across supported choices,
deaths, political outcomes, and missed optional content. - Optional
content may be missable if declared and does not softlock mandatory
progress. - Custom campaigns fail closed with detailed validation
reports; no partial silent load. - Automated simulation complements
static validation.

### 13.3 Custom campaign security

Custom campaigns may use existing ability/trigger effect system and
supported mechanics only. No arbitrary executable code. They may define
difficulty, progression, campaign length, region order, and victory
conditions within engine capabilities. Packages include data, assets,
metadata, and schema/version. Load from `/customCampaign` and select
in-game.

## 14. Persistence and transactional saves

### 14.1 Common save framework

All modes share a schema and migration framework. Save contains
game/content/schema version, campaign mode, campaign seed, RNG stream
states, complete campaign state, battle checkpoint as required, and
transaction metadata.

Regular and Semi-Permadeath support five retained backups and
restoration. Permadeath has one active save plus protected
recovery/transaction records; it does not permit restoring an earlier
state to reverse committed outcomes.

Incompatible saves are preserved untouched and reported. Never silently
delete/overwrite. Steam Cloud conflicts prompt the user with
version/timestamp information.

### 14.2 Permadeath transaction protocol

Every irreversible event (death, capture, promotion, and other
irreversible state change) is committed immediately, including multiple
events during one battle.

Protocol: 1. Write durable intent/transaction record. 2. Apply operation
to authoritative state. 3. Persist and validate resulting state. 4.
Commit transaction marker. 5. Recover incomplete transactions on
startup. 6. Never roll back an already committed irreversible event.

Crash during battle restores the last valid battle checkpoint while
preserving all committed irreversible events. Manual external copying is
not blocked. This is ordinary integrity/recovery, not anti-cheat.

### 14.3 Autosave triggers

Autosave after battle, node, recruitment, political change, major
decision, construction, and campaign-day processing; before battles and
irreversible actions. Regular/Semi retain five versions. Permadeath uses
transaction log/checkpoint recovery, not rollback-capable snapshots.

## 15. Web-to-Godot compatibility

-   Shared domain rules and JSON content definitions wherever possible.
-   Platform-specific presentation/infrastructure only where necessary.
-   Progression caps, board rules, feature availability, and demo
    limitations are configuration-driven, not hardcoded.
-   Web demo uses Regions 1--2, limited content, and Level 10 cap.
-   Feature flags: stable, experimental, debug, disabled.
-   Prototype identifies experimental features and incompatible save
    versions.
-   Web saves are importable when schema/content are compatible; not
    every web save is guaranteed migratable.
-   Godot parity tests compare deterministic fixtures and outcomes.

## 16. Testing and quality infrastructure

Test types: - Unit. - Integration. - Regression (every fixed bug adds a
scenario). - Deterministic simulation. - Randomized simulation. -
End-to-end. - Content validation.

Tests run from CLI/CI without opening the game. All tests must pass
before merging to main. Critical behavior is explicitly enumerated; no
arbitrary global coverage threshold.

Critical test domains: - Chess legality and invariants. - Rule
priority/overrides. - Action economy and caps. - Trigger
revalidation/ordering/chains. - Victory/defeat/draw/retreat
precedence. - All three mode consequence matrices. - Campaign Day
Processor order. - Economy/financial instability/loans/rebellion. - RNG
reproducibility. - Save migration/backup/transaction recovery. - Content
dependency graph/softlock simulation. - AI legality and deterministic
replay. - Web/Godot parity. - Accessibility and keyboard flow. -
Performance and target platform behavior.

Maintain fixed-seed and randomized campaign simulations across
modes/difficulties, content completion/skipping, varied strategies, and
forced edge cases. Simulations record enough information to reproduce
failures exactly.

Release blockers: zero Critical, zero core-gameplay High, passing tests,
verified save/load/recovery, verified campaign completion, Permadeath
integrity, performance targets, clean content validation, and no
mandatory softlocks.

## 17. Debugging, diagnostics, and observability

-   Debug overlay/tools available only when `-debugEnabled enable` in
    Godot; web settings toggle.
-   Sandbox/editor and AI-vs-AI simulation tools.
-   Release build has no debug overlay/commands by default.
-   Local error logs.
-   Optional diagnostic export.
-   Crash reporting is privacy-conscious and disclosed.
-   No telemetry by default; opt-in anonymous gameplay statistics only.
-   No external telemetry service is required for core game operation.

## 18. Performance and threading

-   Target 60 FPS on average PC and Steam Deck; support lightweight
    older systems.
-   AI search off main thread/process when practical.
-   AI proposes an action; main thread/domain revalidates and commits.
-   Game logic independent of animation/presentation timing.
-   Visual effects can be disabled without changing simulation.
-   Profile before setting detailed hard budgets. Large content and
    simulation tests should not block UI.

## 19. Development workflow and documentation

-   GitHub solo workflow.
-   Small commits; branches for larger features; merge after
    tests/regression; prune branches after merge.
-   Issues, milestones, versioned builds, tests, release notes.
-   Commit identity: `vlnarability`.
-   Docs under `/docs`: GDD, TDD, architecture, specs, content formats,
    schemas, roadmap, test plan, issues, balance spreadsheet, backlog.
-   CLI tools from the beginning for validation and batch authoring.
-   Player-facing editor after initial Steam Early Access; architecture
    supports it from the beginning.
-   Editor imports/exports complete campaign packages with assets and
    metadata.
-   Steam Workshop Stretch; local import first.
-   Multiplayer Stretch/future; avoid unnecessary architectural
    restrictions but do not build multiplayer now.

## 20. Technical risks and mitigations

  -----------------------------------------------------------------------
  Risk                                Mitigation
  ----------------------------------- -----------------------------------
  Existing chess/AI engine cannot     Mandatory staged AI feasibility
  support nonstandard mechanics       spike and decision gate

  Rule/trigger interactions become    Typed rule model, explicit
  unbounded                           priorities, revalidation, caps,
                                      regression tests

  Save corruption or rollback         Durable transaction log,
  reverses Permadeath outcomes        validation, recovery protocol

  Campaign economy becomes            Centralized Campaign Day Processor
  inconsistent                        and economy services

  Content choices create softlocks    Dependency graph, fallback
                                      declarations, simulation validator

  Web/Godot behavior diverges         Shared schemas, config-driven
                                      variants, parity fixtures

  Scope expands into editor/modding   CLI first, visual editor deferred,
  too early                           explicit feature classification

  AI blocks UI or returns invalid     Worker/process, main-thread
  actions                             authoritative validation
  -----------------------------------------------------------------------

## 21. Recovered implementation requirements and domain invariants

This section converts detailed questionnaire decisions into technical
requirements. The GDD remains authoritative for player-facing behavior;
this section defines the implementation consequences.

### 21.1 Rules engine versus AI engine

-   The chess rules engine is custom and authoritative. It owns board
    state, legal movement, attack detection, check/checkmate/stalemate,
    castling, en passant, promotion, capture, King safety, objectives,
    and special board rules. It is independent of the Godot scene tree.
-   AI-engine reuse is a separate decision. The preferred low-effort
    path is to evaluate adapting an existing chess engine. The mandatory
    feasibility spike must test compatibility with variable boards,
    custom movement, abilities, statuses, objectives, and faction/boss
    behavior. If adapting an existing engine requires substantial
    modification or cannot reliably propose legal actions, implement a
    custom minimax/alpha-beta search with configurable evaluation.
-   An external AI is never authoritative. It proposes an action; the
    domain rules engine validates and commits it.

### 21.2 Campaign map and node generation

-   Preserve authored main-story progression and story-critical nodes.
    Optional regional node layouts may be seeded/randomized where
    practical. The world geography and valid route graph remain
    controlled and validated; do not randomize the entire campaign into
    an untestable topology.
-   Persist generated node layout, route visibility, fog/scouting,
    node completion, and per-node encounter lifecycle in campaign state.
-   A new region reveals its boss/major locations while leaving
    undiscovered paths fogged until their connecting nodes are reached.
    Locked regions do not roll random encounters.

### 21.3 Building and construction domain model

Building definitions must include:
-   Stable ID, category (Unique/Limited/Repeatable), individual
    instance cap, optional shared exclusive-group cap, unlock
    prerequisites, plot cost (one), level cap, upgrade path, cost,
    construction duration, upkeep, passive effects, active services,
    service costs, builder/blueprint requirements, and repair/rebuild
    rules.
-   Keep is a distinct central-hub definition with five upgrade
    branches, maximum level 10, plot-capacity progression, damage state,
    repair behavior, and mutually exclusive upgrade choices.
-   Building dependencies are shallow and validated. Upgrades never
    consume additional plots. Every ordinary capital building consumes
    exactly one plot.
-   The ordinary building catalogue targets 15–25 distinct building
    types overall, excluding Keep. Regional progression may unlock
    subsets of this catalogue. Keep plot capacity must be sufficient for
    at least one instance of every distinct ordinary building type at
    the maximum Keep level.

Construction calculation rules:
-   Percentage modifiers are sequential/compounding against the current
    value. Do not sum all percentage reductions against the base value.
-   Calculate with sufficient precision internally. When an integer
    campaign-day duration is committed/displayed, round to nearest whole
    day and enforce a minimum of one day.
-   If another reduction cannot lower a project below one day, the UI
    warns before accepting a redundant construction/upgrade action.
-   Upkeep and service costs are separate calculated values. Upkeep
    modifier inputs include applicable policies, upgrades, instability,
    tax rate, and other declared modifiers.
-   Construction costs are paid before a project is admitted to the
    queue. Queue order is mutable. Queued cancellation refunds 100%;
    active cancellation uses a configured partial refund. Acceleration
    requires a confirmation containing exact Gold cost and time saved.
-   Construction progresses globally through the Campaign Day
    Processor, including when the player is away from the capital.

### 21.4 Regional building and recruitment eligibility

-   Store blueprint unlock, builder access, existing building
    instance, damage, and political eligibility as separate state.
-   An existing regional recruitment building may continue granting
    basic/lower-level non-specialized recruits after a political change.
    Unique faction units require the relevant political eligibility.
-   If builder access is lost, a damaged/destroyed/sold regional
    building cannot be repaired or rebuilt until builder access returns.
-   Political changes do not erase infrastructure upgrade levels;
    benefits are recalculated against the current controller.

### 21.5 Encounter-node lifecycle state machine

Each random node should use explicit states:
-   `eligible_empty`: may roll an encounter on an eligible campaign day.
-   `active`: contains exactly one encounter definition and timer.
-   `expired_empty`: encounter expired; node is unavailable for one
    complete campaign day.
-   `consumed`: an interaction/purchase consumed the encounter; node
    cannot offer another encounter during that interaction and is
    refreshed according to the campaign-day rules.
-   `permanent`: rare event converted the node into a persistent
    dedicated location; it no longer behaves as an ordinary random node
    unless its definition explicitly says otherwise.

Timer semantics: a three-day encounter displays two days remaining
once one day has elapsed; the final active day displays "Last day".
After final-day processing it expires, then remains empty for one full
day before it becomes eligible again. Only unlocked regions roll.
Each node rolls independently; repeated encounter types are allowed.

Encounter definitions include intrinsic rarity, regional eligibility,
probability modifiers, level/difficulty scaling, rewards, interaction
outcomes, refusal/failure consequences, unique-character flags,
permanent-world-change payloads, ambush/battle payloads, and journal/UI
metadata. Rarity is a property of the encounter definition; campaign
conditions modify selection probability, not rarity identity.

Inspect/window-shop is read-only and free. Exactly one purchase/action
may be committed per active encounter. Committing the action advances a
campaign day and removes/consumes that encounter even if its timer had
remaining days. A disguised encounter may trigger an ambush after
acceptance; the battle is not exposed as the initial node type.

### 21.6 Reward and progression calculation

-   Reward definitions expose base Gold, XP, and Prestige values.
-   Optional-objective reward entries add their own Gold/XP/Prestige
    components.
-   Enemy-level and difficulty multipliers are applied through a
    centralized reward calculator and displayed separately in the
    results UI.
-   Repeated battles reduce XP by 50% of the previous normal reward for
    each repeat. Boss rematches also reduce Gold by the same sequence;
    political rewards are not halved and unique rewards remain one-time.
-   Balance simulations must include campaigns completing and skipping
    optional content, with the target progression/economy calibrated
    around approximately 50% optional completion.

### 21.7 Recruitment and temporary mercenaries

Recruitment definitions/state must support regional faction pools,
randomized recruit type/level/rarity/traits, building-level pool size,
regional weighting, day refresh, paid refresh, inspect-before-recruit,
multiple recruitment in one visit, and mission/event-gated unique
characters. Event choose-one constraints are explicit.

Temporary mercenaries are not ordinary permanent roster members. Their
definition includes hire cost, starting level, service duration in
matches, and expiration/return handling.

### 21.8 Difficulty configuration and AI profiles

-   Standard campaign difficulty is the AI Elo-like tier. It can be
    changed at the Keep. Raising difficulty removes the Prestige bonus
    for the higher tier and increases Gold/XP rewards.
-   A custom difficulty profile may independently configure AI strength,
    enemy army size, level/progression speed, and board-condition
    intensity. This is separate from the default Elo ladder.
-   Difficulty affects AI search/capability and enemy composition,
    unit levels/abilities, and board conditions. Individual enemy
    definitions may declare immunity to a board condition.
-   AI profiles are data-driven weights for aggression, King safety,
    capture preference, territory/objective priorities, ability use,
    and risk tolerance. Faction/boss profiles modify evaluation weights;
    difficulty changes search/time/candidate quality rather than
    hard-coded move scripts.

### 21.9 UI, journal, statistics, and input contracts

-   Battle UI must expose selected-unit details only when selected and
    selected-enemy ability information when the enemy is selected.
    Main log contains captures, injuries, deaths, promotions, and
    status changes. Full move/trigger/AI explanation history is stored
    per battle and reviewable in the journal after wins and losses.
-   Node previews are disclosure-aware: unknown information remains
    hidden until scouting or prior entry. Main objective is persistently
    tracked; up to three side quests/objectives may be pinned.
-   The journal is a factual event/history store with search, filters,
    dialogue replay, decision history, notifications, financial
    history, and battle records. The ending summary aggregates campaign
    statistics, not just final Prestige.
-   Major milestones produce map focus plus dialogue/notifications;
    special music/illustrations are optional according to importance.
-   All essential gameplay actions have keyboard equivalents. Mouse
    click and drag are both supported. Controller support may follow,
    but Steam Deck readability and handheld layout are designed in from
    the beginning.
-   Assist Mode is a set of independently configurable accessibility
    aids, not an AI that chooses moves. It can show legal moves, attacks,
    threats, King safety, warnings, hazards, ability targets, retreat
    warnings, and enemy analysis. Possible enemy response trees are not
    previewed. Executed moves are not undoable by default; optional
    Assist Mode undo is an explicit exception.
-   Accessibility settings are global and persist across campaigns;
    campaign-specific overrides exist only where necessary. Accessibility
    architecture is included in the first web prototype, not deferred.

### 21.10 Save, test, and release requirements recovered from source

-   Serialize the complete authoritative campaign state. Do not depend
    on replaying an event history to reconstruct the exact current state.
-   Save schema/game versions, migration, load validation, pre-migration
    backup, graceful incompatible-save rejection, and clear errors are
    required from the beginning to support possible Early Access.
-   Local saves plus Steam Cloud and local backups are intended; conflicts
    require explicit user choice. No custom save backend is required.
-   Permadeath integrity protects against ordinary crashes/corruption,
    not deliberate local-file modification by a technically capable
    player. Do not build invasive anti-cheat.
-   Automated tests should cover every function/system that can
    reasonably be tested without opening the game. Maintain coverage
    reports, but no arbitrary percentage target; enumerate critical
    paths. Every fixed bug adds a permanent regression scenario.
-   Run major-system tests after each change. Run broader simulations
    when changing systems/balance. Fixed-seed, randomized, AI-controlled,
    mode/difficulty, optional-content, political/economic-strategy, and
    forced-edge-case campaigns are required test configurations.
-   Debug overlay is enabled in Godot only with
    `-debugEnabled enable`; web has a settings toggle. Sandbox battle
    creation/testing is available through developer/editor tooling when
    debug is enabled. Release builds expose no debug overlay/commands by
    default.
-   Performance target is 60 FPS on average PC and Steam Deck, while
    remaining lightweight enough for older systems. AI computation runs
    off the UI thread where practical; the authoritative domain validates
    returned actions. Animation/gameplay/AI/campaign timing are separate.
-   The Next.js prototype is playable but limited to Regions 1–2,
    limited buildings/factions, and Level 10. It uses the same JSON
    content schemas as Godot. Port incrementally, system by system, with
    parity tests. Keep the web version hosted/playable as demo, testing
    sandbox, editor, accessibility, and experimental-feature platform.
-   Steam Early Access may begin after the web prototype is ported and
    verified in Godot with Regions 1–2. Full release targets all ten
    regions and the complete story. Postgame functions are intended to
    exist in the game, not be blocked merely because the final boss was
    defeated.
-   Exact regional node/recruit/quest/event counts are deferred to
    content planning. One major boss per region is the fixed minimum.
-   Custom campaigns are data-driven, selected from the campaign menu,
    and imported by placing validated packages in `/customCampaign`.
    CLI authoring is desired early. A player-facing editor is strongly
    desired after initial Steam release, but the architecture must
    support it from the beginning. Steam Workshop is Stretch; local
    import/export comes first. Custom scripts are restricted/disabled
    initially.
-   Multiplayer is future/Stretch; the game is offline single-player
    first. Do not add unnecessary architectural restrictions, but do not
    build multiplayer now.
-   English-only launch uses localization keys from the start. At
    startup, ask for language and default to system language when
    supported. Voice assets are optional; provide hooks for voice files
    and additional languages.
-   Release maintenance includes a public known-issues list and
    versioned patch notes. Balance patches are allowed; preserve
    completed campaign saves and existing outcomes wherever possible.


### 21.11 Additional core-domain invariants recovered from Questions 1–160

-   No HP/damage/attack/defense stat model is introduced. Capture and
    chess legality remain the decisive battle primitives. Leveling must
    not silently modify base piece movement or capture survivability.
-   Campaign King is mandatory; enemy King is optional. King movement
    remains standard chess movement. King capture is defeat, and King
    death ends Permadeath. A stalemate is a draw with partial rewards but
    no node completion.
-   Promotion is an explicit domain command with unlocked-piece
    validation. The finalized promoted-unit flow resets level to 1,
    retains traits/history, and replaces the ability set according to
    the new piece identity. Reversion to Pawn was requested in the
    earliest questionnaire but its finalized cost/availability is not
    explicit in the consolidated decisions; keep it configurable/unset
    until confirmed.
-   King progression state must track unlocked piece identities and
    relic/equipment capacity separately from ordinary unit progression.
-   XP calculation must distinguish shared match XP, individual capture
    XP, victory survival XP, and loss XP only for units that captured.
    Do not add a generic catch-up multiplier for newly recruited units.
    Recruitment definitions may specify a starting level.
-   Main-story dependency validation must not require optional
    abilities, optional recruits, optional side content, or hidden paths
    to complete mandatory story nodes, except explicit roster-size or
    mission requirements.
-   Encounter definitions support disposable enemy templates and
    instance-level levels/traits/abilities. Named villains are authored
    exceptions.
-   Regional conquest events can unlock capital building definitions,
    upgrade paths, and services. These unlocks must be represented in
    campaign flags/content prerequisites.
-   Difficulty configuration can alter enemy composition/level/ability
    quality and board-condition intensity. Enemy immunity to a board
    condition is explicit data, not an AI-side exception.
-   XP rewards for repeat encounters use diminishing returns. A
    centralized reward service must distinguish ordinary repeat battles
    from boss rematches and apply the appropriate Gold/XP/political
    reward policies.

