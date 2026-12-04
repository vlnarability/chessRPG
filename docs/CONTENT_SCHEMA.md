# Chess RPG Content Schema Documentation

**Status:** Established at Prompt 03 (Monorepo, Tooling, CI, and Test Harness)
**Authority:** TDD §13.1, §13.2, §13.3

---

## 1. Overview

All game content is defined in JSON files under `packages/content/`.
Every definition carries a `schemaVersion` field so that the validator,
engine, and migration framework can detect incompatible data.

---

## 2. Schema Version Convention

Schema versions follow the format `MAJOR.MINOR`:

| Change type | Version bump |
|---|---|
| Breaking change (field removed, type changed, semantics changed) | MAJOR |
| Additive change (new optional field) | MINOR |

**Current schema version:** `1.0` (established Prompt 03)

The engine accepts any version in the range
`[MINIMUM_SUPPORTED_SCHEMA_VERSION, CURRENT_SCHEMA_VERSION]`.
Saves and content outside this range are rejected with a detailed error
(never silently ignored or partially loaded – TDD §14.1, §13.3).

The canonical values are defined in:
`packages/shared-types/src/schema-versioning.ts`

---

## 3. Content Pack Structure

```
packages/content/
├── schema-version.json        ← required; records content pack version
├── characters/                ← character definitions
├── pieces/                    ← piece-type definitions
├── abilities/                 ← ability definitions
├── traits/                    ← trait definitions
├── items/                     ← equipment/item definitions
├── encounters/                ← encounter definitions
├── objectives/                ← objective definitions
├── regions/                   ← region and node definitions
├── factions/                  ← faction definitions
├── buildings/                 ← building definitions
├── quests/                    ← quest definitions
└── dialogue/                  ← dialogue definitions
```

---

## 4. Required Fields in Every Definition

Every JSON content definition must include:

| Field | Type | Description |
|---|---|---|
| `id` | string (stable) | Globally unique, never reused. Format: `<category>-<slug>`. |
| `schemaVersion` | string | MAJOR.MINOR version for this record's schema. |
| `name` | LocalizationKey | Localization key for the display name. |
| `description` | LocalizationKey | Localization key for the description. |

---

## 5. Localization Key Convention

Localization keys follow the pattern:

```
<category>.<entityId>.<field>
```

Examples:
- `ability.rally.name`
- `ability.rally.description`
- `status.stun.name`
- `piece.knight.name`
- `building.barracks.name`

The pattern is enforced by `LocalizationKeySchema` in `shared-types`.
Keys are snake_case with dot separators; no uppercase.

---

## 6. Content Validation

Run the validator with:

```bash
pnpm run validate-content
```

The validator (tool at `tools/content-validator/`) checks:
1. `schema-version.json` exists and is compatible.
2. *(Prompt 15+)* All IDs are unique within their category.
3. *(Prompt 15+)* All cross-references resolve.
4. *(Prompt 15+)* Localization keys match the convention.
5. *(Prompt 15+)* Ability/effect types are from the supported set.
6. *(Prompt 15+)* Objective types and parameters are valid.
7. *(Prompt 15+)* Boss/miniboss definitions are complete.
8. *(Prompt 15+)* Building dependencies and plot limits are satisfiable.
9. *(Prompt 15+)* Quest prerequisites have no cycles.
10. *(Prompt 15+)* Custom campaign packages are reject-closed on failure.

---

## 7. Custom Campaign Security

Custom campaigns (TDD §13.3):
- May use supported ability/trigger/effect types only.
- May NOT contain executable code.
- Are loaded from `/customCampaign` and selected in-game.
- Fail completely on validation error; no partial silent load.

---

## 8. Schema Migration

When a schema version changes:

1. Add a migration in `tools/migration/src/` from the old version to the new.
2. Update `CURRENT_SCHEMA_VERSION` in `packages/shared-types/src/schema-versioning.ts`.
3. Update this document.
4. Add a fixture in `tests/fixtures/` covering the migration.

Migration framework: `tools/migration/` (fully implemented in Prompt 12).
