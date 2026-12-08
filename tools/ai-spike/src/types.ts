/**
 * AI Feasibility Spike – Core Type Definitions
 *
 * Minimal chess state and action types sufficient for benchmarking
 * the nonstandard action space required by Chess RPG.
 */

// ---------------------------------------------------------------------------
// Board & Pieces
// ---------------------------------------------------------------------------

export type Color = "white" | "black";
export type PieceType = "pawn" | "knight" | "bishop" | "rook" | "queen" | "king";

export interface Piece {
  type: PieceType;
  color: Color;
}

export type Square = { piece: Piece | null };

export type Board = Square[][]; // board[row][col], row 0 = white back rank, row 7 = black back rank (for 8x8)

// ---------------------------------------------------------------------------
// Coordinates
// ---------------------------------------------------------------------------

export interface Coord {
  row: number; // 0..height-1
  col: number; // 0..width-1
}

export interface BoardDimensions {
  width: number;
  height: number;
}

export const STANDARD_DIMS: BoardDimensions = { width: 8, height: 8 };

// ---------------------------------------------------------------------------
// Game State
// ---------------------------------------------------------------------------

export interface CastlingRights {
  whiteKingside: boolean;
  whiteQueenside: boolean;
  blackKingside: boolean;
  blackQueenside: boolean;
}

export interface GameState {
  board: Board;
  sideToMove: Color;
  castling: CastlingRights;
  enPassantTarget: Coord | null; // square behind a pawn that just moved two
  halfmoveClock: number; // 50-move rule
  fullmoveNumber: number;
  dimensions: BoardDimensions;
  // Nonstandard extensions
  // For modified pawns: track which pawns have special movement/attack capabilities
  modifiedPawns?: Map<string, ModifiedPawnFlags>;
  // For terrain/hazards/blockers
  terrain?: Map<string, TerrainType>;
  // For abilities/triggers that generate extra actions
  pendingTriggers?: Trigger[];
}

export interface ModifiedPawnFlags {
  multiAttack: boolean; // can attack multiple squares
  range2: boolean; // can move/attack 2 squares forward
  range3: boolean; // can move/attack 3 squares forward
  multiTarget: boolean; // can capture multiple pieces in one move
  displacement: boolean; // can displace (push) pieces
}

export type TerrainType = "normal" | "blocked" | "hazard" | "difficult" | "disappearing";

export interface Trigger {
  id: string;
  condition: string; // simplified for spike
  effect: string;
  priority: number;
  charges: number;
  maxCharges: number;
}

// ---------------------------------------------------------------------------
// Actions (Moves)
// ---------------------------------------------------------------------------

export type StandardMoveType =
  | "move"
  | "capture"
  | "castle-kingside"
  | "castle-queenside"
  | "en-passant"
  | "promotion"
  | "promotion-capture";

export interface StandardMove {
  type: StandardMoveType;
  from: Coord;
  to: Coord;
  promotionPiece?: PieceType; // for promotion moves
  // Standard chess metadata
  capturedPiece?: PieceType;
  isCheck?: boolean;
  isCheckmate?: boolean;
  // Extensions for nonstandard moves that use StandardMove type
  metadata?: Record<string, unknown>;
}

export interface NonstandardAction {
  type: "nonstandard";
  actionId: string; // e.g., "pawn-multi-attack", "pawn-range-2", "ability-activate", "trigger-effect"
  source: Coord;
  targets: Coord[]; // multiple targets for multi-attack/multi-target
  metadata: Record<string, unknown>;
}

export type Action = StandardMove | NonstandardAction;

// ---------------------------------------------------------------------------
// Legal Action Generation Interface
// ---------------------------------------------------------------------------

export interface LegalActionGenerator {
  /**
   * Generate all legal actions for the current side to move.
   * This is the authoritative enumeration that AI engines must use.
   */
  generateLegalActions(state: GameState): Action[];

  /**
   * Validate that an action is legal in the given state.
   * Used to verify AI proposals.
   */
  isLegalAction(state: GameState, action: Action): boolean;

  /**
   * Apply an action to a state, returning the new state.
   * Does not mutate the input state.
   */
  applyAction(state: GameState, action: Action): GameState;
}

// ---------------------------------------------------------------------------
// AI Engine Interface
// ---------------------------------------------------------------------------

export interface AIEngine {
  name: string;
  /**
   * Choose the best action for the given state.
   * Must only propose actions from the legal action enumeration.
   */
  chooseAction(state: GameState, legalActions: Action[], config: AIConfig): Promise<Action>;

  /**
   * Configure the engine for a specific difficulty/profile.
   */
  configure(config: AIConfig): void;

  /**
   * Cleanup resources (e.g., WASM modules, workers).
   */
  dispose(): Promise<void>;
}

export interface AIConfig {
  // Search parameters
  maxDepth?: number;
  maxTimeMs?: number;
  maxNodes?: number;

  // Difficulty profile
  profile: "novice" | "beginner" | "intermediate" | "advanced" | "expert" | "master" | "gm";

  // Behavior weights
  aggression?: number; // 0..1
  kingSafety?: number; // 0..1
  capturePreference?: number; // 0..1
  territoryPreference?: number; // 0..1
  abilityUsage?: number; // 0..1
  riskTolerance?: number; // 0..1

  // Determinism
  seed?: number;

  // Nonstandard action handling
  considerNonstandardActions?: boolean;
  considerAbilities?: boolean;
  considerTriggers?: boolean;

  // Performance
  useWebWorker?: boolean;
  threads?: number;
}

export interface AIResult {
  action: Action;
  evaluation: number; // centipawns or similar
  depth: number;
  nodes: number;
  timeMs: number;
  pv: Action[]; // principal variation
}

// ---------------------------------------------------------------------------
// Benchmark Types
// ---------------------------------------------------------------------------

export interface BenchmarkPosition {
  name: string;
  fen: string;
  description: string;
  category: BenchmarkCategory;
}

export type BenchmarkCategory =
  | "standard-8x8"
  | "modified-pawn"
  | "variable-board"
  | "nonstandard-movement"
  | "ability-generated"
  | "trigger-chains"
  | "terrain-hazards"
  | "king-safety-overrides"
  | "objectives-retreat"
  | "boss-budgets"
  | "seeded-determinism"
  | "performance";

export interface BenchmarkResult {
  position: BenchmarkPosition;
  engine: string;
  config: AIConfig;
  result: AIResult;
  legalActionsCount: number;
  validProposal: boolean; // was the proposed action in the legal set?
  timestamp: number;
}

export interface BenchmarkSuite {
  name: string;
  positions: BenchmarkPosition[];
  run(engines: AIEngine[], configs: AIConfig[]): Promise<BenchmarkResult[]>;
}