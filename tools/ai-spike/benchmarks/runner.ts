/**
 * AI Feasibility Spike – Benchmark Runner
 *
 * Runs the staged benchmark suite against multiple AI engines.
 */

import type {
  AIEngine,
  AIConfig,
  AIResult,
  BenchmarkPosition,
  BenchmarkResult,
  BenchmarkSuite,
  Action,
  GameState,
  StandardMove,
} from "../src/types.js";
import { parseFEN, minimalGenerator, cloneState } from "../src/chess-rules.js";
import { ALL_BENCHMARK_POSITIONS, getPositionsByCategory } from "./positions.js";
import { createCustomMinimaxEngine } from "../src/custom-minimax.js";

// ---------------------------------------------------------------------------
// Engine Adapters
// ---------------------------------------------------------------------------

/**
 * Adapter for chess.js (rules baseline only - no search)
 */
export class ChessJsAdapter implements AIEngine {
  name = "chess.js (rules only)";
  private chess: any = null;

  async init(): Promise<void> {
    // Dynamic import for optional dependency
    try {
      const chessModule = await import("chess.js");
      this.chess = new chessModule.Chess();
    } catch {
      console.warn("[ChessJsAdapter] chess.js not available, using fallback");
      this.chess = null;
    }
  }

  configure(config: AIConfig): void {
    // chess.js doesn't have search configuration
  }

  async chooseAction(state: GameState, legalActions: Action[], config: AIConfig): Promise<Action> {
    if (!this.chess) await this.init();

    // If chess.js not available, fall back to first legal move
    if (!this.chess) {
      const standardMoves = legalActions.filter((a) => a.type !== "nonstandard");
      return standardMoves[0] || legalActions[0];
    }

    // Load position into chess.js
    const fen = stateToFEN(state);
    this.chess.load(fen);

    // Get legal moves from chess.js
    const moves = this.chess.moves({ verbose: true });
    if (moves.length === 0) throw new Error("No legal moves");

    // Pick first legal move (no search - just rules baseline)
    const move = moves[0];

    // Convert back to our action format
    return this.chessMoveToAction(move, legalActions);
  }

  private chessMoveToAction(chessMove: any, legalActions: Action[]): Action {
    // Find matching action in our legal set
    const from = this.squareToCoord(chessMove.from);
    const to = this.squareToCoord(chessMove.to);

    for (const action of legalActions) {
      if (isStandardMove(action) &&
          action.from.row === from.row && action.from.col === from.col &&
          action.to.row === to.row && action.to.col === to.col) {
        return action;
      }
    }

    // Fallback
    return legalActions[0];
  }

  private squareToCoord(square: string): { row: number; col: number } {
    const file = square.charCodeAt(0) - "a".charCodeAt(0);
    const rank = 8 - parseInt(square[1], 10);
    return { row: rank, col: file };
  }

  async dispose(): Promise<void> {
    this.chess = null;
  }
}

function isStandardMove(action: Action): action is StandardMove {
  return action.type !== "nonstandard";
}

/**
 * Stockfish WASM Adapter
 * Note: Requires stockfish.wasm to be available
 */
export class StockfishWasmAdapter implements AIEngine {
  name = "Stockfish WASM";
  private ready = false;

  async init(): Promise<void> {
    // In a real implementation, this would load Stockfish WASM
    // For the spike, we simulate the interface
    console.log("[StockfishWasmAdapter] Would load Stockfish WASM here");
    this.ready = true;
  }

  configure(config: AIConfig): void {
    // Send UCI configuration commands
  }

  async chooseAction(state: GameState, legalActions: Action[], config: AIConfig): Promise<Action> {
    if (!this.ready) await this.init();

    // Simulate Stockfish search
    // In reality, this would send position to Stockfish and get bestmove
    console.log("[StockfishWasmAdapter] Simulating Stockfish search...");

    // For spike: return a reasonable move from legal actions
    const standardMoves = legalActions.filter((a) => a.type !== "nonstandard");
    if (standardMoves.length === 0) throw new Error("No standard moves");

    // Simple heuristic: prefer captures, then center moves
    const scored = standardMoves.map((move) => ({
      move,
      score: this.scoreMove(move, state),
    }));
    scored.sort((a, b) => b.score - a.score);

    return scored[0].move;
  }

  private scoreMove(move: StandardMove, state: GameState): number {
    if (move.type === "capture" || move.type === "promotion-capture") return 1000;
    if (move.type === "promotion") return 900;
    if (move.type === "castle-kingside" || move.type === "castle-queenside") return 500;
    // Center preference
    const centerR = Math.floor(state.dimensions.height / 2);
    const centerC = Math.floor(state.dimensions.width / 2);
    const dist = Math.abs(move.to.row - centerR) + Math.abs(move.to.col - centerC);
    return 100 - dist * 10;
  }

  async dispose(): Promise<void> {
    this.ready = false;
  }
}

/**
 * Fairy-Stockfish Adapter (for variant support)
 */
export class FairyStockfishAdapter implements AIEngine {
  name = "Fairy-Stockfish";
  private ready = false;

  async init(): Promise<void> {
    console.log("[FairyStockfishAdapter] Would load Fairy-Stockfish here");
    this.ready = true;
  }

  configure(config: AIConfig): void {
    // Configure variant
  }

  async chooseAction(state: GameState, legalActions: Action[], config: AIConfig): Promise<Action> {
    if (!this.ready) await this.init();

    // Similar to Stockfish but with variant support
    const standardMoves = legalActions.filter((a) => a.type !== "nonstandard");
    if (standardMoves.length === 0) throw new Error("No standard moves");

    return standardMoves[0]; // Simplified
  }

  async dispose(): Promise<void> {
    this.ready = false;
  }
}

// ---------------------------------------------------------------------------
// Benchmark Runner
// ---------------------------------------------------------------------------

export class BenchmarkRunner implements BenchmarkSuite {
  name = "AI Feasibility Benchmark Suite";
  positions = ALL_BENCHMARK_POSITIONS;

  async run(
    engines: AIEngine[],
    configs: AIConfig[],
    positions?: BenchmarkPosition[],
  ): Promise<BenchmarkResult[]> {
    const testPositions = positions || ALL_BENCHMARK_POSITIONS;
    const results: BenchmarkResult[] = [];

    for (const engine of engines) {
      for (const config of configs) {
        for (const position of testPositions) {
          let legalActions: Action[] = [];
          try {
            const state = parseFEN(position.fen);
            legalActions = minimalGenerator.generateLegalActions(state);

            const startTime = Date.now();
            const action = await engine.chooseAction(state, legalActions, config);
            const timeMs = Date.now() - startTime;

            // Verify the action is legal
            const validProposal = minimalGenerator.isLegalAction(state, action);

            const result: AIResult = {
              action,
              evaluation: 0, // Would come from engine
              depth: config.maxDepth || 0,
              nodes: 0, // Would come from engine
              timeMs,
              pv: [],
            };

            results.push({
              position,
              engine: engine.name,
              config,
              result,
              legalActionsCount: legalActions.length,
              validProposal,
              timestamp: Date.now(),
            });

            console.log(
              `[Benchmark] ${engine.name} | ${position.name} | ${config.profile} | ` +
              `legal: ${legalActions.length} | valid: ${validProposal} | time: ${timeMs}ms`,
            );
          } catch (error) {
            console.error(`[Benchmark] Error: ${engine.name} on ${position.name}:`, error);
            results.push({
              position,
              engine: engine.name,
              config,
              result: {
                action: legalActions[0] || ({ type: "move", from: { row: 0, col: 0 }, to: { row: 0, col: 1 } } as Action),
                evaluation: 0,
                depth: 0,
                nodes: 0,
                timeMs: 0,
                pv: [],
              },
              legalActionsCount: legalActions.length,
              validProposal: false,
              timestamp: Date.now(),
            });
          }
        }
      }
    }

    return results;
  }

  // Run a single engine/config/position for focused testing
  async runSingle(
    engine: AIEngine,
    config: AIConfig,
    position: BenchmarkPosition,
  ): Promise<BenchmarkResult> {
    const state = parseFEN(position.fen);
    const legalActions = minimalGenerator.generateLegalActions(state);

    const startTime = Date.now();
    const action = await engine.chooseAction(state, legalActions, config);
    const timeMs = Date.now() - startTime;

    const validProposal = minimalGenerator.isLegalAction(state, action);

    return {
      position,
      engine: engine.name,
      config,
      result: {
        action,
        evaluation: 0,
        depth: config.maxDepth || 0,
        nodes: 0,
        timeMs,
        pv: [],
      },
      legalActionsCount: legalActions.length,
      validProposal,
      timestamp: Date.now(),
    };
  }
}

// ---------------------------------------------------------------------------
// Engine Factory
// ---------------------------------------------------------------------------

export async function createAllEngines(): Promise<AIEngine[]> {
  const engines: AIEngine[] = [];

  // Custom Minimax (always available)
  engines.push(createCustomMinimaxEngine({ profile: "intermediate" }));

  // chess.js (rules baseline)
  const chessJs = new ChessJsAdapter();
  await chessJs.init();
  engines.push(chessJs);

  // Stockfish WASM (if available)
  const stockfish = new StockfishWasmAdapter();
  await stockfish.init();
  engines.push(stockfish);

  // Fairy-Stockfish (if available)
  const fairy = new FairyStockfishAdapter();
  await fairy.init();
  engines.push(fairy);

  return engines;
}

export function createStandardConfigs(): AIConfig[] {
  return [
    { profile: "novice", maxDepth: 2, maxTimeMs: 100, seed: 12345 },
    { profile: "beginner", maxDepth: 3, maxTimeMs: 500, seed: 12345 },
    { profile: "intermediate", maxDepth: 4, maxTimeMs: 2000, seed: 12345 },
    { profile: "advanced", maxDepth: 5, maxTimeMs: 5000, seed: 12345 },
    { profile: "expert", maxDepth: 6, maxTimeMs: 10000, seed: 12345 },
    { profile: "master", maxDepth: 7, maxTimeMs: 30000, seed: 12345 },
    { profile: "gm", maxDepth: 8, maxTimeMs: 60000, seed: 12345 },
  ];
}

// ---------------------------------------------------------------------------
// Helper: FEN export (simplified)
// ---------------------------------------------------------------------------

function stateToFEN(state: GameState): string {
  let fen = "";
  for (let r = 0; r < state.dimensions.height; r++) {
    let empty = 0;
    for (let c = 0; c < state.dimensions.width; c++) {
      const piece = state.board[r][c]?.piece;
      if (piece) {
        if (empty > 0) {
          fen += empty;
          empty = 0;
        }
        const ch = piece.type[0].toUpperCase();
        fen += piece.color === "white" ? ch : ch.toLowerCase();
      } else {
        empty++;
      }
    }
    if (empty > 0) fen += empty;
    if (r < state.dimensions.height - 1) fen += "/";
  }
  fen += ` ${state.sideToMove === "white" ? "w" : "b"}`;

  let castling = "";
  if (state.castling.whiteKingside) castling += "K";
  if (state.castling.whiteQueenside) castling += "Q";
  if (state.castling.blackKingside) castling += "k";
  if (state.castling.blackQueenside) castling += "q";
  fen += ` ${castling || "-"}`;

  if (state.enPassantTarget) {
    const file = String.fromCharCode("a".charCodeAt(0) + state.enPassantTarget.col);
    const rank = 8 - state.enPassantTarget.row;
    fen += ` ${file}${rank}`;
  } else {
    fen += " -";
  }

  fen += ` ${state.halfmoveClock} ${state.fullmoveNumber}`;
  return fen;
}