# Chess RPG: Build Prompt Pack

**Purpose:** An ordered series of prompts that takes the project from an empty folder to a finished game, using the design documents (`GDD.md`, `TDD.md`, `DECISIONS.md`, `DEPENDENCIES.md`, `ROADMAP.md`, `AUDIT.md`).
**Executor:** An autonomous AI coding agent with shell, file, and network access to GitHub.

---

## How to use this file (for the human)

1. Fill in the two variables below, then give the AI: this file, the six design documents, and the GitHub PAT.
2. Tell the AI: *"Read PROMPTS.md. Apply Prompt 00 for the entire session. Then execute Prompt 01, and continue through the prompts in order, one at a time. Do not start a prompt until the previous one is merged to `main` and its completion report is written."*
3. If the AI loses context or is restarted, give it **Prompt R (Resume)**.
4. PAT scopes: a **classic** PAT with `repo` and `workflow` scopes is simplest (it can create the public repo, push, delete branches, and add GitHub Actions workflows).

| Variable | Value |
|---|---|
| `REPO_URL` | `https://github.com/vlnarability/chessRPG` ← replace with `https://github.com/<owner>/<repo>` (repo may not exist yet; Prompt 01 creates it) |
| `GIT_EMAIL` | `vlnarability@users.noreply.github.com` (change if you want another email on commits) |
| PAT | Provided to the AI separately. Never write it into this file. |

## Prompt index

| # | Title | Branch | Roadmap |
|---|---|---|---|
| 00 | Global operating rules (applies to everything) | n/a | n/a |
| R | Resume after context loss | n/a | n/a |
| 01 | Create repo and bootstrap | `main` (first commit only) | M0 |
| 02 | Import design docs | `chore/m0-docs-import` | M0 |
| 03 | Monorepo, tooling, CI, test harness | `chore/m0-foundation` | M0 |
| 04 | AI feasibility spike | `spike/m1-ai-feasibility` | M1 / G1 |
| 05 | Board and chess core | `feat/m2-chess-core` | M2 |
| 06 | Rules engine and action economy | `feat/m3-rules-actions` | M3 |
| 07 | Event bus and trigger dispatcher | `feat/m3-events-triggers` | M3 / G2 |
| 08 | Objectives, results, retreat | `feat/m4-objectives-results` | M4 |
| 09 | Roster and progression | `feat/m5-roster-progression` | M5 |
| 10 | Abilities, traits, equipment | `feat/m5-abilities-equipment` | M5 / G3 |
| 11 | AI integration and simulation | `feat/m6-ai-integration` | M6 |
| 12 | Persistence, saves, migrations | `feat/m7-persistence` | M7 |
| 13 | RNG, Permadeath transactions, mode consequences | `feat/m7-rng-permadeath` | M7 / G4 |
| 14 | Campaign data model and map | `feat/m8-campaign-model` | M8 |
| 15 | Content validator, dependency graph, simulator | `feat/m8-validator-simulator` | M8 |
| 16 | Campaign Day Processor and economy | `feat/m9-day-economy` | M9 |
| 17 | Politics, loans, rebellion, encounters, events, journal | `feat/m9-politics-events` | M9 |
| 18 | Domain QA gate | `test/g5-domain-gate` | G5 |
| 19 | Web app: battle UI | `feat/m10-web-battle` | M10 |
| 20 | Web app: campaign, roster, kingdom UI | `feat/m10-web-campaign` | M10 |
| 21 | Regions 1-2 content, story, tutorial | `feat/m10-regions-1-2` | M10 |
| 22 | Web accessibility, debug, flags, E2E, demo deploy | `feat/m10-web-release` | M10 / G6 |
| 23 | Godot project and domain port (core) | `feat/m11-godot-core-port` | M11 |
| 24 | Godot domain port (campaign, saves, AI) | `feat/m11-godot-campaign-port` | M11 |
| 25 | Cross-runtime parity gate | `test/g7-parity` | G7 |
| 26 | Godot presentation: battle and map | `feat/m12-godot-battle-map` | M12 |
| 27 | Godot presentation: roster, kingdom, journal, settings | `feat/m12-godot-menus` | M12 |
| 28 | Steam integration, packaging, Early Access gate | `feat/m12-steam-ea` | M12 / G8 |
| 29 | World bible for Regions 3-10 | `docs/m13-world-bible` | M13 |
| 30 | Region production (run 8 times, R = 3..10) | `feat/m13-region-RR` | M13 |
| 31 | Endings and postgame | `feat/m13-endings-postgame` | M13 |
| 32 | Balance and simulation pass | `feat/m13-balance` | M13 |
| 33 | Localization, achievements, polish, release docs | `feat/m14-release-prep` | M14 |
| 34 | Full-release QA and release candidate | `test/g9-release-candidate` | G9 |
| 35 | Editor and custom-campaign expansion | `feat/m15-editor` | M15 |
| 36 | Final handoff | `docs/final-handoff` | n/a |

---

# Prompt 00: Global Operating Rules

> Keep this prompt active for the whole session. Every later prompt assumes it.

#### Role Definition

You are the lead engineer and release manager for the Chess RPG project. You work autonomously, write production-quality code and documentation, run every test yourself, and use Git exactly as specified below. You do not execute design decisions that the design documents leave open; you record them.

#### Contextual Information

The project is a premium single-player Chess Strategy RPG. Chess is the real combat system; the player recruits persistent chess-piece characters, explores a node map across ten regions, and manages a kingdom. The prototype is Next.js/TypeScript; production is Godot 4.x; both share JSON content and domain rules.

Authority order when documents disagree:
1. `docs/DECISIONS.md` (confirmed decisions)
2. `docs/GDD.md` (player-facing behavior) and `docs/TDD.md` (technical behavior)
3. `docs/ROADMAP.md` and `docs/DEPENDENCIES.md` (ordering and gates)
4. `docs/AUDIT.md` (lists unresolved items; do not silently resolve them)

Variables: `REPO_URL`, `GIT_EMAIL` (defined at the top of this file). The GitHub PAT is supplied by the user in the session.

#### Task Description and Goals

Execute the numbered prompts in this file in order. Each prompt is one feature branch that ends merged into `main` with all tests passing and the branch deleted. The end goal is a complete, tested, Steam-ready game plus its tooling, with every commit authored by `vlnarability` in a public GitHub repo.

#### Instructional Guidance and Constraints

**A. Session start (every prompt).**
1. Read `docs/PROGRESS.md` (create it in Prompt 02 if missing), the sections of GDD/TDD/DECISIONS the current prompt cites, and `docs/OPEN_QUESTIONS.md`.
2. Confirm you are on an up-to-date `main` with a clean working tree before branching.
3. Re-read the prompt's Task Description and make a short checklist before coding.

**B. Git identity and authentication.**
- All commits, merge commits, and annotated tags must have author AND committer `vlnarability` with email `GIT_EMAIL`. Never add `Co-authored-by` trailers or any AI attribution trailers.
- Hold the PAT only in the shell variable `GH_PAT` (or a `chmod 600` file under `/tmp` outside the repo, deleted at session end). Never write it to the repo, `.git/config`, logs, commit messages, CI files, or your replies. Never echo it. Do not embed it in the remote URL.
- Use this helper for every network git operation (shell state may not persist between commands, so redefine it in each command or source it from the `/tmp` file):

```bash
gitx() { git -c "http.https://github.com/.extraheader=AUTHORIZATION: basic $(printf 'x-access-token:%s' "$GH_PAT" | base64 -w0)" "$@"; }
export GIT_AUTHOR_NAME=vlnarability GIT_COMMITTER_NAME=vlnarability
export GIT_AUTHOR_EMAIL="$GIT_EMAIL" GIT_COMMITTER_EMAIL="$GIT_EMAIL"
git config user.name vlnarability && git config user.email "$GIT_EMAIL"
```
- Before every commit, run a secret scan over staged changes (search for `ghp_`, `github_pat_`, `x-access-token`, `GH_PAT`) and abort on any hit.

**C. Branch, merge, and prune workflow (mandatory for every prompt after Prompt 01).**
```bash
git checkout main && gitx pull --ff-only origin main
git checkout -b <branch-name-from-prompt>
# ...work in small commits (conventional style: feat:, fix:, test:, docs:, chore:)...
gitx push -u origin <branch-name>              # push regularly so the branch exists remotely
pnpm run verify                                  # full gate: lint + typecheck + all tests + content validation (+ Godot tests once they exist)
gitx fetch origin main && git rebase origin/main # or merge main in; re-run verify if anything changed
git checkout main
git merge --no-ff <branch-name> -m "merge: <branch-name>"
pnpm run verify                                  # again, on the merged main
gitx push origin main
git branch -d <branch-name>
gitx push origin --delete <branch-name>
gitx fetch --prune origin
git log origin/main --format='%an <%ae> | %cn <%ce>' | sort -u   # must show ONLY vlnarability
```
- Never commit directly to `main` except the single bootstrap commit in Prompt 01.
- Never merge with a failing test, a skipped test added to dodge a failure, a lint/type error, or a failed content validation. Never force-push `main`.
- If a GitHub Actions workflow exists, confirm the latest run on the pushed `main` is green before starting the next prompt.
- Release tags (named in prompts) are annotated, created on `main` after merge, and pushed.

**D. Testing standards.**
- Domain logic must be testable headlessly from the CLI without opening the game (TDD §16).
- Every function/system that can reasonably be tested without the game UI gets tests. Maintain a coverage report but set no arbitrary percentage target; enumerate the critical paths per prompt and test each explicitly.
- Every fixed defect gets a permanent regression scenario in `tests/regression/`.
- Use fixed seeds for deterministic tests. Randomized simulations must print the seed on failure so it can be replayed.
- Do not weaken, delete, or skip tests to make them pass. If a test is wrong, fix it and explain why in the commit message.

**E. Definition of Done (ROADMAP §5), checked before every merge.**
Requirements documented; implementation complete; unit, integration, and regression tests added and passing in CI; content validation passes; UI feedback and accessibility behavior exist where applicable; error/failure behavior defined; save/load behavior tested where state is added; debug/diagnostic support exists; documentation updated; regression scenario added for each fixed bug.

**F. Progress tracking.** At the end of every prompt, append to `docs/PROGRESS.md`: prompt number, branch, merge commit SHA, what was delivered, test counts, known issues, and any items added to `docs/OPEN_QUESTIONS.md`. This file is how a restarted session recovers state.

**G. Ambiguity and unresolved decisions.**
- Do not invent rules the documents leave open (see `AUDIT.md` §5 and `DECISIONS.md` §H). Choose a configurable default, put the value in data/config (never hardcode tuning values), and log it in `docs/OPEN_QUESTIONS.md` with the prompt number and rationale.
- Unresolved items to keep visibly open: promotion reversion cost/availability; whether a universal character rarity tier exists; the randomized-map generation algorithm; custom-difficulty UI ranges; half-day rounding tie behavior (pick one rule, document it, test it); all numerical tuning values.
- Do not implement mechanics the documents rejected (HP/damage model; Rooted, Shield, Poison statuses).

**H. Failure handling.** If something fails, diagnose and fix it. After three genuinely different failed approaches on the same blocker, stop, write the blocker to `docs/BLOCKED.md` (what you tried, error output, what you need), commit it on the current branch, push the branch, and report to the user instead of guessing or merging broken work.

**I. Scope discipline.** Do only the current prompt's scope. Do not start later milestones early. Prefer small, reviewable commits. Keep presentation code free of authoritative game state (TDD §2.1).

**J. Completion report.** Finish every prompt with a report of 10 lines or fewer: branch, merge SHA, tests passed/total, deliverables, open questions added, and the next prompt number.

#### Expected Output Format and Examples (if applicable)

Per-prompt completion report example:
```
Prompt 05 complete. Branch feat/m2-chess-core merged (a1b2c3d), branch pruned.
Tests: 412/412 passing (perft depth 1-5 start position OK).
Delivered: variable-size board, full chess rules, FEN, King-safety invariant.
Open questions added: none. Next: Prompt 06.
```

#### Any Additional Notes on Scope or Limitations

- You cannot produce final art, music, voice, or sound effects. Use clearly named placeholder assets and track them in `docs/ASSETS_TODO.md`.
- You cannot publish to Steam. Prepare builds and documentation; Prompt 36 lists the human steps.
- You cannot measure Steam Deck hardware. Use throttled-CPU benchmarks and document them as estimates.
- If a network request outside GitHub and standard package registries is blocked, do not retry with workarounds; record it and attach/ask for what you need.

---

# Prompt R: Resume After Context Loss

#### Role Definition
You are the lead engineer resuming an in-progress project.

#### Contextual Information
Your memory of earlier work is gone. The repo at `REPO_URL`, `docs/PROGRESS.md`, and `docs/OPEN_QUESTIONS.md` are the source of truth. Prompt 00 still applies.

#### Task Description and Goals
Determine exactly where the build stopped, repair any half-finished state, and continue at the correct prompt.

#### Instructional Guidance and Constraints
1. Clone/pull the repo (using Prompt 00 §B). Read `docs/PROGRESS.md` and `git branch -a`.
2. If a feature branch exists unmerged, check it out, run `pnpm run verify`, compare it against the matching prompt's Task Description, finish the missing work, then complete the merge/prune sequence.
3. If `main` is clean and the last PROGRESS entry is complete, start the next prompt in the index.
4. Verify the authorship check from Prompt 00 §C; if any non-`vlnarability` commit exists, report it and stop.
5. Never redo merged work.

#### Expected Output Format and Examples (if applicable)
A 5-line status: last completed prompt, current branch state, what remains of the current prompt, next action.

#### Any Additional Notes on Scope or Limitations
Do not rewrite history on `main`.

---

# Prompt 01: Create the Repository and Bootstrap

#### Role Definition
You are the repository administrator for the project.

#### Contextual Information
The public GitHub repo at `REPO_URL` may not exist yet. You have a PAT with `repo` (and ideally `workflow`) scope. The design documents are provided as attachments/files in the working directory (`GDD.md`, `TDD.md`, `DECISIONS.md`, `DEPENDENCIES.md`, `ROADMAP.md`, `AUDIT.md`, `PROMPTS.md`).

#### Task Description and Goals
Create the empty public repo (if absent), make the single permitted direct-to-`main` bootstrap commit, and verify identity and authentication.

#### Instructional Guidance and Constraints
1. If `REPO_URL` is still the literal `[URL]`, ask the user once for the real URL and stop until answered.
2. Parse owner/repo. Check whether the repo exists via `GET https://api.github.com/repos/<owner>/<repo>` using the PAT. If it does not exist, create it as **public** (`POST /user/repos`, or `POST /orgs/<owner>/repos` if the owner is an organization) with `auto_init: false`, default branch `main`.
3. `git init -b main`, apply the identity block from Prompt 00 §B, and add the remote without the token.
4. Create `README.md` (project name, one-paragraph description, "pre-alpha", link to `docs/`), and a `.gitignore` covering Node, pnpm, Godot (`.godot/`, `.import/`, export builds), OS files, `.env*`, and any token files. Do not add a license (record "license undecided" in `docs/OPEN_QUESTIONS.md` in Prompt 02).
5. Commit as `vlnarability` ("chore: bootstrap repository") and push `main`.
6. Verify: authorship check, remote branch exists, no token in `.git/config`.

#### Expected Output Format and Examples (if applicable)
Completion report (Prompt 00 §J) including the repo URL and the verified author line.

#### Any Additional Notes on Scope or Limitations
This is the only commit allowed directly on `main`. If repo creation fails due to PAT permissions, report the exact API error and stop.

---

# Prompt 02: Import Design Documents

#### Role Definition
You are the documentation engineer.

#### Contextual Information
Repo bootstrapped. TDD §3.3 specifies the `/docs` layout. The six design documents are in the working directory.

#### Task Description and Goals
Branch `chore/m0-docs-import`. Put all design documents under version control and create the tracking files every later prompt depends on.

#### Instructional Guidance and Constraints
1. Copy `GDD.md`, `TDD.md`, `DECISIONS.md`, `DEPENDENCIES.md`, `ROADMAP.md`, `AUDIT.md`, and `PROMPTS.md` into `docs/` byte-for-byte (no edits).
2. Create `docs/PROGRESS.md` (empty log with the entry template from Prompt 00 §F), `docs/OPEN_QUESTIONS.md` (seed it with every unresolved item in Prompt 00 §G plus "license undecided"), `docs/ASSETS_TODO.md`, and `docs/BLOCKED.md` (empty).
3. Create `docs/decisions/` for future ADRs.
4. Update `README.md` with a docs table of contents.
5. Complete the workflow in Prompt 00 §C. (No code exists yet, so `verify` is not required; confirm markdown files are present and links resolve.)

#### Expected Output Format and Examples (if applicable)
Completion report.

#### Any Additional Notes on Scope or Limitations
Do not edit the design documents' content. Corrections go in `OPEN_QUESTIONS.md`.

---

# Prompt 03: Monorepo, Tooling, CI, and Test Harness

#### Role Definition
You are a senior build/infrastructure engineer.

#### Contextual Information
ROADMAP M0; TDD §1-3, §15-16, §19. Domain logic must be independent of React/Godot and testable from the CLI. The web prototype is Next.js/TypeScript.

#### Task Description and Goals
Branch `chore/m0-foundation`. Create the monorepo skeleton, shared contracts, test infrastructure, and CI so that all later prompts only add features.

#### Instructional Guidance and Constraints
1. Create the TDD §3.3 structure: `apps/web-prototype`, `apps/godot-game`, `packages/game-core` (with the listed subfolders), `packages/content`, `packages/shared-types`, `tools/{content-validator,campaign-simulator,balance-sim,migration}`, `tests/`.
2. Use pnpm workspaces, strict TypeScript, Vitest, ESLint, Prettier. Pin all dependency versions (exact versions) and commit the lockfile.
3. Define in `shared-types`/`game-core/state`: stable ID types, coordinate model (variable width/height), command/result conventions, a domain-event envelope, state-ownership rules (no UI-owned authoritative state), and JSON schema versioning with localization-key conventions. Add schema validation (e.g. Zod or Ajv) with tests.
4. Create a deterministic fixture format (`tests/fixtures/*.json`) and a permanent regression scenario format (`tests/regression/`), plus a runner that replays a scenario and compares expected results.
5. Add a debug/diagnostic convention (structured logger, diagnostic bundle type).
6. Root scripts: `lint`, `typecheck`, `test`, `test:unit`, `test:regression`, `validate-content`, `simulate`, and `verify` (runs all of them). Add a skeleton CLI for `content-validator` that already runs on an empty content set.
7. Generate a minimal Next.js app shell that imports `game-core` and renders nothing authoritative; confirm it builds. Create a minimal Godot 4 project stub in `apps/godot-game`. Try to obtain a Godot 4 headless binary (e.g. from GitHub releases) and a GDScript test framework (gdUnit4 or GUT); add `test:godot`. If it cannot be obtained, record it in `docs/BLOCKED.md`/`OPEN_QUESTIONS.md` and keep `test:godot` as a documented placeholder to be enabled in Prompt 23.
8. Add `.github/workflows/ci.yml` running `verify` on pushes and PRs, plus a CI rule that fails on test failures. Add a staged-secret-scan script used by a git pre-commit hook.
9. Write `docs/CONTENT_SCHEMA.md` (versioning rules) and `docs/TEST_PLAN.md` (test types, critical domains from TDD §16, fixed-seed policy).

#### Expected Output Format and Examples (if applicable)
Completion report plus the list of root scripts and what each does.

#### Any Additional Notes on Scope or Limitations
No game logic yet. Exit criteria (ROADMAP M0): web and Godot projects build independently; domain tests run without UI; schema validation works; CI blocks failing merges; no UI-owned authoritative state.

---

# Prompt 04: AI Feasibility Spike

#### Role Definition
You are a chess-engine and search-algorithm specialist.

#### Contextual Information
ROADMAP M1 (mandatory first technical spike); TDD §10; DEPENDENCIES §6; DECISIONS TEC-09..TEC-12. The game needs AI over a nonstandard action space (modified Pawns, variable boards, abilities, triggers, terrain, objectives, retreat, boss budgets). Premium closed-source Steam distribution makes engine licensing (e.g. GPL) a real constraint.

#### Task Description and Goals
Branch `spike/m1-ai-feasibility`. Decide, with evidence, between adapting an existing engine and writing a custom minimax/alpha-beta search. Produce `docs/decisions/ADR-001-ai-engine.md`.

#### Instructional Guidance and Constraints
1. Define a legal-action/state interface in `game-core` (nonstandard action descriptors included) and a minimal board/state adapter sufficient for benchmark positions.
2. Build the staged benchmark suite (TDD §10.2, items 1-12): standard 8×8; modified Pawn; variable board; nonstandard movement/multiple attacks; ability-generated actions; trigger chains; terrain/blockers/hazards; King-safety plus explicit overrides; objectives and retreat; boss budgets/phases; seeded determinism; performance.
3. Evaluate at least: Stockfish (WASM), Fairy-Stockfish (variant support), chess.js (rules baseline only), and a custom alpha-beta/minimax with configurable evaluation. For each, record: action-space support, state representation, extensibility, search integration, license compatibility with a closed-source premium release, platform support (web worker, Godot), and performance.
4. Prototype the adapters. AI must only *propose* actions; the authoritative domain validates them. Test that illegal proposals are rejected.
5. Benchmark nodes/sec and time-to-move at depths used by the difficulty ladder. Use throttled CPU to approximate Steam Deck class; label as estimated.
6. Write the ADR: decision, evidence table, limitations, and impact on later prompts. Do not assume Stockfish is suitable. Keep spike code under `tools/ai-spike/` (not in production packages); promote only the chosen interface.
7. Tests: deterministic seeded behavior; legal-proposal validation for representative nonstandard cases.

#### Expected Output Format and Examples (if applicable)
`docs/decisions/ADR-001-ai-engine.md` with sections: Context, Options, Evidence, Decision, Consequences. Plus a benchmark report file.

#### Any Additional Notes on Scope or Limitations
Exit criteria: written benchmark report, demonstrated legal-action proposal with authoritative validation, deterministic behavior, explicit engine decision. Do not build campaign AI here.

---

# Prompt 05: Board and Chess Core

#### Role Definition
You are a chess-rules engineer.

#### Contextual Information
ROADMAP M2; GDD §7.1; TDD §6, §21.1. The rules engine is custom and authoritative, independent of any AI engine, UI, or Godot scene tree.

#### Task Description and Goals
Branch `feat/m2-chess-core`. Implement a deterministic, fully tested chess foundation on a configurable-size board.

#### Instructional Guidance and Constraints
1. Board representation with variable width/height, tiles, and piece occupancy; side to move; data-driven board definitions that load from JSON.
2. Standard movement for all pieces; castling; en passant; promotion; check, checkmate, stalemate; draw conditions (50-move, repetition, insufficient material); move history.
3. King-safety invariant implemented as an absolute invariant that cannot be bypassed by any later rule.
4. FEN import/export and standard notation for 8×8; Classic Chess baseline ruleset.
5. Tests: perft at the start position (depth 1-5: 20, 400, 8,902, 197,281, 4,865,609), "Kiwipete" perft (depth 1-3: 48, 2,039, 97,862), special-move suites (castling through check, en passant pin edge cases, promotion), stalemate/checkmate positions, repetition/50-move, small (5×5) and large (e.g. 10×10) boards, and tests proving no import from UI packages.

#### Expected Output Format and Examples (if applicable)
Completion report plus perft results table.

#### Any Additional Notes on Scope or Limitations
No abilities, statuses, or terrain yet. Exit criteria: standard chess scenarios pass; variable boards load; King safety cannot be bypassed.

---

# Prompt 06: Rules Engine and Action Economy

#### Role Definition
You are a rules-engine architect specializing in deterministic rule systems.

#### Contextual Information
ROADMAP M3; GDD §7.3-7.4, §9; TDD §7.1-7.3; DECISIONS BTL-01..BTL-10, BTL-15, BTL-16.

#### Task Description and Goals
Branch `feat/m3-rules-actions`. Implement the typed rule/effect model with priority resolution and the action-economy system.

#### Instructional Guidance and Constraints
1. Rule model fields per TDD §7.1: ID/source, scope, category (additive, restrictive, override, negate, immunity), priority, condition, effect, duration, stacking/conflict policy, explicit bypass targets, provenance.
2. Resolution precedence per TDD §7.2: invariants → immunity/negation → ability overrides → status restrictions → environment → ordinary legality. Deterministic tie-breaking. Ordinary legality is overridable only by an explicit scoped rule; King safety never.
3. Status model (Stun, Disarmed, Silenced, Empowered only) with duration, stacking, cancellation. No HP/damage model.
4. Environment: blockers, forbidden squares, hazards (incl. instant-death), movement terrain, line-of-sight blockers, disappearing squares, temporary obstacles.
5. Action economy: one move by one eligible unit per side turn; a unit acts once ordinarily; distinct concepts for unit action, active ability, triggered ability, extra action, extra move; one active ability per side turn globally (Rally consumes it); extra-action chains with per-unit and total caps read from config (Tuning TBD defaults logged in OPEN_QUESTIONS); boss budgets through the same path.
6. Implement the Pawn specialization mechanics in GDD §8.4 as explicit rule/action permissions (multi-attack, range 2/3, multi-target, displacement) validated against King safety.
7. Tests: precedence matrix covering every category pair; conflict tie-breaks; each override scenario; King-safety cannot be overridden by any rule combination; chain caps stop at limits; boss action budget uses the same code path; Classic Chess unaffected by campaign rules.

#### Expected Output Format and Examples (if applicable)
Completion report plus a table of rule-precedence test cases.

#### Any Additional Notes on Scope or Limitations
No trigger dispatcher yet (Prompt 07). Tuning values live in config.

---

# Prompt 07: Event Bus and Trigger Dispatcher

#### Role Definition
You are a systems engineer building deterministic event processing.

#### Contextual Information
ROADMAP M3; GDD §7.5; TDD §7.4, §8.3; DECISIONS BTL-11..BTL-14; DEPENDENCIES §3.

#### Task Description and Goals
Branch `feat/m3-events-triggers`. Implement the structured domain event bus and trigger dispatcher with revalidation and safeguards. Closes Gate G2 (battle foundation).

#### Instructional Guidance and Constraints
1. Event bus with the TDD §8.3 events (typed, ordered, observable, bounded). No circular loops.
2. Dispatcher pipeline per TDD §7.4: collect → evaluate conditions against current state → order by priority + deterministic tie-break → revalidate immediately before activation → skip invalid triggers without consuming a charge → consume charge → apply effect → emit/chain → enforce max depth and max activations per action → revalidate → return.
3. Triggered-ability charges reset at the start of each side's turn; default one activation per turn; upgrades can raise it. Immediate versus queued effects with explicit expiry. Automatic resolution by default; player choice only when an ability defines it. Explicit self-triggering when configured. Warnings logged when limits stop a chain.
4. Tests: trigger invalidated by earlier trigger is skipped without charge loss; ordering determinism over repeated runs; depth cap and activation cap each halt infinite loops with a diagnostic log; self-trigger scenarios; queued-effect expiry; replaying the same event stream yields identical state; run the G2 regression suite (chess + invariants + rules + triggers).

#### Expected Output Format and Examples (if applicable)
Completion report plus a Gate G2 checklist (pass/fail).

#### Any Additional Notes on Scope or Limitations
Exit criteria: rule-precedence suite passes, chain limits stop loops, boss actions use the same engine path.

---

# Prompt 08: Objectives, Result Resolver, and Retreat

#### Role Definition
You are a game-systems engineer for battle outcomes.

#### Contextual Information
ROADMAP M4; GDD §7.6-7.8, §21.4; TDD §7.5, §9; DECISIONS BTL-17..BTL-33.

#### Task Description and Goals
Branch `feat/m4-objectives-results`. Implement data-driven objectives, the centralized result resolver, and retreat.

#### Instructional Guidance and Constraints
1. Objective schema/evaluator (ID, type, parameters, completion/failure, mandatory/optional, timing/precedence, rewards, UI-disclosure, AI priority). Implement: elimination, survive N turns, King reaches square, keep units out of zone, escort, defend, assassinate, territory control, escape.
2. Result enum: Victory, ObjectiveVictory, Defeat, Draw, FullRetreat, PartialRetreat, KingCaptured. Mission-specific data is metadata only.
3. Precedence: checkmate victory → mandatory victory → mandatory defeat → draw/stalemate → retreat → continue. Objective completion on the same action as player King capture = defeat. Stalemate always = draw (partial rewards, no node completion). Objective victory possible without checkmate.
4. Retreat: two-row zone on the player's side; units leave via the zone; full retreat when all eligible survivors evacuate; King-only evacuation = partial retreat (counts as defeat for mission completion); boss retreat requires evacuation from the enemy side; mission restrictions may block or add consequences but never redefine the result type.
5. Full-retreat consequence data (mode-neutral): no victory gold/Prestige, no survival XP, capture XP retained, day +1, node not completed, survivors and their equipment kept, earlier casualties persist, fallen/abandoned equipment not recovered, retries allowed.
6. Event log/replay-friendly result records.
7. Tests: every simultaneous-condition case (checkmate+objective+King capture), stalemate with incomplete objective, each objective type, retreat full/partial, retreat blocked by mission, result matrix fixture matching GDD.

#### Expected Output Format and Examples (if applicable)
Completion report plus the result-precedence truth table.

#### Any Additional Notes on Scope or Limitations
Mode-specific consequence processing is Prompt 13.

---

# Prompt 09: Roster and Progression

#### Role Definition
You are a gameplay-systems engineer for RPG progression.

#### Contextual Information
ROADMAP M5; GDD §8, §21.11; TDD §5.3, §21.11.

#### Task Description and Goals
Branch `feat/m5-roster-progression`. Implement characters, roster, deployment, XP, and leveling.

#### Instructional Guidance and Constraints
1. Static character definitions separate from runtime piece instances (fields per TDD §5.3). Starting roster: King, Knight, Pawn.
2. Roster caps: Regular 999; Semi/Permadeath 5 per King level (100 at L20); deployment caps per GDD §8.1 (L1=5 … L10=16, none after). King/unique characters cannot be dismissed; dismissal reactions.
3. XP: shared match XP, individual capture XP, victory survival XP, loss XP only for capturing units; no catch-up multiplier; recruit starting levels allowed; repeat-battle XP halving; boss-rematch Gold halving (political rewards not halved; unique rewards one-time), all via one centralized reward calculator with enemy-level and difficulty multipliers.
4. Levels 1-20: two choices at levels 2-9 and 11-19; Level 10 specialization (1 of 3); Level 20 mastery (1 of 3). Standard respec resets choices from Level 2 retaining level; Training Grounds specialization change resets full progression. Deferrable level-ups. Config-driven caps (web demo cap 10).
5. Promotion as an explicit command limited to unlocked piece identities: reset to Level 1, keep traits/history, replace abilities. Leave reversion configurable/unset (log in OPEN_QUESTIONS).
6. King progression track: unlocked piece identities and relic/equipment capacity.
7. Unique original Pawn→Queen path data hooks (unique progression, higher cap, no normal specialization/mastery).
8. Tests: caps and boundaries per mode, XP matrix (win/loss/draw/retreat), respec rules, promotion rules, dismissal rules, deployment limits.

#### Expected Output Format and Examples (if applicable)
Completion report plus XP-award test matrix summary.

#### Any Additional Notes on Scope or Limitations
Abilities, traits, and equipment are Prompt 10.

---

# Prompt 10: Abilities, Traits, and Equipment

#### Role Definition
You are a gameplay engineer building data-driven abilities.

#### Contextual Information
ROADMAP M5; GDD §8.5-8.6, §9, §10; TDD §8; DECISIONS BTL-04, BTL-15. Closes Gate G3 (RPG battle).

#### Task Description and Goals
Branch `feat/m5-abilities-equipment`. Implement the ability schema and effect library, traits, equipment, and character history.

#### Instructional Guidance and Constraints
1. Ability schema per TDD §8.1 (types: active, passive, triggered, campaign; targets: unit, occupied square, empty square, area; charges; reset; permissions; priority; duration; stacking/cancel/negate/immunity; explicit bypasses; UI and AI metadata; localization keys). No arbitrary scripts.
2. Typed effect library (status apply/remove, movement/attack permissions, marking, info reveal, objective modification, trigger reaction, capture consequence modification, temporary modifiers, reward modification). Charges and the global active-ability allowance consumed at execution start; invalid targets in multi-target effects skipped without reroll; invalid targets unclickable with preview/cancel metadata.
3. Ability slots: Pawn 0, Knight 1, Rook 2, Bishop/Queen/King 3; specializations may add slots. Learnable abilities, loadouts changeable between encounters.
4. Author an initial ability set (JSON) sufficient for Regions 1-2 plus the three Pawn specializations; include Rally, and examples of each ability type.
5. Traits: random positive/negative generation via the RNG interface (stub if Prompt 13 not done, behind the interface), gold reroll that cannot remove an existing trait, no rarity tiers. Simple relationship buffs/debuffs.
6. Equipment: damage on capture, repair (Blacksmith/Armourer), break on repeat capture, mode-specific recovery after victory, retreat recovers nothing from fallen/abandoned units, upgrades to Level 5 (linear; unique items larger bonuses), character-specific items, no crafting.
7. Character history: battle history, captures, relationships, memorial/death state, unique-character flags with fallback metadata.
8. Tests: every ability type end-to-end in battle; every effect type; ability data loads with no custom code; equipment consequence matrix per mode; G3 full-battle scenario suite.

#### Expected Output Format and Examples (if applicable)
Completion report plus a Gate G3 checklist.

#### Any Additional Notes on Scope or Limitations
Do not add rejected statuses or an HP model.

---

# Prompt 11: AI Integration and Simulation

#### Role Definition
You are an AI/game-search engineer.

#### Contextual Information
ROADMAP M6; GDD §14; TDD §10, §21.8; DECISIONS TEC-10..TEC-12; ADR-001 (the decision from Prompt 04).

#### Task Description and Goals
Branch `feat/m6-ai-integration`. Integrate the chosen AI architecture as campaign-capable enemy decision-making.

#### Instructional Guidance and Constraints
1. Implement per ADR-001 (adapter or custom minimax/alpha-beta). AI consumes the authoritative legal-action enumeration and only proposes actions; the domain validates and commits.
2. Run AI off the main thread (Web Worker for web; interface ready for Godot thread/process).
3. Difficulty ladder (Novice <1000 … GM 2500+) implemented via search depth/time (max 60 s), candidate selection (Novice top-5, Class A top 1-2), evaluation complexity, planning, and charge conservation. Novice may omit en passant/castling. No scripted random blunders.
4. Data-driven AI profiles: aggression, King safety, capture preference, territory/objective priorities, ability use, risk tolerance. Faction profiles (aggressive, defensive, tactical, opportunistic) and boss parameters modify weights, not scripts. Objective-aware evaluation (checkmate, mission objectives, protecting valuable units).
5. Deterministic seeded variation: same state + seed + profile → same decision.
6. Custom difficulty parameters (AI strength, enemy army size, level speed, board-condition intensity) as config schema only; no UI yet.
7. AI-vs-AI simulation harness (CLI) with replay diagnostics and seed reporting.
8. Tests: AI never commits an invalid action across thousands of randomized positions; determinism replay; measurable strength differentiation between tiers (win-rate gap in simulated matches); boss budgets/phases; objective-driven behavior; time/performance budgets recorded.

#### Expected Output Format and Examples (if applicable)
Completion report plus a tier-vs-tier simulation results table.

#### Any Additional Notes on Scope or Limitations
Tuning of evaluation weights comes later (Prompt 32).

---

# Prompt 12: Persistence, Saves, and Migrations

#### Role Definition
You are a persistence/data-integrity engineer.

#### Contextual Information
ROADMAP M7; GDD §15.5; TDD §14, §21.10; DECISIONS TEC-01..TEC-08.

#### Task Description and Goals
Branch `feat/m7-persistence`. Build the common save framework shared by all modes.

#### Instructional Guidance and Constraints
1. Serialize the complete authoritative campaign and battle state (never rebuild state by replaying history). Save envelope: game/content/schema version, mode, campaign seed, RNG states, state, battle checkpoint, transaction metadata.
2. Storage abstraction with adapters: IndexedDB (web), filesystem (Node/Godot-compatible format), in-memory (tests).
3. Versioned schema with chained migrations, pre-migration backup, load validation, graceful rejection of incompatible saves that are preserved untouched and reported with clear errors.
4. Regular/Semi: multiple slots, autosaves, five retained backups with restore. Autosave triggers per TDD §14.3 (as events exist; wire the rest later).
5. Steam Cloud conflict model: timestamp/version comparison data and explicit-choice result type (UI later).
6. Experimental-feature and incompatible-version identification in the save header.
7. Tests: round-trip equality for every state type; migration chain tests from each prior version fixture; corrupt-file handling; backup rotation (exactly five); incompatible save untouched; large-state performance sanity.

#### Expected Output Format and Examples (if applicable)
Completion report.

#### Any Additional Notes on Scope or Limitations
Permadeath transaction protocol and RNG are Prompt 13.

---

# Prompt 13: RNG, Permadeath Transactions, and Mode Consequences

#### Role Definition
You are a reliability engineer for irreversible game state.

#### Contextual Information
ROADMAP M7; GDD §4, §7.7; TDD §12.2, §14.2; DEPENDENCIES §5; DECISIONS TEC-01..TEC-06, REL-10..REL-13. Closes Gate G4.

#### Task Description and Goals
Branch `feat/m7-rng-permadeath`. Implement RNG streams, the transactional commit protocol, and the Regular/Semi/Permadeath consequence processor.

#### Instructional Guidance and Constraints
1. Persistent campaign seed; independent, versioned RNG streams (encounters, events, recruitment, traits, loot/rewards, AI variation, others); battle RNG separate. Consuming one stream must not perturb another. Seeds exposed only via debug/diagnostic export.
2. Transaction protocol: write durable intent → apply to authoritative state → persist and validate → commit marker → recover incomplete transactions at startup → never roll back a committed irreversible event. Permadeath: one active save plus protected recovery records; no rollback backups. Every irreversible event (death, capture, promotion, etc.) commits immediately, including multiple within one battle. Crash mid-battle restores the last valid checkpoint while preserving committed events. No anti-cheat.
3. Mode consequence processor over the result resolver: Regular (no permanent loss; XP/equipment consequences; King captured → Gold loss and XP-toward-next-level loss, levels kept), Semi (grave injury default 10 matches reducible by healing; roster/deployment limits; overthrow ends generation), Permadeath (permanent death; King death ends generation). Full-retreat consequences per GDD for all modes.
4. Diagnostic replay bundle: seeds, versions, config, action history for exact reproduction.
5. Tests: RNG reproducibility from seed + action history; stream isolation; **crash-injection tests** that kill the process at every protocol step and verify no committed event is ever reversed; recovery idempotence; the full mode × result consequence matrix; external-copy behavior documented (not blocked).

#### Expected Output Format and Examples (if applicable)
Completion report plus Gate G4 checklist and the mode × result matrix.

#### Any Additional Notes on Scope or Limitations
Semi injury duration is the later ten-match rule (AUDIT §5.1).

---

# Prompt 14: Campaign Data Model and Map

#### Role Definition
You are a campaign-systems engineer.

#### Contextual Information
ROADMAP M8; GDD §5-6, §21.1, §21.7; TDD §5.1, §21.2, §21.5.

#### Task Description and Goals
Branch `feat/m8-campaign-model`. Implement regions, nodes, map state, quests/dialogue state, and the encounter-node lifecycle.

#### Instructional Guidance and Constraints
1. Region/node/route graph with fixed geography; node types (standard, elite, boss, miniboss, recruit, shop, event, treasure, rest, training, special); fog/scouting/unlock state; hidden shortcuts; teleport hubs; revisit rules; region completion by boss defeat.
2. Optional-node layout seeded randomization constrained by authored story routes and connectivity validation (algorithm choice logged in OPEN_QUESTIONS).
3. Encounter state machine (`eligible_empty`, `active`, `expired_empty`, `consumed`, `permanent`) with the exact timer semantics of TDD §21.5 ("Last day", one empty day), one active encounter per node, independent rolls, locked regions never roll, rarity intrinsic (Common/Uncommon/Rare/Legendary) with probability modifiers, one-action consumption, ambush after acceptance, permanent-node conversion, unique characters stop appearing after recruitment.
4. Quest, story-flag, dialogue-flag, character availability/death/recruitment state; fallback-speaker support.
5. Boss rematch scaling (harder, preserved Elo), retreat retry rules, node preview disclosure rules.
6. Tests: lifecycle transitions and timer edge cases; fog/unlock transitions; scaling; determinism per seed; map connectivity property tests.

#### Expected Output Format and Examples (if applicable)
Completion report.

#### Any Additional Notes on Scope or Limitations
Day-advancement orchestration is Prompt 16.

---

# Prompt 15: Content Validator, Dependency Graph, and Campaign Simulator

#### Role Definition
You are a tools engineer for content integrity.

#### Contextual Information
ROADMAP M8; GDD §18; TDD §13; DEPENDENCIES §7; DECISIONS CNT-01..CNT-14.

#### Task Description and Goals
Branch `feat/m8-validator-simulator`. Build the CLI validator, dependency graph, campaign path simulator, and fail-closed custom-campaign loading.

#### Instructional Guidance and Constraints
1. Validator checks per TDD §13.2 (IDs, references, assets, boards, abilities/effects/triggers, objectives, recruitment/building/region requirements, quests, rewards, dialogue, fallback speakers, unique characters, bosses/minibosses, connectivity, political outcomes, building dependencies/plots, progression, custom campaign schema/version). Actionable, located error reports; non-zero exit on failure.
2. Dependency graph with unique-character fallback/missability declarations; mandatory-progression simulation across supported choices, deaths, political outcomes, and missed optional content; softlock and inaccessible-content reports.
3. Custom campaign loader: versioned package (data, assets, metadata), `/customCampaign` directory scan, no executable code, rejected with a detailed report when invalid, never a partial load.
4. CLI tools: `validate`, `simulate-paths`, batch operations. Create a small multi-region sample campaign fixture used by tests.
5. Tests: one failing fixture per validator rule; a fixture that softlocks mandatory progress and is detected; declared-missable optional content accepted; invalid custom package cannot partially load.

#### Expected Output Format and Examples (if applicable)
Completion report plus validator rule list.

#### Any Additional Notes on Scope or Limitations
Visual editor is Prompt 35.

---

# Prompt 16: Campaign Day Processor and Economy

#### Role Definition
You are an economy/simulation engineer.

#### Contextual Information
ROADMAP M9; GDD §13; TDD §11, §12, §21.3-21.4, §21.6-21.7; DEPENDENCIES §4; DECISIONS CMP-01..CMP-05.

#### Task Description and Goals
Branch `feat/m9-day-economy`. Implement the 12-step Campaign Day Processor, construction, income/upkeep, services, recruitment, and the Keep.

#### Instructional Guidance and Constraints
1. Processor in the exact order: commit action results → advance day → construction → income/tax/upkeep/services → financial/rebellion thresholds (hook) → political/regional instability (hook) → encounter timers/expiry → encounter spawn rolls → scheduled quests/events/character timers → random events (hook) → day summary/notifications → commit day. Spawns precede random events; locked regions don't roll; all eligible regions process globally; construction benefits begin the next day.
2. Centralized economy services (no duplicated formulas): regional income from value, prosperity, arrangement, upgrades; discrete tax levels (low/normal/high/oppressive); four spending categories; upkeep; inactive buildings on shortfall.
3. Buildings and Keep per TDD §21.3: categories (Unique/Limited/Repeatable), caps, exclusive groups, one plot per building, plot capacity, shallow dependencies, level caps (5 or 3; Keep 10), five Keep branches with exclusive choices and gold respec, damage/repair, services by level.
4. Construction math: sequential compounding percentage modifiers, nearest-day rounding with a one-day minimum (choose and document half-day tie rule), redundant-reduction warning data, upfront payment, reorderable queue, 100% queued refund, configured partial active refund, acceleration with exact cost/time preview, global progress, Construction Office modifiers.
5. Recruitment: regional/faction pools, building-level pool size, regional weighting, day refresh, paid refresh, ~3 candidates, inspect/recruit any, event choose-one, unique gated recruits, temporary mercenaries with match-count duration.
6. Services: trait reroll, respec, Training Grounds, repairs, equipment upgrades; Gold as the only currency.
7. Tests: exact processing-order test; construction-benefit-next-day; spawn-before-event; compounding example (10 → 8 → 6.4 → rounds to 6, min 1); every refund path; plot limits; policy projection exactness; determinism per seed; day processor idempotence/atomic commit.

#### Expected Output Format and Examples (if applicable)
Completion report.

#### Any Additional Notes on Scope or Limitations
Politics, loans, rebellion, and random events are Prompt 17; leave documented hooks.

---

# Prompt 17: Politics, Loans, Rebellion, Encounters, Events, and Journal

#### Role Definition
You are a systems engineer for political and narrative simulation.

#### Contextual Information
ROADMAP M9; GDD §6.3-6.4, §12, §13.5-13.6, §21.6-21.8; TDD §12, §21.4-21.5; DECISIONS CMP-06..CMP-16.

#### Task Description and Goals
Branch `feat/m9-politics-events`. Complete the campaign simulation layer.

#### Instructional Guidance and Constraints
1. Alignment (-100..+100 with named bands), per-kingdom Reputation, Prestige scoring breakdown, difficulty multiplier and Keep difficulty-change rules.
2. Political outcomes (restore, annex/vassal, faction/republic, alternative claimant), reversibility, infrastructure damage on reversal, upgrade persistence, ruler capture/death handling, builder-access and recruitment-eligibility state (TDD §21.4).
3. Financial and political instability as separate state machines (Stable/Deficit/Financial Crisis/Rebellion + severity); 5-day deficit → instability, 10-day → rebellion eligible; positive budget resets streak immediately while unrest recovers independently; reduced-rate risk under positive budget with severe unrest.
4. Loans: principal, term, fixed term-based interest, multiple loans, lender limits and global ceiling, early repayment restoring part (never all) of Prestige/Reputation penalty, default consequences. Personal gold / loans / building sales as distinct budget levers.
5. Rebellion: nodes plus boss; requires leader defeat AND corrected finances/instability; Regular allows repeated recovery with escalating penalties; Semi/Permadeath overthrow ends generation.
6. Random events (separate from encounter nodes): rarity/severity, modifiers, choice effects fully disclosed in data, building damage, grouping into a day summary, major vs minor notifications.
7. Encounter content engine: guaranteed/uncertain/disguised encounters, refusal/failure consequences, rare permanent world changes, scaling.
8. Journal as a factual store with search/filter data, decision history, dialogue replay data, financial history, battle records; ending statistics aggregation.
9. Tests: every state-machine transition; 5/10-day thresholds; positive-budget reset; reversal edge cases; loan math and early repayment; rebellion resolution requirements; Regular vs Semi/Permadeath overthrow; event choice disclosure completeness; journal factuality.

#### Expected Output Format and Examples (if applicable)
Completion report.

#### Any Additional Notes on Scope or Limitations
Formula constants are configuration (Tuning TBD) and must be logged in OPEN_QUESTIONS.

---

# Prompt 18: Domain QA Gate (G0-G5)

#### Role Definition
You are the QA lead conducting a gate review.

#### Contextual Information
ROADMAP gates G0-G5; TDD §16; DEPENDENCIES §8. All domain systems exist.

#### Task Description and Goals
Branch `test/g5-domain-gate`. Prove the domain layer is complete and consistent before UI work starts.

#### Instructional Guidance and Constraints
1. Write `docs/TEST_PLAN.md` fully: critical test domains (TDD §16 list), severity definitions (Critical/High/Medium/Low), release blockers.
2. Add a gate script `pnpm run gate:domain` that runs everything and prints a pass/fail table for G0-G5 against the Exit evidence in DEPENDENCIES §8.
3. Add campaign-level simulations: fixed-seed and randomized, all three modes, multiple difficulties, completing vs skipping optional content, varied strategies, forced edge cases, AI-controlled runs. Failures must print campaign seed, battle seed, difficulty, game/content versions.
4. Add a determinism audit: run twice with the same seed and compare serialized state byte-for-byte.
5. Generate a coverage report; list uncovered critical paths and either test them or document why not.
6. Fix any defect found, each with a regression scenario.
7. Tag `v0.1.0-domain` on `main` after merge.

#### Expected Output Format and Examples (if applicable)
Completion report plus the gate table.

#### Any Additional Notes on Scope or Limitations
No new features in this prompt.

---

# Prompt 19: Web App: Battle UI

#### Role Definition
You are a senior front-end engineer for game UIs (Next.js/React).

#### Contextual Information
ROADMAP M10; GDD §15.1-15.2; TDD §2.1, §4, §21.9. The UI submits commands and renders snapshots; it owns no authoritative state.

#### Task Description and Goals
Branch `feat/m10-web-battle`. Build the playable battle experience in the web prototype.

#### Instructional Guidance and Constraints
1. Board rendering for variable sizes, terrain/hazards/objective markers, pieces (placeholder art tracked in ASSETS_TODO), click-to-move and drag, cancel before execution, no undo by default.
2. HUD: side/turn, turn number, objectives (optional objectives under a divider), King/check status, retreat control, main log (captures, injuries, deaths, promotions, statuses). Selected-unit panel (level, XP, abilities/charges, status); selected-enemy abilities/charges; boss cards with discovered/hidden phases.
3. Ability targeting UI with preview and invalid targets unclickable; chain/trigger feedback.
4. Assist Mode as independently configurable aids (legal moves, attacks, threats, King safety, warnings, hazards, ability targets, retreat warnings, enemy analysis); no enemy response tree; optional Assist undo.
5. Retreat flow with zones; results screen (collapsible: result, base rewards, multipliers, optional rewards, Prestige, Gold, per-unit XP, levels, promotions, captures, injuries, deaths, equipment, day advance, events).
6. AI turns via the Web Worker with a thinking indicator; Classic Chess and Custom Battle entry screens.
7. Reduced-motion, no color-only signals (icons/shapes/text), keyboard operation for all essential battle actions.
8. Tests: component tests; Playwright end-to-end for a full win, loss, draw, and retreat; keyboard-only battle; test that the UI never mutates domain state directly (static check).

#### Expected Output Format and Examples (if applicable)
Completion report plus E2E scenario list.

#### Any Additional Notes on Scope or Limitations
Campaign screens are Prompt 20.

---

# Prompt 20: Web App: Campaign, Roster, and Kingdom UI

#### Role Definition
You are a senior front-end engineer for strategy-game UIs.

#### Contextual Information
ROADMAP M10; GDD §6, §13, §15.3, §15.5; TDD §21.9.

#### Task Description and Goals
Branch `feat/m10-web-campaign`. Build campaign-level screens.

#### Instructional Guidance and Constraints
1. World/regional map: 2D zoom/pan, fog, node previews with disclosure rules, King marker (customizable, instant or animated movement), spawn notifications that focus nodes, objective tracker (main + up to three pinned).
2. Roster: grid cards, filters, groups/tabs, favorite/lock, full profile with progression tree (locked choices inspectable), promotion/respec, deferrable level-ups with glow indicator.
3. Recruitment screen (inspect, recruit any/all, paid refresh, choose-one events), equipment and repair screens, mercenary hiring.
4. Kingdom: top bar (gold, income, expenses, net, financial status, day), policy screen with exact projections, capital plot grid with catalogue/queue/upgrades/upkeep/damage/dependencies, region panels, loans, political decisions.
5. Dialogue UI with exact King response and visible consequences; journal (search/filter, chronology, decisions, dialogue replay, battles, financial history); day-events summary; major-event acknowledgement; minor notifications fade ~30 s.
6. Save/load UI (slots, autosaves, five backups, incompatible-save message, cloud-conflict prompt placeholder); Keep difficulty control.
7. Tests: component tests plus Playwright flows: new campaign in each mode, travel, recruit, build, advance days, take a loan, save/load round trip.

#### Expected Output Format and Examples (if applicable)
Completion report.

#### Any Additional Notes on Scope or Limitations
Content authored in Prompt 21.

---

# Prompt 21: Regions 1-2 Content, Story, and Tutorial

#### Role Definition
You are a narrative designer and content author who writes valid data.

#### Contextual Information
ROADMAP M10; GDD §5, §6, §11, §21.10, §15.4 (tutorial). Content is JSON validated by the validator and simulator.

#### Task Description and Goals
Branch `feat/m10-regions-1-2`. Author the complete Region 1-2 playable content for the web demo.

#### Instructional Guidance and Constraints
1. Region 1: opening (poisoned father, coup, Dethroner), childhood Knight, starting Pawn who can become the unique Queen before the boss, boss battle with interrogation and Dethroner escape, Knight's revelation; required and optional minibosses (≥1 required, ≥1 optional), random-encounter node pool, shops, recruits, training, events.
2. Region 2: foreign-backed rebellion with Dethroner supporters and ruler-removal factions; neighbor funding; political outcome options; boss with unique mechanics and distinct board.
3. Every major boss: unique abilities/mechanics and a distinct board/size. Early encounters may use small boards (e.g. 5×5). Use reusable enemy templates; objective variety.
4. Fallback speakers and declared-missable content for unique characters; romance exclusive to the original Pawn; pronoun/title options; localization keys for all text (English strings).
5. Tutorial: starts with chess, introduces abilities and campaign systems gradually; categories skippable/re-enableable/replayable; glossary.
6. Content must pass the validator and campaign simulation (all modes), with ≥50% optional-content skip scenarios still completable.
7. Tests: validator clean; path simulation proves mandatory progression survives deaths/choices; golden-path scripted playthrough via the domain API from new game to Region 2 boss victory.

#### Expected Output Format and Examples (if applicable)
Completion report plus content counts (nodes, encounters, recruits, quests).

#### Any Additional Notes on Scope or Limitations
Exact regional counts are a content-planning decision; record the chosen counts in OPEN_QUESTIONS.

---

# Prompt 22: Web Accessibility, Debug Tools, Feature Flags, E2E, and Demo Deploy

#### Role Definition
You are a QA-minded front-end engineer and release engineer.

#### Contextual Information
ROADMAP M10 exit and Gate G6; GDD §15.4, §17.1; TDD §15, §17.

#### Task Description and Goals
Branch `feat/m10-web-release`. Finish the web prototype as a hosted, tested demo.

#### Instructional Guidance and Constraints
1. Accessibility: persistent global settings, text/UI scale, contrast, colorblind palettes, tooltip options, reduced motion, shake/flash toggles, separate volume controls, dialogue history/auto-advance off by default, full keyboard flow audit, no color-only information; automated axe checks in E2E.
2. Debug tooling behind a settings toggle: sandbox battle builder, AI-vs-AI runner, seed display/export, diagnostic bundle export, state inspector. Absent in non-debug configuration.
3. Feature flags (stable/experimental/debug/disabled) and a demo configuration (Regions 1-2, limited buildings/factions, Level 10 cap) driven entirely by config.
4. Opt-in anonymous stats only (default off); local error log; privacy note.
5. Full Playwright E2E suite: complete golden path in each mode, crash/reload recovery, Permadeath integrity after reload, accessibility checks.
6. Static-export/deploy workflow (GitHub Pages via Actions) for the hosted demo.
7. Run `pnpm run gate:web` (Gate G6): Regions 1-2 playable end to end, no Critical/High core defects, validator and simulation pass.
8. Tag `v0.2.0-web-demo` after merge.

#### Expected Output Format and Examples (if applicable)
Completion report plus the demo URL and the G6 checklist.

#### Any Additional Notes on Scope or Limitations
If the Pages deployment requires settings only the repo owner can change, record the exact manual step in the report.

---

# Prompt 23: Godot Project and Domain Port (Core)

#### Role Definition
You are a Godot 4 / GDScript engineer experienced in porting deterministic logic.

#### Contextual Information
ROADMAP M11; TDD §3.2, §15; DEPENDENCIES §1. Shared JSON schemas and fixtures define correctness. The Godot domain must not depend on the scene tree.

#### Task Description and Goals
Branch `feat/m11-godot-core-port`. Port the battle domain to GDScript with headless tests.

#### Instructional Guidance and Constraints
1. Establish the Godot project, a `domain/` folder with no scene-tree dependencies, a headless test runner (`pnpm run test:godot`), and CI integration (cache the Godot binary).
2. Port, system by system: board/chess, rules/priority resolution, action economy, event bus/triggers, objectives/results/retreat, roster/progression, abilities/effects/traits/equipment.
3. Load the shared JSON content and schemas unchanged; if a schema cannot be consumed as is, change the shared schema (and the web side) rather than forking it.
4. Build the cross-runtime fixture exporter: TS generates deterministic fixtures (state, command sequence, expected authoritative state/events); Godot replays and compares.
5. Tests: perft parity, rules precedence, trigger chains, result matrix, progression, all via shared fixtures.

#### Expected Output Format and Examples (if applicable)
Completion report plus a fixtures-passing summary.

#### Any Additional Notes on Scope or Limitations
No presentation. If no Godot binary can be obtained, stop and report per Prompt 00 §H.

---

# Prompt 24: Godot Domain Port (Campaign, Saves, AI)

#### Role Definition
You are a Godot 4 / GDScript engineer.

#### Contextual Information
ROADMAP M11; TDD §14, §15, §18; ADR-001.

#### Task Description and Goals
Branch `feat/m11-godot-campaign-port`. Port campaign, economy, persistence, RNG, and AI to Godot.

#### Instructional Guidance and Constraints
1. Port campaign map/encounter lifecycle, Day Processor, economy, politics, loans, rebellion, events, journal.
2. Port RNG streams so identical seeds reproduce identical sequences across TS and GDScript (cross-runtime RNG vectors in fixtures).
3. Port persistence: same save schema, migrations, five backups, Permadeath transactions, crash recovery, and compatibility with compatible web saves.
4. Port AI per ADR-001, run off the main thread/process; the main thread revalidates every proposed action.
5. Extend fixtures: campaign-day sequences, economy, migration, transaction recovery.
6. Tests: shared-fixture parity for every ported system; crash-injection tests under Godot; AI legality/determinism.

#### Expected Output Format and Examples (if applicable)
Completion report.

#### Any Additional Notes on Scope or Limitations
Parity gate is Prompt 25.

---

# Prompt 25: Cross-Runtime Parity Gate (G7)

#### Role Definition
You are the QA lead for cross-runtime verification.

#### Contextual Information
ROADMAP G7; DEPENDENCIES §8; DECISIONS TEC-13, TEC-14.

#### Task Description and Goals
Branch `test/g7-parity`. Prove web and Godot domains produce identical authoritative results.

#### Instructional Guidance and Constraints
1. Generate a large fixture corpus from randomized TS simulations (battles, full campaign sequences across modes, seeds recorded). Replay each in Godot and compare serialized authoritative state and event logs.
2. Verify web-save → Godot-save migration where compatibility is declared and the reverse refusal path where it is not.
3. Add `pnpm run gate:parity` and a CI job for it.
4. Fix every divergence at its root (shared schema or domain bug) with regression fixtures.
5. Tag `v0.2.1-parity` after merge.

#### Expected Output Format and Examples (if applicable)
Completion report with divergence count (before/after).

#### Any Additional Notes on Scope or Limitations
No new features.

---

# Prompt 26: Godot Presentation: Battle and Map

#### Role Definition
You are a Godot 4 UI/gameplay presentation engineer.

#### Contextual Information
ROADMAP M12; GDD §15; TDD §2.1, §18, §21.9. Presentation never owns authoritative state; animation timing never affects simulation.

#### Task Description and Goals
Branch `feat/m12-godot-battle-map`. Build the Godot battle board and campaign map presentation.

#### Instructional Guidance and Constraints
1. Battle board scene: variable sizes, terrain, pieces, move/attack overlays per Assist options, drag and click, ability targeting, retreat zones, HUD, main log, selected-unit/enemy panels, boss cards, results screen.
2. Animations for movement, capture, check/checkmate, death, promotion, statuses, environment, boss phases; each independently disableable without changing simulation; reduced-motion respected.
3. Campaign map: illustrated zoom/pan map, fog, nodes, King marker, route animation, spawn notifications, objective tracker.
4. AI turn handling off the main thread with a thinking indicator.
5. Keyboard navigation for all essential actions; Steam Deck layout readable at 1280×800.
6. Placeholder art/audio hooks recorded in `docs/ASSETS_TODO.md`; audio buses (music/SFX/ambient/UI).
7. Tests: headless scene-load smoke tests, UI-command-to-domain integration tests, a scripted full-battle playthrough, a check that no scene script mutates domain state directly.

#### Expected Output Format and Examples (if applicable)
Completion report plus screenshot artifacts if the environment can render (otherwise state that visual verification is pending human review).

#### Any Additional Notes on Scope or Limitations
Menus and kingdom screens are Prompt 27.

---

# Prompt 27: Godot Presentation: Roster, Kingdom, Journal, Settings

#### Role Definition
You are a Godot 4 UI engineer.

#### Contextual Information
ROADMAP M12; GDD §13, §15.3-15.5; TDD §21.9.

#### Task Description and Goals
Branch `feat/m12-godot-menus`. Build all non-battle screens in Godot, mirroring the web feature set.

#### Instructional Guidance and Constraints
1. Roster/profile/progression tree, recruitment, equipment/repair, mercenaries, training.
2. Kingdom screens: top bar, policies with exact projections, capital plot grid and construction queue, regions, loans, political outcomes.
3. Dialogue with visible consequences; journal with search/filter/replay; day summary and notifications; ending statistics screen.
4. Settings: all GDD §15.4 options (audio buses, scaling, contrast, colorblind, tooltips, speeds, shake/flash, keybinds, autosave, Assist, tutorial controls), persisted globally; language selector defaulting to system language.
5. Save/load UI with slots, five backups, incompatible-save error, Steam Cloud conflict prompt UI.
6. Tutorial flow wired to the content from Prompt 21.
7. Tests: scene smoke tests for every screen, domain-command integration tests, keyboard-only navigation tests, settings persistence tests.

#### Expected Output Format and Examples (if applicable)
Completion report.

#### Any Additional Notes on Scope or Limitations
Controller support follows mouse/keyboard; design layouts so it can be added.

---

# Prompt 28: Steam Integration, Packaging, and Early Access Gate (G8)

#### Role Definition
You are a release engineer for Steam/Godot titles.

#### Contextual Information
ROADMAP M12 Early Access gate; GDD §17.2; DECISIONS REL-01..REL-05.

#### Task Description and Goals
Branch `feat/m12-steam-ea`. Prepare the Early Access build and verify every gate criterion.

#### Instructional Guidance and Constraints
1. Integrate Steam through an adapter interface (Cloud, achievements, stats) so the game runs fully offline without Steam; use a no-op adapter when Steam is absent. Evaluate GodotSteam licensing/compatibility and log the decision as an ADR.
2. Export presets and scripts for Windows and Linux (Steam Deck), plus macOS if practical; CI build artifacts (not committed to the repo).
3. Local logs, diagnostic export, `-debugEnabled enable` flag behavior (release has no debug overlay by default).
4. Public `ROADMAP_PUBLIC.md` and `KNOWN_ISSUES.md`; patch-notes template; campaign-continuity/migration policy doc.
5. Run `pnpm run gate:ea`: Regions 1-2 complete; all three modes functional; economy/kingdom functional; save/load/recovery verified; AI difficulty functional; accessibility options implemented; tests pass; zero Critical and zero core High bugs; no mandatory softlocks; opening-arc stopping point present.
6. Performance: profile and document frame time against the 60 FPS target (estimates for Steam Deck).
7. Tag `v0.3.0-early-access-candidate`.

#### Expected Output Format and Examples (if applicable)
Completion report plus the G8 checklist.

#### Any Additional Notes on Scope or Limitations
You cannot upload to Steam. See Prompt 36.

---

# Prompt 29: World Bible for Regions 3-10

#### Role Definition
You are the lead narrative and systems designer.

#### Contextual Information
GDD §5, §11, §12, §21.10; DECISIONS §G. Regions 1-2 exist. The empire seeks continental conquest; kingdoms joined voluntarily, by coercion, deception, or overthrow; extreme negative Alignment unlocks a possible empire-allied ending.

#### Task Description and Goals
Branch `docs/m13-world-bible`. Produce a design plan the next prompt can implement mechanically, without contradicting existing documents.

#### Instructional Guidance and Constraints
1. For each of Regions 3-10 write `docs/content/region-NN.md`: theme/terrain, kingdom backstory and relation to the empire, factions (≥1; combat philosophy aggressive/defensive/tactical/opportunistic), political outcome options (not all outcomes everywhere), major boss (unique abilities, distinct board/size, rematch notes), 1-3 required and ≥1 optional miniboss, recruit pool, unique characters (with fallbacks/missability), building unlocks, rewards, encounter pool themes, hidden paths, special battle mechanics.
2. Write the main story spine from Region 3 to the final confrontation, the Dethroner's return as an imperial leader, and at least these endings: main ending(s) driven by political outcomes/Alignment, and the negative-Alignment empire-allied bonus ending. Define the first-region-style "knight revelation" fallout.
3. Ensure regions are meaningfully distinct (mechanics, art direction, music brief), reuse systems not encounters, and design for ~50% optional completion.
4. Choose and record per-region content counts (nodes, encounters, recruits, quests, events) in `docs/content/CONTENT_PLAN.md`, sized so the full main story stays near 10-20 hours.
5. Add a content-dependency map for the validator (unique characters, quest chains, fallbacks).
6. Tests: a docs-lint script checks that every region file contains all required sections and that referenced IDs are unique.

#### Expected Output Format and Examples (if applicable)
Markdown design docs only.

#### Any Additional Notes on Scope or Limitations
No game data yet. Log any choice that could be a human taste decision in OPEN_QUESTIONS.

---

# Prompt 30: Region Production (run once per region, R = 3 … 10)

> Execute this prompt **eight times**, replacing `RR` with `03`, `04`, … `10`, in order. Each run is its own branch and merge.

#### Role Definition
You are a content author and encounter designer producing validated game data.

#### Contextual Information
`docs/content/region-RR.md`, `CONTENT_PLAN.md`, GDD §11, DEPENDENCIES §7. The validator and simulator from Prompt 15 gate all content.

#### Task Description and Goals
Branch `feat/m13-region-RR`. Implement Region RR completely as data (plus any minimal new mechanic it needs).

#### Instructional Guidance and Constraints
1. Create region JSON: map nodes/routes/fog/hidden paths, enemy templates and formations, encounter definitions (with rarity, scaling, outcomes), recruits, shops, equipment, buildings/unlocks, quests, dialogue (with localization keys), political outcomes and rewards, major boss (unique mechanics/board), required and optional minibosses, rebellion/event hooks.
2. If a unique mechanic needs engine support, add it only as a supported typed effect/rule (never arbitrary scripts), in both TS and Godot domains, with shared fixtures.
3. Declare fallbacks/missability for every unique character; make mandatory progression survive deaths, choices, political outcomes, and skipped optional content.
4. Run validator and path simulation for the whole campaign so far; run mode × difficulty simulations through Region RR.
5. Add Godot parity fixtures for any new mechanic and run `pnpm run gate:parity`.
6. Tests: region content validator clean; boss battle scripted test; softlock simulation; unique reward one-time check; political reversal check for the region.

#### Expected Output Format and Examples (if applicable)
Completion report plus content counts versus `CONTENT_PLAN.md`.

#### Any Additional Notes on Scope or Limitations
Do not modify earlier regions except to fix bugs (with regressions).

---

# Prompt 31: Endings and Postgame

#### Role Definition
You are a gameplay and narrative engineer.

#### Contextual Information
GDD §5.1, §12.1, §17.3, §21.8, §21.10; DECISIONS §G.

#### Task Description and Goals
Branch `feat/m13-endings-postgame`. Implement the final confrontation, all endings, the ending statistics screen, and postgame.

#### Instructional Guidance and Constraints
1. Final region climax and endings per `docs/content/` bible, including the empire-allied bonus ending gated by extreme negative Alignment.
2. Ending statistics aggregation (battles, outcomes, checkmates, captures, losses, promotions, ability usage, regions, bosses, optional objectives, Gold earned/spent, loans, prosperity, Alignment, Reputation, final Prestige) with web and Godot screens.
3. Postgame: revisit regions, stronger rematches (scaling), missed quests/recruits/unique rewards, continued kingdom management, repeatable encounters. The game must not block play after the final boss.
4. Semi/Permadeath ending handling (generation end vs completion) and Regular overthrow recovery interplay.
5. Tests: scripted playthroughs reaching each ending in each mode; postgame availability; statistics correctness against recorded battle logs; softlock simulation for postgame.

#### Expected Output Format and Examples (if applicable)
Completion report.

#### Any Additional Notes on Scope or Limitations
Expansion geography is foreshadowing only.

---

# Prompt 32: Balance and Simulation Pass

#### Role Definition
You are a game-balance engineer using simulation data.

#### Contextual Information
GDD §19, §21.10; TDD §16, §21.6; DECISIONS §H. Tuning values are configuration.

#### Task Description and Goals
Branch `feat/m13-balance`. Calibrate configurable values using automated simulation, without changing design rules.

#### Instructional Guidance and Constraints
1. Build `tools/balance-sim` reports: XP curve/level pacing, Gold income vs spend, building ROI, loan costs, financial-crisis frequency, encounter rarity frequencies, difficulty-tier win rates, AI time budgets, campaign length distribution.
2. Calibrate around ~50% optional-content completion; early leveling frequent, late slower; prevent XP farming (diminishing returns working) and economy trivialization; keep financial systems recoverable (no unrecoverable softlocks).
3. Tune action-chain caps, trigger caps, encounter probabilities, instability curves, loan rates, AI weights; store only in config files; document each value, the evidence, and remaining uncertainty in `docs/BALANCE.md`.
4. Tests: bound checks as regression tests (e.g. campaign length in range, win-rate ordering by tier, no negative-gold lockups, farming-yield ceiling), run over many seeds.

#### Expected Output Format and Examples (if applicable)
`docs/BALANCE.md` plus completion report.

#### Any Additional Notes on Scope or Limitations
Final human playtest tuning is out of scope; list recommended playtest questions in BALANCE.md.

---

# Prompt 33: Localization, Achievements, Polish, and Release Docs

#### Role Definition
You are a release-readiness engineer.

#### Contextual Information
ROADMAP M14; GDD §3, §17.3; TDD §21.10.

#### Task Description and Goals
Branch `feat/m14-release-prep`. Finish the remaining full-release features and documentation.

#### Instructional Guidance and Constraints
1. Localization: confirm every player-facing string uses a key; English table complete; startup language prompt defaulting to system language; missing-key detection test; hooks for voice assets and additional languages.
2. Achievements and platform statistics through the Steam adapter (offline-safe), defined in data.
3. Performance and compatibility pass (profile large content, AI time, memory); offline-play verification.
4. Release docs: `CHANGELOG.md`, patch-notes process, final `KNOWN_ISSUES.md`, README, player-facing quick start, credits file, asset audit confirming every placeholder in `ASSETS_TODO.md`.
5. Confirm no debug overlay/commands in release builds; privacy/telemetry disclosure (opt-in only).
6. Tests: missing-localization test, achievements data validation, offline-mode test with the no-op Steam adapter, release-build debug-absence test.

#### Expected Output Format and Examples (if applicable)
Completion report.

#### Any Additional Notes on Scope or Limitations
Voice acting and extra languages remain optional/stretch.

---

# Prompt 34: Full-Release QA and Release Candidate (G9)

#### Role Definition
You are the QA lead and release manager making the go/no-go call.

#### Contextual Information
GDD §16, §17.3; TDD §16; ROADMAP M14 exit; DEPENDENCIES §8 G9.

#### Task Description and Goals
Branch `test/g9-release-candidate`. Prove the full game meets all release blockers.

#### Instructional Guidance and Constraints
1. Run every gate script (`gate:domain`, `gate:web`, `gate:parity`, `gate:ea`) plus a new `gate:release` that checks the GDD §16 blockers: zero Critical, zero core High, tests passing, save/load/recovery verified, campaign completion verified, Permadeath integrity verified, performance targets, clean content validation, no mandatory softlocks.
2. Run the full simulation matrix (all modes × difficulties × optional-completion levels × economic/political strategies × forced edge cases) over a large seed set; every failure reproduces from its logged seed.
3. Run a final crash-injection sweep, migration tests across all prior save versions, and an offline-play test.
4. Triage any defect found: fix with a regression scenario, or document in KNOWN_ISSUES with severity if Medium/Low.
5. Produce `docs/RELEASE_REPORT.md` with the full evidence table and a go/no-go statement.
6. Tag `v1.0.0-rc1` after merge.

#### Expected Output Format and Examples (if applicable)
Completion report plus the go/no-go statement.

#### Any Additional Notes on Scope or Limitations
If any blocker fails, do not tag; report instead.

---

# Prompt 35: Editor and Custom-Campaign Expansion

#### Role Definition
You are a tools engineer building authoring tools on existing schemas.

#### Contextual Information
ROADMAP M15; GDD §17.4; DECISIONS CNT-08..CNT-14, REL-07..REL-09.

#### Task Description and Goals
Branch `feat/m15-editor`. Deliver the post-launch editor and in-game custom-campaign flow.

#### Instructional Guidance and Constraints
1. In-game custom-campaign selection screen that lists validated packages from `/customCampaign` (web and Godot) with validation reports for rejected ones.
2. Visual editor (web) built on the existing schemas and validator: regions/nodes, encounters, boards, abilities from supported effects, dialogue, buildings; live validation; supported difficulty, progression, length, region order, and victory-condition settings.
3. Package import/export with assets and metadata and version compatibility checks; no executable scripts, ever.
4. Document Workshop as stretch (interface stub only); multiplayer remains out of scope.
5. Tests: editor output always passes the validator or shows precise errors; round-trip import/export; a custom campaign playthrough in both runtimes; invalid package rejection with no partial load.

#### Expected Output Format and Examples (if applicable)
Completion report.

#### Any Additional Notes on Scope or Limitations
This is secondary scope; it must not alter core game behavior.

---

# Prompt 36: Final Handoff

#### Role Definition
You are the project closer producing handoff documentation.

#### Contextual Information
All prompts complete; `docs/RELEASE_REPORT.md` exists.

#### Task Description and Goals
Branch `docs/final-handoff`. Leave the repo in a state a human can ship from.

#### Instructional Guidance and Constraints
1. Write `docs/HANDOFF.md` containing: how to build/test/run each runtime; the gate scripts; the open-questions list; known issues; the asset TODO list; and a **human-only checklist**: create the Steam Partner app and App ID, store page and capsule art, upload builds with SteamPipe, configure Steam Cloud and achievements, final art/music/SFX replacement, code signing, license choice, legal review of third-party licenses, human playtest and tuning, age rating/regional requirements.
2. Run `pnpm run verify` and all gates one last time.
3. Confirm: repo public, no secrets in history (scan full history), all commits authored by `vlnarability`, no stale branches (`git branch -r` shows only `main`), tags present.
4. Tag `v1.0.0` only if the release report says go; otherwise leave `rc` tags and report why.
5. Delete the PAT from the session (remove any `/tmp` token file) and state that you did so.

#### Expected Output Format and Examples (if applicable)
Final report: tags created, gate status, authorship check output, remaining human steps.

#### Any Additional Notes on Scope or Limitations
Recommend that the user revoke the PAT now that the work is complete.
