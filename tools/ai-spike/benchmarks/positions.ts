/**
 * AI Feasibility Spike – Benchmark Positions
 *
 * Staged benchmark suite per TDD §10.2, items 1-12.
 */

import type { BenchmarkPosition, BenchmarkCategory } from "../src/types.js";

// ---------------------------------------------------------------------------
// Standard 8×8 Positions
// ---------------------------------------------------------------------------

export const STANDARD_POSITIONS: BenchmarkPosition[] = [
  {
    name: "startpos",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    description: "Standard chess starting position",
    category: "standard-8x8",
  },
  {
    name: "kiwipete",
    fen: "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1",
    description: "Kiwipete position - complex midgame with castling, en passant",
    category: "standard-8x8",
  },
  {
    name: "endgame-krp-kr",
    fen: "4k3/8/8/8/8/8/4R3/4K3 w - - 0 1",
    description: "King+Rook+Pawn vs King+Rook endgame",
    category: "standard-8x8",
  },
  {
    name: "tactical-sicilian",
    fen: "rnbqkb1r/pp1p1ppp/2p1pn2/4N3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 1",
    description: "Sicilian Defense with tactical complications",
    category: "standard-8x8",
  },
];

// ---------------------------------------------------------------------------
// Modified Pawn Positions
// ---------------------------------------------------------------------------

export const MODIFIED_PAWN_POSITIONS: BenchmarkPosition[] = [
  {
    name: "pawn-range-2",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    description: "Start position with pawns that can move/attack 2 squares",
    category: "modified-pawn",
    // Modified pawn flags would be set in the test harness
  },
  {
    name: "pawn-multi-attack",
    fen: "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1",
    description: "White pawn on d4, black to move with multi-attack pawns",
    category: "modified-pawn",
  },
  {
    name: "pawn-displacement",
    fen: "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
    description: "White pawn on e4, black pawns can displace",
    category: "modified-pawn",
  },
];

// ---------------------------------------------------------------------------
// Variable Board Positions
// ---------------------------------------------------------------------------

export const VARIABLE_BOARD_POSITIONS: BenchmarkPosition[] = [
  {
    name: "5x5-start",
    fen: "rnbqk/ppppp/5/5/PPPPP/RNBQK w KQkq - 0 1",
    description: "5×5 board starting position (los alamos chess style)",
    category: "variable-board",
  },
  {
    name: "10x10-start",
    fen: "rnbqkbbnqr/pppppppppp/10/10/10/10/10/10/PPPPPPPPPP/RNBQKBBNQR w KQkq - 0 1",
    description: "10×10 board starting position (Capablanca chess style)",
    category: "variable-board",
  },
  {
    name: "6x6-midgame",
    fen: "rnbqk/ppppp/6/3P4/6/PPPPP/RNBQK w KQkq - 0 1",
    description: "6×6 board with central pawn tension",
    category: "variable-board",
  },
];

// ---------------------------------------------------------------------------
// Nonstandard Movement Positions
// ---------------------------------------------------------------------------

export const NONSTANDARD_MOVEMENT_POSITIONS: BenchmarkPosition[] = [
  {
    name: "knight-rider",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    description: "Standard position with pieces that can make multiple knight moves",
    category: "nonstandard-movement",
  },
  {
    name: "multi-target-capture",
    fen: "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
    description: "Position where a piece can capture multiple targets in one move",
    category: "nonstandard-movement",
  },
];

// ---------------------------------------------------------------------------
// Ability-Generated Actions Positions
// ---------------------------------------------------------------------------

export const ABILITY_POSITIONS: BenchmarkPosition[] = [
  {
    name: "rally-ability",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    description: "Start position with Rally ability available (grants extra action)",
    category: "ability-generated",
  },
  {
    name: "active-ability-midgame",
    fen: "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1",
    description: "Kiwipete with active abilities for both sides",
    category: "ability-generated",
  },
];

// ---------------------------------------------------------------------------
// Trigger Chain Positions
// ---------------------------------------------------------------------------

export const TRIGGER_POSITIONS: BenchmarkPosition[] = [
  {
    name: "simple-trigger",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    description: "Start position with a simple on-capture trigger",
    category: "trigger-chains",
  },
  {
    name: "trigger-chain-depth-3",
    fen: "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1",
    description: "Position where a capture triggers another trigger, up to depth 3",
    category: "trigger-chains",
  },
];

// ---------------------------------------------------------------------------
// Terrain/Hazards Positions
// ---------------------------------------------------------------------------

export const TERRAIN_POSITIONS: BenchmarkPosition[] = [
  {
    name: "blocked-center",
    fen: "rnbqkbnr/pppppppp/8/8/4X3/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    description: "Center squares blocked by terrain (X = blocked)",
    category: "terrain-hazards",
  },
  {
    name: "hazard-squares",
    fen: "rnbqkbnr/pppppppp/8/8/4H3/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    description: "Hazard squares that damage pieces entering them",
    category: "terrain-hazards",
  },
  {
    name: "disappearing-squares",
    fen: "rnbqkbnr/pppppppp/8/8/4D3/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    description: "Squares that disappear after being stepped on",
    category: "terrain-hazards",
  },
];

// ---------------------------------------------------------------------------
// King Safety Override Positions
// ---------------------------------------------------------------------------

export const KING_SAFETY_POSITIONS: BenchmarkPosition[] = [
  {
    name: "king-safety-invariant",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    description: "Test that king safety cannot be overridden by any rule combination",
    category: "king-safety-overrides",
  },
  {
    name: "ability-bypasses-check",
    fen: "rnbqkbnr/pppppppp/8/8/8/5K2/8/RNBQ1BNR b KQkq - 0 1",
    description: "Ability that would appear to bypass check - must be rejected",
    category: "king-safety-overrides",
  },
];

// ---------------------------------------------------------------------------
// Objectives/Retreat Positions
// ---------------------------------------------------------------------------

export const OBJECTIVES_POSITIONS: BenchmarkPosition[] = [
  {
    name: "survive-n-turns",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    description: "Objective: survive N turns without losing king",
    category: "objectives-retreat",
  },
  {
    name: "king-reaches-square",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    description: "Objective: king must reach specific square",
    category: "objectives-retreat",
  },
  {
    name: "retreat-zone",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    description: "Test retreat mechanics with two-row retreat zone",
    category: "objectives-retreat",
  },
];

// ---------------------------------------------------------------------------
// Boss Budget Positions
// ---------------------------------------------------------------------------

export const BOSS_POSITIONS: BenchmarkPosition[] = [
  {
    name: "boss-action-budget",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    description: "Boss with action budget > 1 per turn",
    category: "boss-budgets",
  },
  {
    name: "boss-phases",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    description: "Boss with multiple phases, each with different action budget",
    category: "boss-budgets",
  },
];

// ---------------------------------------------------------------------------
// Seeded Determinism Positions
// ---------------------------------------------------------------------------

export const DETERMINISM_POSITIONS: BenchmarkPosition[] = [
  {
    name: "deterministic-search",
    fen: "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1",
    description: "Same position + seed + profile must yield identical decision",
    category: "seeded-determinism",
  },
];

// ---------------------------------------------------------------------------
// Performance Positions
// ---------------------------------------------------------------------------

export const PERFORMANCE_POSITIONS: BenchmarkPosition[] = [
  {
    name: "perft-depth-5",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    description: "Perft depth 5 from start position (4,865,609 nodes)",
    category: "performance",
  },
  {
    name: "perft-kiwipete-depth-3",
    fen: "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1",
    description: "Perft depth 3 from kiwipete (97,862 nodes)",
    category: "performance",
  },
];

// ---------------------------------------------------------------------------
// All Positions Combined
// ---------------------------------------------------------------------------

export const ALL_BENCHMARK_POSITIONS: BenchmarkPosition[] = [
  ...STANDARD_POSITIONS,
  ...MODIFIED_PAWN_POSITIONS,
  ...VARIABLE_BOARD_POSITIONS,
  ...NONSTANDARD_MOVEMENT_POSITIONS,
  ...ABILITY_POSITIONS,
  ...TRIGGER_POSITIONS,
  ...TERRAIN_POSITIONS,
  ...KING_SAFETY_POSITIONS,
  ...OBJECTIVES_POSITIONS,
  ...BOSS_POSITIONS,
  ...DETERMINISM_POSITIONS,
  ...PERFORMANCE_POSITIONS,
];

export function getPositionsByCategory(category: BenchmarkCategory): BenchmarkPosition[] {
  return ALL_BENCHMARK_POSITIONS.filter((p) => p.category === category);
}