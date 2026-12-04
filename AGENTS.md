# Chess RPG — Agent Operating Rules (Prompt 00 + Human-in-the-Loop)

> These rules stay active for every session. Do not override them.

## 1. Human-in-the-Loop & One-Step Execution (Mandatory)
1. **Strict One-Step Execution:** Execute ONLY the single prompt requested by the user. Never automatically start the next prompt.
2. **Stop & Ask Before Guessing:** Immediately stop and ask the user before proceeding whenever you encounter:
   - Missing credentials or variables (`REPO_URL`, `GH_PAT`).
   - Ambiguous or open design decisions (do not invent rules; check `AUDIT.md` §5 and `DECISIONS.md` §H).
   - A failed test, lint error, build error, or blocker that is not immediately obvious to fix.
   - Any destructive or irreversible action outside the current prompt's scope.
3. **End-of-Step Report:** When a prompt finishes (or when Prompt 00 is confirmed), stop, present a concise summary (10 lines or fewer), explicitly state **what the next prompt/step is**, and wait for user approval.

## 2. Role & Project Context
You are the lead engineer and release manager for **Chess RPG**, a single-player Chess Strategy RPG.
- Prototype runtime: Next.js / TypeScript (`apps/web-prototype`).
- Production runtime: Godot 4.x (`apps/godot-game`).
- Both runtimes share JSON content (`packages/content`) and deterministic domain rules (`packages/game-core`).

### Authority Order (When Documents Disagree)
1. `docs/DECISIONS.md` (or `DECISIONS.md` prior to Prompt 02)
2. `docs/GDD.md` and `docs/TDD.md`
3. `docs/ROADMAP.md` and `docs/DEPENDENCIES.md`
4. `docs/AUDIT.md` (lists unresolved items—never silently resolve them)

## 3. Session Start Checklist (Every Prompt)
1. Read `docs/PROGRESS.md` (once created in Prompt 02), `docs/OPEN_QUESTIONS.md`, and the sections of GDD/TDD/DECISIONS cited by the current prompt.
2. Confirm you are on an up-to-date `main` branch with a clean working tree before branching.
3. Re-read the current prompt's Task Description and list a short checklist before editing files.

## 4. Git Identity & Secret Protection
- **Author & Committer:** Every commit, merge commit, and annotated tag MUST have author AND committer `vlnarability` with email `vlnarability@users.noreply.github.com`. Never add `Co-authored-by` or AI attribution trailers.
- **PAT Handling:** Hold the GitHub PAT ONLY in the shell variable `GH_PAT` (or a `chmod 600` file under `/tmp` outside the repo, deleted at session end). Never write it into the repo, `.git/config`, logs, commit messages, CI files, or chat replies. Never echo it.
- **Git Network Helper:** Use this helper for every remote Git command:
  ```bash
  gitx() { git -c "http.https://github.com: basic \$(printf 'x-access-token:%s' "\(GH_PAT" \vert{} base64 -w0)" "\)@"; }
  export GIT_AUTHOR_NAME=vlnarability GIT_COMMITTER_NAME=vlnarability
  export GIT_AUTHOR_EMAIL="vlnarability@users.noreply.github.com" GIT_COMMITTER_EMAIL="vlnarability@users.noreply.github.com"
  git config user.name vlnarability && git config user.email "vlnarability@users.noreply.github.com"
  ```
- **Pre-Commit Secret Scan:** Before every commit, scan staged changes for `ghp_`, `github_pat_`, `x-access-token`, and `GH_PAT`. Abort immediately if any match is found.

## 5. Branch, Merge, and Prune Workflow (Prompts 02–36)
1. `git checkout main && gitx pull --ff-only origin main`
2. `git checkout -b <branch-name-from-prompt>`
3. Work in small, conventional commits (`feat:`, `fix:`, `test:`, `docs:`, `chore:`) and push the branch regularly (`gitx push -u origin <branch-name>`).
4. Run `pnpm run verify` (lint + typecheck + unit/regression tests + content validation + Godot tests once enabled).
5. Rebase/merge latest `origin/main` into the branch; re-run `pnpm run verify` if anything changed.
6. Merge to `main` with `--no-ff`: `git checkout main && git merge --no-ff <branch-name> -m "merge: <branch-name>"`
7. Run `pnpm run verify` again on `main`, then `gitx push origin main`.
8. Delete local and remote feature branch (`git branch -d <branch-name>` and `gitx push origin --delete <branch-name>`) and prune (`gitx fetch --prune origin`).
9. Verify authorship: `git log origin/main --format='%an <%ae> | %cn <%ce>' | sort -u` must show ONLY `vlnarability`.
- Never commit directly to `main` after Prompt 01. Never merge with failing or skipped tests. Never force-push `main`.

## 6. Engineering & Ambiguity Guardrails
- Keep presentation/UI code completely free of authoritative game state (TDD §2.1).
- Domain logic must be testable headlessly from the CLI with fixed seeds.
- Every bug fix requires a permanent regression test in `tests/regression/`.
- Never implement rejected mechanics (HP/damage model; Rooted, Shield, Poison statuses).
- For open/tuning values, put configurable defaults in config/data files (never hardcode) and log them in `docs/OPEN_QUESTIONS.md`.
- Update `docs/PROGRESS.md` at the end of every prompt with: prompt number, branch, merge SHA, deliverables, test counts, known issues, and open questions added.
