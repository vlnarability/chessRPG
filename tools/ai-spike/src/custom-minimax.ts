/**
 * AI Feasibility Spike – Custom Minimax/Alpha-Beta Engine
 *
 * A configurable alpha-beta search with evaluation function, supporting
 * the nonstandard action space for Chess RPG benchmarking.
 */

import type {
  GameState,
  Action,
  StandardMove,
  NonstandardAction,
  AIEngine,
  AIConfig,
  AIResult,
  Coord,
  Color,
  PieceType,
  Piece,
  Board,
} from "./types.js";
import { minimalGenerator, cloneState, pieceAt, findKing, isInCheck, PIECE_VALUES } from "./chess-rules.js";

// ---------------------------------------------------------------------------
// Evaluation Function
// ---------------------------------------------------------------------------

export interface EvaluationWeights {
  material: number;
  kingSafety: number;
  centerControl: number;
  pieceActivity: number;
  pawnStructure: number;
  aggression: number;
  territoryControl: number;
}

export const DEFAULT_WEIGHTS: EvaluationWeights = {
  material: 1.0,
  kingSafety: 0.5,
  centerControl: 0.3,
  pieceActivity: 0.2,
  pawnStructure: 0.15,
  aggression: 0.0,
  territoryControl: 0.0,
};

export function createProfileWeights(profile: AIConfig["profile"]): EvaluationWeights {
  switch (profile) {
    case "novice":
      return { ...DEFAULT_WEIGHTS, material: 1.0, aggression: 0.1, kingSafety: 0.2 };
    case "beginner":
      return { ...DEFAULT_WEIGHTS, material: 1.0, aggression: 0.2, kingSafety: 0.3 };
    case "intermediate":
      return { ...DEFAULT_WEIGHTS, material: 1.0, aggression: 0.3, kingSafety: 0.4 };
    case "advanced":
      return { ...DEFAULT_WEIGHTS, material: 1.0, aggression: 0.4, kingSafety: 0.5, pieceActivity: 0.3 };
    case "expert":
      return { ...DEFAULT_WEIGHTS, material: 1.0, aggression: 0.5, kingSafety: 0.6, pieceActivity: 0.4, centerControl: 0.4 };
    case "master":
      return { ...DEFAULT_WEIGHTS, material: 1.0, aggression: 0.6, kingSafety: 0.7, pieceActivity: 0.5, centerControl: 0.5, pawnStructure: 0.3 };
    case "gm":
      return { ...DEFAULT_WEIGHTS, material: 1.0, aggression: 0.7, kingSafety: 0.8, pieceActivity: 0.6, centerControl: 0.6, pawnStructure: 0.4, territoryControl: 0.3 };
  }
}

// ---------------------------------------------------------------------------
// Evaluation
// ---------------------------------------------------------------------------

function evaluateMaterial(board: Board, dims: { width: number; height: number }, perspective: Color): number {
  let score = 0;
  for (let r = 0; r < dims.height; r++) {
    for (let c = 0; c < dims.width; c++) {
      const piece = pieceAt(board, { row: r, col: c });
      if (piece) {
        const value = PIECE_VALUES[piece.type];
        score += piece.color === perspective ? value : -value;
      }
    }
  }
  return score;
}

function evaluateKingSafety(state: GameState, perspective: Color): number {
  const kingPos = findKing(state.board, perspective, state.dimensions);
  if (!kingPos) return -10000; // No king = very bad

  let safety = 0;
  const opponent: Color = perspective === "white" ? "black" : "white";

  // Penalize exposed king
  const attackers = countAttackers(state.board, kingPos, opponent, state.dimensions, state.modifiedPawns);
  safety -= attackers * 50;

  // Bonus for pawn shield
  const pawnDir = perspective === "white" ? 1 : -1;
  for (let dc = -1; dc <= 1; dc++) {
    const shieldPos = { row: kingPos.row + pawnDir, col: kingPos.col + dc };
    if (shieldPos.row >= 0 && shieldPos.row < state.dimensions.height &&
        shieldPos.col >= 0 && shieldPos.col < state.dimensions.width) {
      const piece = pieceAt(state.board, shieldPos);
      if (piece && piece.type === "pawn" && piece.color === perspective) {
        safety += 20;
      }
    }
  }

  // Penalty for open files near king
  for (let dc = -1; dc <= 1; dc++) {
    const file = kingPos.col + dc;
    if (file >= 0 && file < state.dimensions.width) {
      let hasPawn = false;
      for (let r = 0; r < state.dimensions.height; r++) {
        const piece = pieceAt(state.board, { row: r, col: file });
        if (piece && piece.type === "pawn" && piece.color === perspective) {
          hasPawn = true;
          break;
        }
      }
      if (!hasPawn) safety -= 15;
    }
  }

  return safety;
}

function countAttackers(board: Board, target: Coord, byColor: Color, dims: { width: number; height: number }, modifiedPawns?: Map<string, any>): number {
  let count = 0;
  const pawnDir = byColor === "white" ? -1 : 1;
  const pawnAttacks = [
    { row: target.row + pawnDir, col: target.col - 1 },
    { row: target.row + pawnDir, col: target.col + 1 },
  ];
  for (const sq of pawnAttacks) {
    if (sq.row >= 0 && sq.row < dims.height && sq.col >= 0 && sq.col < dims.width) {
      const piece = pieceAt(board, sq);
      if (piece && piece.type === "pawn" && piece.color === byColor) count++;
    }
  }
  // Knights, bishops, rooks, queens, king - simplified
  for (let r = 0; r < dims.height; r++) {
    for (let c = 0; c < dims.width; c++) {
      const piece = pieceAt(board, { row: r, col: c });
      if (piece && piece.color === byColor && piece.type !== "pawn") {
        // Simplified: just count if it could theoretically attack
        // Real implementation would check actual attack paths
        const dr = Math.abs(r - target.row);
        const dc = Math.abs(c - target.col);
        if (piece.type === "knight" && ((dr === 2 && dc === 1) || (dr === 1 && dc === 2))) count++;
        else if (piece.type === "bishop" && dr === dc) count++;
        else if (piece.type === "rook" && (dr === 0 || dc === 0)) count++;
        else if (piece.type === "queen" && (dr === dc || dr === 0 || dc === 0)) count++;
        else if (piece.type === "king" && dr <= 1 && dc <= 1) count++;
      }
    }
  }
  return count;
}

function evaluateCenterControl(board: Board, dims: { width: number; height: number }, perspective: Color): number {
  const centerR = Math.floor(dims.height / 2);
  const centerC = Math.floor(dims.width / 2);
  const centerSquares = [
    { row: centerR - 1, col: centerC - 1 },
    { row: centerR - 1, col: centerC },
    { row: centerR, col: centerC - 1 },
    { row: centerR, col: centerC },
  ];

  let score = 0;
  for (const sq of centerSquares) {
    if (sq.row >= 0 && sq.row < dims.height && sq.col >= 0 && sq.col < dims.width) {
      const piece = pieceAt(board, sq);
      if (piece) {
        score += piece.color === perspective ? 10 : -10;
      } else {
        // Count attacks on center
        const whiteAttacks = countAttackers(board, sq, "white", dims);
        const blackAttacks = countAttackers(board, sq, "black", dims);
        score += perspective === "white" ? (whiteAttacks - blackAttacks) * 5 : (blackAttacks - whiteAttacks) * 5;
      }
    }
  }
  return score;
}

function evaluatePieceActivity(board: Board, dims: { width: number; height: number }, perspective: Color): number {
  // Simplified: count legal moves for each piece (would need move generation)
  // For spike, use a proxy: pieces not on back rank are more active
  let score = 0;
  const backRank = perspective === "white" ? dims.height - 1 : 0;
  for (let r = 0; r < dims.height; r++) {
    for (let c = 0; c < dims.width; c++) {
      const piece = pieceAt(board, { row: r, col: c });
      if (piece && piece.color === perspective && piece.type !== "king") {
        if (r !== backRank) score += 5;
        if (piece.type === "knight" || piece.type === "bishop") score += 3;
      }
    }
  }
  return score;
}

function evaluatePawnStructure(board: Board, dims: { width: number; height: number }, perspective: Color): number {
  let score = 0;
  const files = new Map<number, number>(); // file -> pawn count

  for (let r = 0; r < dims.height; r++) {
    for (let c = 0; c < dims.width; c++) {
      const piece = pieceAt(board, { row: r, col: c });
      if (piece && piece.type === "pawn" && piece.color === perspective) {
        files.set(c, (files.get(c) || 0) + 1);
      }
    }
  }

  // Penalize doubled pawns
  for (const count of files.values()) {
    if (count > 1) score -= (count - 1) * 20;
  }

  // Bonus for passed pawns (simplified)
  // Would need more sophisticated analysis

  return score;
}

function evaluateTerritoryControl(board: Board, dims: { width: number; height: number }, perspective: Color): number {
  const midRank = Math.floor(dims.height / 2);
  let score = 0;
  const forwardDir = perspective === "white" ? -1 : 1;

  for (let r = 0; r < dims.height; r++) {
    for (let c = 0; c < dims.width; c++) {
      const piece = pieceAt(board, { row: r, col: c });
      if (piece && piece.color === perspective && piece.type !== "king") {
        // Bonus for advanced pieces
        const advancement = perspective === "white" ? (dims.height - 1 - r) : r;
        score += advancement * 2;
      }
    }
  }
  return score;
}

export function evaluateState(state: GameState, weights: EvaluationWeights, perspective: Color): number {
  // Check terminal states
  if (isInCheck(state, perspective)) {
    const legalMoves = minimalGenerator.generateLegalActions(state);
    if (legalMoves.length === 0) {
      return -20000; // Checkmate
    }
  }

  const opponent: Color = perspective === "white" ? "black" : "white";
  if (isInCheck(state, opponent)) {
    const legalMoves = minimalGenerator.generateLegalActions({ ...state, sideToMove: opponent });
    if (legalMoves.length === 0) {
      return 20000; // Opponent checkmated
    }
  }

  // Draw detection (simplified)
  if (state.halfmoveClock >= 100) return 0; // 50-move rule

  let score = 0;
  score += weights.material * evaluateMaterial(state.board, state.dimensions, perspective);
  score += weights.kingSafety * evaluateKingSafety(state, perspective);
  score += weights.centerControl * evaluateCenterControl(state.board, state.dimensions, perspective);
  score += weights.pieceActivity * evaluatePieceActivity(state.board, state.dimensions, perspective);
  score += weights.pawnStructure * evaluatePawnStructure(state.board, state.dimensions, perspective);
  score += weights.territoryControl * evaluateTerritoryControl(state.board, state.dimensions, perspective);

  return score;
}

// ---------------------------------------------------------------------------
// Move Ordering
// ---------------------------------------------------------------------------

function moveScore(state: GameState, move: Action): number {
  if (move.type === "nonstandard") return 1000; // Prioritize nonstandard actions

  const m = move as StandardMove;
  let score = 0;

  // Captures first (MVV-LVA)
  if (m.type === "capture" || m.type === "promotion-capture" || m.type === "en-passant") {
    const victimValue = m.capturedPiece ? PIECE_VALUES[m.capturedPiece] : 100;
    const attackerValue = m.promotionPiece ? PIECE_VALUES[m.promotionPiece] : 100;
    score = 10000 + victimValue * 10 - attackerValue;
  }

  // Promotions
  if (m.type === "promotion" || m.type === "promotion-capture") {
    score += 9000;
  }

  // Castling
  if (m.type === "castle-kingside" || m.type === "castle-queenside") {
    score += 500;
  }

  // Center moves
  const centerR = Math.floor(state.dimensions.height / 2);
  const centerC = Math.floor(state.dimensions.width / 2);
  const distToCenter = Math.abs(m.to.row - centerR) + Math.abs(m.to.col - centerC);
  score += (state.dimensions.height + state.dimensions.width - distToCenter) * 2;

  return score;
}

function orderMoves(state: GameState, moves: Action[]): Action[] {
  return [...moves].sort((a, b) => moveScore(state, b) - moveScore(state, a));
}

// ---------------------------------------------------------------------------
// Transposition Table (simple)
// ---------------------------------------------------------------------------

interface TTEntry {
  key: string;
  depth: number;
  score: number;
  flag: "exact" | "lower" | "upper";
  bestMove?: Action;
}

class TranspositionTable {
  private table = new Map<string, TTEntry>();
  private maxSize = 1000000;

  private hashState(state: GameState): string {
    // Simplified Zobrist-like hash
    let hash = "";
    for (let r = 0; r < state.dimensions.height; r++) {
      for (let c = 0; c < state.dimensions.width; c++) {
        const piece = pieceAt(state.board, { row: r, col: c });
        if (piece) {
          hash += `${piece.color[0]}${piece.type[0]}${r}${c}`;
        }
      }
    }
    hash += state.sideToMove[0];
    hash += state.castling.whiteKingside ? "K" : "";
    hash += state.castling.whiteQueenside ? "Q" : "";
    hash += state.castling.blackKingside ? "k" : "";
    hash += state.castling.blackQueenside ? "q" : "";
    if (state.enPassantTarget) hash += `e${state.enPassantTarget.row}${state.enPassantTarget.col}`;
    return hash;
  }

  probe(state: GameState, depth: number, alpha: number, beta: number): { score: number; flag: TTEntry["flag"]; move?: Action } | null {
    const key = this.hashState(state);
    const entry = this.table.get(key);
    if (!entry || entry.depth < depth) return null;

    if (entry.flag === "exact") return { score: entry.score, flag: "exact", move: entry.bestMove };
    if (entry.flag === "lower" && entry.score >= beta) return { score: entry.score, flag: "lower", move: entry.bestMove };
    if (entry.flag === "upper" && entry.score <= alpha) return { score: entry.score, flag: "upper", move: entry.bestMove };
    return null;
  }

  store(state: GameState, depth: number, score: number, flag: TTEntry["flag"], bestMove?: Action): void {
    if (this.table.size >= this.maxSize) {
      // Simple eviction: clear half
      const keys = Array.from(this.table.keys());
      for (let i = 0; i < keys.length / 2; i++) {
        this.table.delete(keys[i]);
      }
    }
    const key = this.hashState(state);
    this.table.set(key, { key, depth, score, flag, bestMove });
  }

  clear(): void {
    this.table.clear();
  }

  size(): number {
    return this.table.size;
  }
}

// ---------------------------------------------------------------------------
// Alpha-Beta Search
// ---------------------------------------------------------------------------

interface SearchContext {
  nodes: number;
  startTime: number;
  maxTimeMs: number;
  maxNodes: number;
  maxDepth: number;
  tt: TranspositionTable;
  weights: EvaluationWeights;
  perspective: Color;
  seed: number;
  rng: () => number;
}

function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function alphaBeta(state: GameState, depth: number, alpha: number, beta: number, ctx: SearchContext): { score: number; bestMove?: Action } {
  ctx.nodes++;

  // Time/node limits
  if (ctx.maxTimeMs > 0 && Date.now() - ctx.startTime > ctx.maxTimeMs) {
    throw new Error("TIMEOUT");
  }
  if (ctx.maxNodes > 0 && ctx.nodes > ctx.maxNodes) {
    throw new Error("NODE_LIMIT");
  }

  // Transposition table probe
  const ttResult = ctx.tt.probe(state, depth, alpha, beta);
  if (ttResult) {
    if (ttResult.flag === "exact" || ttResult.flag === "lower" && ttResult.score >= beta || ttResult.flag === "upper" && ttResult.score <= alpha) {
      return { score: ttResult.score, bestMove: ttResult.move };
    }
  }

  // Terminal / depth limit
  if (depth === 0) {
    const score = evaluateState(state, ctx.weights, ctx.perspective);
    ctx.tt.store(state, depth, score, "exact");
    return { score };
  }

  // Generate moves
  const moves = minimalGenerator.generateLegalActions(state);
  if (moves.length === 0) {
    // Checkmate or stalemate
    const inCheck = isInCheck(state, state.sideToMove);
    const score = inCheck ? -20000 + (ctx.maxDepth - depth) : 0;
    ctx.tt.store(state, depth, score, "exact");
    return { score };
  }

  // Move ordering
  const orderedMoves = orderMoves(state, moves);

  let bestScore = -Infinity;
  let bestMove: Action | undefined;
  let flag: TTEntry["flag"] = "upper";

  for (const move of orderedMoves) {
    const newState = minimalGenerator.applyAction(state, move);
    // Flip perspective for recursive call
    const childCtx: SearchContext = { ...ctx, perspective: newState.sideToMove };
    const result = alphaBeta(newState, depth - 1, -beta, -alpha, childCtx);
    ctx.nodes = childCtx.nodes; // Propagate node count
    const score = -result.score;

    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
      if (score > alpha) {
        alpha = score;
        flag = "exact";
      }
    }

    if (alpha >= beta) {
      flag = "lower";
      break; // Beta cutoff
    }
  }

  ctx.tt.store(state, depth, bestScore, flag, bestMove);
  return { score: bestScore, bestMove };
}

// ---------------------------------------------------------------------------
// Iterative Deepening
// ---------------------------------------------------------------------------

function iterativeDeepening(state: GameState, config: AIConfig, weights: EvaluationWeights): AIResult {
  const maxDepth = config.maxDepth ?? 6;
  const maxTimeMs = config.maxTimeMs ?? 5000;
  const maxNodes = config.maxNodes ?? 1000000;
  const seed = config.seed ?? Date.now();
  const rng = seededRandom(seed);

  const perspective = state.sideToMove;
  let bestMove: Action | undefined;
  let bestScore = 0;
  let finalDepth = 0;
  let finalNodes = 0;
  let pv: Action[] = [];

  const startTime = Date.now();
  const tt = new TranspositionTable();

  for (let depth = 1; depth <= maxDepth; depth++) {
    try {
      const ctx: SearchContext = {
        nodes: 0,
        startTime,
        maxTimeMs,
        maxNodes,
        maxDepth,
        tt,
        weights,
        perspective,
        seed,
        rng,
      };

      const result = alphaBeta(state, depth, -Infinity, Infinity, ctx);

      if (result.bestMove) {
        bestMove = result.bestMove;
        bestScore = result.score;
        finalDepth = depth;
        finalNodes = ctx.nodes;
      }
    } catch (e) {
      if (e instanceof Error && (e.message === "TIMEOUT" || e.message === "NODE_LIMIT")) {
        break;
      }
      throw e;
    }
  }

  return {
    action: bestMove!,
    evaluation: bestScore,
    depth: finalDepth,
    nodes: finalNodes,
    timeMs: Date.now() - startTime,
    pv, // Would need to track PV properly
  };
}

// ---------------------------------------------------------------------------
// Custom Minimax Engine
// ---------------------------------------------------------------------------

export class CustomMinimaxEngine implements AIEngine {
  name = "Custom Minimax";
  private config: AIConfig = { profile: "intermediate" };
  private weights: EvaluationWeights = DEFAULT_WEIGHTS;

  configure(config: AIConfig): void {
    this.config = config;
    this.weights = createProfileWeights(config.profile);
    // Override with custom weights if provided
    if (config.aggression !== undefined) this.weights.aggression = config.aggression;
    if (config.kingSafety !== undefined) this.weights.kingSafety = config.kingSafety;
    if (config.capturePreference !== undefined) {
      // Map capture preference to material weight adjustment
      this.weights.material = 1.0 + config.capturePreference * 0.5;
    }
  }

  async chooseAction(state: GameState, legalActions: Action[], config: AIConfig): Promise<Action> {
    // Merge configs
    const mergedConfig = { ...this.config, ...config };
    this.configure(mergedConfig);

    // Filter legal actions to only those the engine should consider
    let consideredActions = legalActions;
    if (!mergedConfig.considerNonstandardActions) {
      consideredActions = legalActions.filter((a) => a.type !== "nonstandard");
    }

    if (consideredActions.length === 0) {
      throw new Error("No legal actions to consider");
    }

    // If only one legal action, return it immediately
    if (consideredActions.length === 1) {
      return consideredActions[0];
    }

    // Run iterative deepening search
    const result = iterativeDeepening(state, mergedConfig, this.weights);

    // Verify the returned action is in the legal set
    if (!consideredActions.some((a) => actionsEqual(a, result.action))) {
      // Fallback: pick highest-ordered legal move
      const ordered = orderMoves(state, consideredActions);
      return ordered[0];
    }

    return result.action;
  }

  async dispose(): Promise<void> {
    // No resources to clean up for pure TS implementation
  }
}

function isNonstandardAction(action: Action): action is NonstandardAction {
  return action.type === "nonstandard";
}

function isStandardMove(action: Action): action is StandardMove {
  return action.type !== "nonstandard";
}

function actionsEqual(a: Action, b: Action): boolean {
  if (a.type !== b.type) return false;
  if (isNonstandardAction(a) && isNonstandardAction(b)) {
    return a.actionId === b.actionId && a.source.row === b.source.row && a.source.col === b.source.col;
  }
  if (isStandardMove(a) && isStandardMove(b)) {
    return a.from.row === b.from.row &&
           a.from.col === b.from.col &&
           a.to.row === b.to.row &&
           a.to.col === b.to.col &&
           a.promotionPiece === b.promotionPiece;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------

export function createCustomMinimaxEngine(config?: AIConfig): CustomMinimaxEngine {
  const engine = new CustomMinimaxEngine();
  if (config) engine.configure(config);
  return engine;
}