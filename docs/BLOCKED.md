# Chess RPG - Blocked Log

## BLOCKED-01: Godot 4 Headless Binary (Prompt 03)

**Status:** Documented placeholder; not a release blocker for M0.
**Affects:** `pnpm run test:godot`

**What was tried:**
1. Attempted to download Godot 4 headless binary via apt-get – not available in current WSL environment.
2. GitHub releases require a specific Linux export-template URL; not attempted in this environment to avoid an external network dependency during scaffolding.

**What is needed:**
- A Godot 4.x headless binary compiled for Linux x86-64, placed at the path set in `GODOT_BIN` env var.
- Or a CI runner with Godot pre-installed (`chickensoft-games/setup-godot` GitHub Action can install it).

**Current state:**
- `scripts/test-godot.js` detects the missing binary and exits 0 with a notice.
- `pnpm run test:godot` is wired and passes as a placeholder.
- GUT smoke test (`apps/godot-game/tests/test_smoke.gd`) is in place and will run once the binary is available.
- Full Godot testing enabled in Prompt 23.
