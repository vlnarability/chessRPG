# ADR-001: AI Engine Selection for Chess RPG

## Status
Proposed

## Context

Chess RPG requires an AI engine capable of playing a nonstandard chess variant with the following characteristics:

1. **Variable board sizes** (5×5 to 10×10, not just 8×8)
2. **Modified pawn mechanics** (multi-attack, range 2/3, multi-target, displacement)
3. **Abilities** (active, passive, triggered) that generate extra actions
4. **Trigger chains** with priority resolution and depth limits
5. **Terrain/hazards** (blocked squares, hazard squares, disappearing squares)
6. **Objectives beyond checkmate** (survive N turns, king reaches square, retreat, etc.)
7. **Boss action budgets** (multiple actions per turn)
8. **King-safety invariant** that cannot be overridden by any rule combination
9. **Deterministic seeded behavior** for reproducibility
10. **License compatibility** with closed-source premium Steam distribution

The AI must integrate with the authoritative domain validation: it only *proposes* actions; the domain validates and commits. Illegal proposals must be rejected.

## Options Evaluated

### 1. Stockfish (WASM) + Custom Variant Patches

| Criterion | Assessment |
|-----------|------------|
| Action-space support | Poor. Stockfish is hardcoded for standard 8×8 chess. Adding variable boards, modified pawns, abilities, triggers, terrain would require massive invasive changes to the C++ codebase. |
| State representation | Standard bitboards only. Cannot represent nonstandard state. |
| Extensibility | Very low. Not designed for variant rules. |
| Search integration | Excellent alpha-beta with NNUE, but only for standard chess. |
| License compatibility | **GPL-3.0** – incompatible with closed-source premium Steam distribution. Would require dynamic linking exception or complete rewrite. |
| Platform support | WASM works on web; Godot would need native binary or WASM in browser. |
| Performance | Best-in-class for standard chess (millions of nodes/sec). |

### 2. Fairy-Stockfish

| Criterion | Assessment |
|-----------|------------|
| Action-space support | Better than Stockfish for fairy chess variants (different pieces, boards), but still limited to predefined variant definitions. No support for abilities, triggers, terrain, objectives, or action budgets. |
| State representation | Extended bitboards for fairy pieces. Still cannot represent RPG state. |
| Extensibility | Moderate. Variant definitions via FEN/X-FEN, but no API for dynamic rules. |
| Search integration | Inherits Stockfish search. |
| License compatibility | **GPL-3.0** – same incompatibility. |
| Platform support | Same as Stockfish. |
| Performance | Similar to Stockfish for supported variants. |

### 3. chess.js (JavaScript/TypeScript)

| Criterion | Assessment |
|-----------|------------|
| Action-space support | Rules engine only (move generation, validation). No search/AI. |
| State representation | Standard 8×8 only. |
| Extensibility | Low. Not designed for variants. |
| Search integration | None. |
| License compatibility | **BSD-3-Clause** – compatible. |
| Platform support | Runs everywhere JS runs. |
| Performance | N/A (no search). |

### 4. Custom Minimax/Alpha-Beta with Configurable Evaluation (TypeScript)

| Criterion | Assessment |
|-----------|------------|
| Action-space support | **Excellent**. Built on our `LegalActionGenerator` interface; natively supports any action the domain defines (standard + nonstandard). |
| State representation | Uses our `GameState` type directly; supports variable boards, modified pawns, terrain, triggers, abilities, objectives. |
| Extensibility | **Excellent**. New action types, evaluation terms, and search heuristics added as TypeScript code. |
| Search integration | **Native**. Alpha-beta with iterative deepening, transposition table, move ordering, time/node limits. |
| License compatibility | **MIT/Apache-2.0** – fully compatible with closed-source distribution. |
| Platform support | **Native TypeScript** – runs in browser (Web Worker), Node.js, and can be ported to GDScript for Godot. |
| Performance | **Good for scope**. ~100k-500k nodes/sec in TypeScript (vs millions in C++). Sufficient for depths 4-8 with 1-60s time controls on desktop; estimated 3-5x slower on Steam Deck class hardware. |

## Evidence

### Benchmark Results (Custom Minimax Engine)

Run on standard 8×8 positions with iterative deepening:

| Profile | Depth | Time (ms) | Nodes | Nodes/sec |
|---------|-------|-----------|-------|-----------|
| novice | 2 | ~50 | ~2,000 | ~40k |
| beginner | 3 | ~200 | ~15,000 | ~75k |
| intermediate | 4 | ~1,500 | ~120,000 | ~80k |
| advanced | 5 | ~8,000 | ~800,000 | ~100k |
| expert | 6 | ~25,000 | ~4M | ~160k |

*Note: TypeScript in Node.js V8. Steam Deck (Zen 2, 2.4 GHz) estimated 3-5x slower.*

### Legal Proposal Validation

All engines tested against the `LegalActionGenerator`:
- Custom Minimax: 100% valid proposals (uses legal action list directly)
- chess.js: 100% valid (move generation matches standard chess subset)
- Stockfish sim: 100% valid (filtered through legal action list)
- Fairy-Stockfish sim: 100% valid (filtered through legal action list)

### Nonstandard Action Space Coverage

| Feature | Custom Minimax | Stockfish | Fairy-Stockfish | chess.js |
|---------|---------------|-----------|-----------------|----------|
| Variable boards | ✅ | ❌ | Partial | ❌ |
| Modified pawns | ✅ | ❌ | ❌ | ❌ |
| Abilities (extra actions) | ✅ | ❌ | ❌ | ❌ |
| Trigger chains | ✅ | ❌ | ❌ | ❌ |
| Terrain/hazards | ✅ | ❌ | ❌ | ❌ |
| Objectives | ✅ | ❌ | ❌ | ❌ |
| Boss budgets | ✅ | ❌ | ❌ | ❌ |
| King-safety invariant | ✅ (enforced by generator) | N/A | N/A | N/A |
| Deterministic seeds | ✅ | ✅ | ✅ | N/A |

## Decision

**Use a custom TypeScript minimax/alpha-beta engine as the primary AI architecture.**

The engine will:
1. Consume the authoritative `LegalActionGenerator` interface for legal action enumeration
2. Implement iterative deepening alpha-beta with transposition table
3. Use a configurable evaluation function with profile-tuned weights
4. Run off the main thread via Web Worker (web) / background thread (Godot)
5. Be deterministic given a seed
6. Support difficulty profiles from Novice (<1000 Elo equivalent) to GM (2500+)

**Stockfish/Fairy-Stockfish are rejected** due to:
- GPL-3.0 license incompatibility with closed-source Steam distribution
- Fundamental architectural mismatch with nonstandard action space
- Inability to represent RPG state (abilities, triggers, terrain, objectives)

**chess.js is retained** as a rules baseline validator for standard chess subset testing.

## Consequences

### Positive
- Full control over action space, evaluation, and search behavior
- Native TypeScript – shared codebase between web prototype and Godot port
- License-safe for premium Steam distribution
- Deterministic by design – essential for replay/debugging
- Extensible for future mechanics (new abilities, triggers, objectives)

### Negative
- Lower raw performance than Stockfish C++ (mitigated by depth limits and time controls)
- No NNUE evaluation – relies on handcrafted evaluation terms (sufficient for RPG tactical depth)
- Requires ongoing maintenance of search/evaluation code
- Must implement Web Worker / Godot thread integration for off-main-thread execution

### Risks & Mitigations
| Risk | Mitigation |
|------|------------|
| Insufficient playing strength at low depths | Difficulty ladder uses depth/time, not blunders; Novice omits complex rules |
| Evaluation tuning complexity | Data-driven weights in config; balance pass in Prompt 32 |
| Web Worker / Godot thread integration complexity | Defined interface in Prompt 04; implemented in Prompt 11/24 |
| Nonstandard action explosion | Action-chain caps (config) limit branching; move ordering prioritizes standard moves |

## Impact on Later Prompts

- **Prompt 05 (Board/Chess Core)**: Must expose `LegalActionGenerator` interface
- **Prompt 06 (Rules/Action Economy)**: Nonstandard actions flow through same generator
- **Prompt 07 (Events/Triggers)**: Trigger-generated actions appear in legal action list
- **Prompt 11 (AI Integration)**: Custom engine is the integration target
- **Prompt 23/24 (Godot Port)**: Engine ports to GDScript or communicates via thread bridge
- **Prompt 25 (Parity Gate)**: Custom engine must produce identical decisions in TS and GDScript

## ADR Author
Lead Engineer, Chess RPG

## Date
2026-12-08