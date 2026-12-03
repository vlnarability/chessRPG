# Chess RPG --- Dependency Maps

**Version:** 1.0\
**Purpose:** Identify prerequisites, critical paths, parallel
workstreams, and gates. This is an implementation dependency model, not
a feature wish list.

## 1. Critical path overview

``` mermaid
flowchart TD
    A[Project foundation and domain contracts] --> B[AI feasibility proof of concept]
    A --> C[Shared state and content schemas]
    B --> D[Select/adapt AI or custom search]
    C --> E[Board and chess core]
    E --> F[Battle rules and action economy]
    F --> G[Triggers, abilities, objectives]
    D --> H[Campaign AI adapter]
    G --> H
    F --> I[Battle result and retreat resolver]
    I --> J[Mode-specific consequence processor]
    C --> K[Save framework and RNG]
    K --> L[Permadeath transactions]
    C --> M[Content validator and dependency graph]
    M --> N[Campaign data and story content]
    J --> O[Campaign Day Processor]
    K --> O
    M --> O
    O --> P[Economy, politics, kingdom]
    N --> Q[Web vertical slice]
    H --> Q
    P --> Q
    Q --> R[Godot domain parity port]
    R --> S[Godot presentation and platform layer]
    S --> T[Early Access gate]
    T --> U[Regions 3-10 and full release]
```

## 2. Domain dependency map

  --------------------------------------------------------------------------------------
  System                  Depends on                           Enables
  ----------------------- ------------------------------------ -------------------------
  Domain contracts/state  Project foundation                   Every domain module, save
  IDs                                                          schema, web/Godot parity

  JSON schema/versioning  Shared content model                 Content loading,
                                                               validator, editor,
                                                               web/Godot reuse

  Board representation    Domain state, coordinate model       Chess rules, terrain,
                                                               variable boards

  Chess legality          Board representation                 Battle action validation,
                                                               Classic Chess

  Rule/effect model       Board + state + rule schema          Ability overrides,
                                                               terrain, statuses, custom
                                                               mechanics

  Action economy          Chess move model + rule model        Extra actions, Rally,
                                                               boss actions, AI action
                                                               generation

  Trigger dispatcher      Event model + ability schema +       Reactions, chains,
                          action economy                       passive/trigger effects

  Objective evaluator     Battle events/state                  Mission result
                                                               resolution, AI objective
                                                               priorities

  Result resolver         Chess, objectives, retreat state     Mode consequences,
                                                               rewards, campaign day

  Mode consequence        Result resolver +                    Regular/Semi/Permadeath
  processor               roster/equipment/save                outcomes

  Transactional           State serialization + event commits  Permadeath, crash
  persistence                                                  recovery

  RNG service             Campaign/battle state + versioning   Encounters, traits, loot,
                                                               AI, simulations

  AI feasibility spike    Board/rule/action abstractions       Engine selection,
                                                               campaign AI
                                                               implementation

  AI adapter/search       Legal action enumeration + battle    Enemy turns, difficulty,
                          state                                simulation

  Campaign day processor  Time/action model + economy +        Economy, instability,
                          nodes + events                       timers, event summaries

  Economy services        Region/politics/buildings/policies   Kingdom management,
                                                               financial crises

  Political state machine Reputation/Alignment/regions         Political outcomes,
                                                               rebellion

  Content dependency      Schemas + references + conditions    Validator, softlock
  graph                                                        checks, custom campaigns

  Campaign simulator      Validator + save/RNG + AI + content  Balance and progression
                                                               validation

  UI/presentation         Stable application commands and      Playable web/Godot
                          state snapshots                      experiences
  --------------------------------------------------------------------------------------

## 3. Battle engine dependency map

``` mermaid
flowchart TD
    A[Board model] --> B[Base chess move generation]
    B --> C[Movement modifiers]
    C --> D[Ability rule application]
    D --> E[Status restrictions]
    E --> F[Environment restrictions]
    F --> G[Destination validation]
    G --> H[Absolute invariants: King safety]
    H --> I[Action commit]
    I --> J[Domain events]
    J --> K[Trigger dispatcher]
    K --> L[Revalidate current state]
    L --> M[Objective evaluation]
    L --> N[Next trigger / chain]
    M --> O[Result resolver]
    O --> P[Mode consequence processor]
```

The pipeline is supplemented by explicit rule categories/priorities.
King safety is an absolute invariant; ordinary chess legality can be
bypassed only by explicit scoped overrides. Trigger execution always
revalidates against current authoritative state.

## 4. Campaign processing dependency map

``` mermaid
flowchart TD
    A[Campaign action] --> B[Commit immediate action effects]
    B --> C[Advance day]
    C --> D[Construction progress/completion]
    D --> E[Income, tax, upkeep, services]
    E --> F[Financial state and rebellion thresholds]
    F --> G[Regional/political instability]
    G --> H[Encounter timers and expiration]
    H --> I[Encounter spawn rolls]
    I --> J[Scheduled quests/events/character timers]
    J --> K[Random events]
    K --> L[Day event summary/notifications]
    L --> M[Commit completed day]
```

Construction benefits start the following day. Encounter nodes spawn
before random events. All eligible unlocked world systems process
globally; locked regions do not roll encounters.

## 5. Save and Permadeath dependency map

``` mermaid
flowchart TD
    A[Irreversible domain event] --> B[Write durable transaction intent]
    B --> C[Apply event to authoritative state]
    C --> D[Persist new state]
    D --> E[Validate state and transaction]
    E --> F[Commit transaction marker]
    F --> G[Continue battle]
    H[Startup/recovery] --> I[Read active save and transaction log]
    I --> J{Incomplete transaction?}
    J -- No --> K[Load last valid state]
    J -- Yes --> L[Recover/complete without reversing committed outcomes]
    L --> K
```

Permadeath recovery is not rollback. Regular/Semi support retained
backups; Permadeath has one active save and protected recovery records.
Cloud conflicts prompt explicit choice.

## 6. AI feasibility decision tree

``` mermaid
flowchart TD
    A[Define legal action/state interface] --> B[Build staged benchmark suite]
    B --> C[Test candidate engine adapters]
    C --> D{Supports required action space and state?}
    D -- Yes --> E{No major core rewrite required?}
    E -- Yes --> F[Adopt adapter and parity tests]
    E -- No --> G[Custom minimax/alpha-beta engine]
    D -- No --> G
    F --> H[Campaign AI profiles and difficulty]
    G --> H
    H --> I[Deterministic seeded simulations]
```

Candidate evaluation includes modified Pawn, variable boards, custom
movement, multiple attacks, abilities, triggers, terrain, King safety,
objectives, retreat, boss budgets/phases, licensing, target platform
support, and performance.

## 7. Content and campaign dependency map

``` mermaid
flowchart TD
    A[Versioned content schemas] --> B[Stable IDs and references]
    B --> C[Static validator]
    C --> D[Dependency graph]
    D --> E[Fallback and missability declarations]
    E --> F[Campaign path simulation]
    F --> G[Softlock and inaccessible-content reports]
    G --> H[Content approval]
    H --> I[Web/Godot loading]
    H --> J[Custom campaign import]
```

Unique character dependencies require fallback or explicit missable
declarations. Optional content can be missable if it does not break
mandatory progression. Custom campaigns fail closed with a report.

## 8. Release gates and dependencies

  ---------------------------------------------------------------------------------------
  Gate                    Required upstream work                  Exit evidence
  ----------------------- --------------------------------------- -----------------------
  G0: Architecture        Domain contracts, schemas, test harness Approved interfaces, CI
  baseline                                                        runs

  G1: AI feasibility      Board/action abstraction, benchmark     Engine decision and
                          suite                                   benchmark report

  G2: Battle foundation   Board/chess/rules/action economy        Chess and invariant
                                                                  regression suite

  G3: RPG battle          Triggers/abilities/objectives/results   Full battle scenario
                                                                  tests

  G4: Persistence         Serialization, RNG, transactions        Crash/recovery and
                                                                  migration tests

  G5: Campaign foundation Content schema, validator, day          Valid sample campaign
                          processor                               and simulations

  G6: Web demo            AI, battle, campaign, economy, UI       Regions 1--2 playable
                                                                  in browser

  G7: Godot parity        Shared schemas/fixtures, ported domain  Deterministic parity
                                                                  tests

  G8: Early Access        Godot UI/platform, content, QA          EA checklist passed

  G9: Full release        Regions 3--10, endings, postgame,       Full release exit
                          polish                                  criteria
  ---------------------------------------------------------------------------------------

## 9. Parallel workstreams

Safe parallel work after contracts are stable: - Story bible and region
content authoring can proceed alongside core engineering, using schemas
and validator. - UI wireframes and accessibility design can proceed
alongside domain work, provided they consume command/state contracts. -
Art direction, portrait pipeline, and placeholder asset conventions can
proceed independently. - Test scenario authoring can proceed alongside
implementation. - CLI validator can proceed alongside schema
development.

Do not parallelize deeply coupled systems before contracts are stable: -
AI integration before legal action/state interfaces. - Ability content
at scale before rule/effect and trigger semantics. - Full campaign
economy content before the Campaign Day Processor and economy
formulas. - Large-scale custom campaign/editor work before schemas and
validation. - Full Godot presentation before web/domain rules have
stable parity fixtures.

## 10. Highest-risk dependency clusters

1.  **AI ↔ battle rules:** The AI spike is first because failure here
    could force a redesign of the action/rule abstraction.
2.  **Rules ↔ triggers ↔ action economy:** These must share one
    authoritative state and event model.
3.  **Results ↔ mode consequences ↔ persistence:** Casualties, retreat,
    equipment, and Permadeath commits must be transaction-safe.
4.  **Campaign Day Processor ↔ economy ↔ instability:** One global
    deterministic order prevents contradictory income/timer/event
    results.
5.  **Content graph ↔ narrative choices ↔ fallback characters:**
    Mandatory progress must survive supported deaths and choices.
6.  **Web ↔ Godot parity:** Shared data and deterministic fixtures
    prevent divergent game behavior.
