/**
 * AI Feasibility Spike – Minimal Chess Rules Engine
 *
 * Implements standard chess rules plus the nonstandard action space
 * needed for benchmarking Chess RPG's AI requirements.
 */

import type {
  GameState,
  Action,
  StandardMove,
  NonstandardAction,
  Coord,
  Color,
  PieceType,
  Piece,
  Board,
  BoardDimensions,
  CastlingRights,
  LegalActionGenerator,
  ModifiedPawnFlags,
  TerrainType,
  Square,
} from "./types.js";
import { STANDARD_DIMS } from "./types.js";

// ---------------------------------------------------------------------------
// Piece & Board Helpers
// ---------------------------------------------------------------------------

export const PIECE_VALUES: Record<PieceType, number> = {
  pawn: 100,
  knight: 320,
  bishop: 330,
  rook: 500,
  queen: 900,
  king: 20000,
};

export function createEmptyBoard(dims: BoardDimensions = STANDARD_DIMS): Board {
  const board: Board = [];
  for (let r = 0; r < dims.height; r++) {
    const row: Square[] = [];
    for (let c = 0; c < dims.width; c++) {
      row.push({ piece: null });
    }
    board.push(row);
  }
  return board;
}

export function pieceAt(board: Board, coord: Coord): Piece | null {
  if (coord.row < 0 || coord.row >= board.length) return null;
  if (coord.col < 0 || coord.col >= board[0].length) return null;
  return board[coord.row][coord.col].piece;
}

export function setPiece(board: Board, coord: Coord, piece: Piece | null): void {
  if (coord.row >= 0 && coord.row < board.length && coord.col >= 0 && coord.col < board[0].length) {
    board[coord.row][coord.col].piece = piece;
  }
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => row.map((sq) => ({ piece: sq.piece ? { ...sq.piece } : null })));
}

export function cloneState(state: GameState): GameState {
  return {
    ...state,
    board: cloneBoard(state.board),
    castling: { ...state.castling },
    enPassantTarget: state.enPassantTarget ? { ...state.enPassantTarget } : null,
    modifiedPawns: state.modifiedPawns ? new Map(state.modifiedPawns) : undefined,
    terrain: state.terrain ? new Map(state.terrain) : undefined,
    pendingTriggers: state.pendingTriggers ? [...state.pendingTriggers] : undefined,
  };
}

// ---------------------------------------------------------------------------
// FEN Parsing (standard 8x8 only for spike)
// ---------------------------------------------------------------------------

export function parseFEN(fen: string): GameState {
  const parts = fen.trim().split(/\s+/);
  if (parts.length < 6) throw new Error("Invalid FEN");

  const [boardStr, sideStr, castlingStr, epStr, halfmoveStr, fullmoveStr] = parts;

  const board = createEmptyBoard(STANDARD_DIMS);
  let row = 0;
  let col = 0;

  for (const ch of boardStr) {
    if (ch === "/") {
      row++;
      col = 0;
    } else if (/[1-8]/.test(ch)) {
      col += parseInt(ch, 10);
    } else {
      const color: Color = ch === ch.toUpperCase() ? "white" : "black";
      const typeChar = ch.toLowerCase();
      const typeMap: Record<string, PieceType> = {
        p: "pawn",
        n: "knight",
        b: "bishop",
        r: "rook",
        q: "queen",
        k: "king",
      };
      const type = typeMap[typeChar];
      if (type) {
        setPiece(board, { row, col }, { type, color });
        col++;
      }
    }
  }

  const sideToMove: Color = sideStr === "w" ? "white" : "black";

  const castling: CastlingRights = {
    whiteKingside: castlingStr.includes("K"),
    whiteQueenside: castlingStr.includes("Q"),
    blackKingside: castlingStr.includes("k"),
    blackQueenside: castlingStr.includes("q"),
  };

  let enPassantTarget: Coord | null = null;
  if (epStr !== "-") {
    const file = epStr.charCodeAt(0) - "a".charCodeAt(0);
    const rank = 8 - parseInt(epStr[1], 10);
    enPassantTarget = { row: rank, col: file };
  }

  const halfmoveClock = parseInt(halfmoveStr, 10);
  const fullmoveNumber = parseInt(fullmoveStr, 10);

  return {
    board,
    sideToMove,
    castling,
    enPassantTarget,
    halfmoveClock,
    fullmoveNumber,
    dimensions: STANDARD_DIMS,
  };
}

export function stateToFEN(state: GameState): string {
  // Simplified FEN export for standard positions only
  let fen = "";
  for (let r = 0; r < state.dimensions.height; r++) {
    let empty = 0;
    for (let c = 0; c < state.dimensions.width; c++) {
      const piece = pieceAt(state.board, { row: r, col: c });
      if (piece) {
        if (empty > 0) {
          fen += empty;
          empty = 0;
        }
        const ch = piece.type[0].toUpperCase(); // P, N, B, R, Q, K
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

// ---------------------------------------------------------------------------
// Move Generation – Standard Chess
// ---------------------------------------------------------------------------

const KNIGHT_OFFSETS: Coord[] = [
  { row: -2, col: -1 }, { row: -2, col: 1 },
  { row: -1, col: -2 }, { row: -1, col: 2 },
  { row: 1, col: -2 }, { row: 1, col: 2 },
  { row: 2, col: -1 }, { row: 2, col: 1 },
];

const KING_OFFSETS: Coord[] = [
  { row: -1, col: -1 }, { row: -1, col: 0 }, { row: -1, col: 1 },
  { row: 0, col: -1 }, { row: 0, col: 1 },
  { row: 1, col: -1 }, { row: 1, col: 0 }, { row: 1, col: 1 },
];

const BISHOP_DIRS: Coord[] = [
  { row: -1, col: -1 }, { row: -1, col: 1 },
  { row: 1, col: -1 }, { row: 1, col: 1 },
];

const ROOK_DIRS: Coord[] = [
  { row: -1, col: 0 }, { row: 1, col: 0 },
  { row: 0, col: -1 }, { row: 0, col: 1 },
];

const QUEEN_DIRS = [...BISHOP_DIRS, ...ROOK_DIRS];

function pawnForward(color: Color): number {
  return color === "white" ? -1 : 1;
}

function pawnStartRank(color: Color, height: number): number {
  return color === "white" ? height - 2 : 1;
}

function pawnPromotionRank(color: Color, height: number): number {
  return color === "white" ? 0 : height - 1;
}

function isInBounds(coord: Coord, dims: BoardDimensions): boolean {
  return coord.row >= 0 && coord.row < dims.height && coord.col >= 0 && coord.col < dims.width;
}

function addCoord(a: Coord, b: Coord): Coord {
  return { row: a.row + b.row, col: a.col + b.col };
}

function coordKey(coord: Coord): string {
  return `${coord.row},${coord.col}`;
}

// ---------------------------------------------------------------------------
// King Safety – Core Invariant
// ---------------------------------------------------------------------------

export function findKing(board: Board, color: Color, dims: BoardDimensions): Coord | null {
  for (let r = 0; r < dims.height; r++) {
    for (let c = 0; c < dims.width; c++) {
      const piece = pieceAt(board, { row: r, col: c });
      if (piece && piece.type === "king" && piece.color === color) {
        return { row: r, col: c };
      }
    }
  }
  return null;
}

export function squareAttacked(
  board: Board,
  target: Coord,
  byColor: Color,
  dims: BoardDimensions,
  modifiedPawns?: Map<string, ModifiedPawnFlags>,
): boolean {
  // Pawn attacks
  const pawnDir = byColor === "white" ? -1 : 1;
  const pawnAttacks = [
    { row: target.row + pawnDir, col: target.col - 1 },
    { row: target.row + pawnDir, col: target.col + 1 },
  ];
  for (const sq of pawnAttacks) {
    if (isInBounds(sq, dims)) {
      const piece = pieceAt(board, sq);
      if (piece && piece.type === "pawn" && piece.color === byColor) {
        // Check modified pawn flags for extended attack range
        const flags = modifiedPawns?.get(coordKey(sq));
        if (flags?.range2 || flags?.range3) {
          // Extended range pawns can attack further - simplified for spike
          return true;
        }
        return true;
      }
    }
  }

  // Knight attacks
  for (const offset of KNIGHT_OFFSETS) {
    const sq = addCoord(target, offset);
    if (isInBounds(sq, dims)) {
      const piece = pieceAt(board, sq);
      if (piece && piece.type === "knight" && piece.color === byColor) return true;
    }
  }

  // King attacks (adjacent)
  for (const offset of KING_OFFSETS) {
    const sq = addCoord(target, offset);
    if (isInBounds(sq, dims)) {
      const piece = pieceAt(board, sq);
      if (piece && piece.type === "king" && piece.color === byColor) return true;
    }
  }

  // Sliding pieces (bishop/rook/queen)
  for (const dir of BISHOP_DIRS) {
    let sq = addCoord(target, dir);
    while (isInBounds(sq, dims)) {
      const piece = pieceAt(board, sq);
      if (piece) {
        if (piece.color === byColor && (piece.type === "bishop" || piece.type === "queen")) return true;
        break;
      }
      sq = addCoord(sq, dir);
    }
  }

  for (const dir of ROOK_DIRS) {
    let sq = addCoord(target, dir);
    while (isInBounds(sq, dims)) {
      const piece = pieceAt(board, sq);
      if (piece) {
        if (piece.color === byColor && (piece.type === "rook" || piece.type === "queen")) return true;
        break;
      }
      sq = addCoord(sq, dir);
    }
  }

  return false;
}

export function isInCheck(state: GameState, color: Color): boolean {
  const kingPos = findKing(state.board, color, state.dimensions);
  if (!kingPos) return false;
  const opponent: Color = color === "white" ? "black" : "white";
  return squareAttacked(state.board, kingPos, opponent, state.dimensions, state.modifiedPawns);
}

// ---------------------------------------------------------------------------
// Standard Move Generation
// ---------------------------------------------------------------------------

function generatePawnMoves(state: GameState, from: Coord, piece: Piece): StandardMove[] {
  const moves: StandardMove[] = [];
  const forward = pawnForward(piece.color);
  const startRank = pawnStartRank(piece.color, state.dimensions.height);
  const promoRank = pawnPromotionRank(piece.color, state.dimensions.height);
  const flags = state.modifiedPawns?.get(coordKey(from));

  // Single step forward
  const oneStep = { row: from.row + forward, col: from.col };
  if (isInBounds(oneStep, state.dimensions) && !pieceAt(state.board, oneStep)) {
    if (oneStep.row === promoRank) {
      for (const promoType of ["queen", "rook", "bishop", "knight"] as PieceType[]) {
        moves.push({
          type: "promotion",
          from,
          to: oneStep,
          promotionPiece: promoType,
        });
      }
    } else {
      moves.push({ type: "move", from, to: oneStep });
    }

    // Double step from start rank
    const twoStep = { row: from.row + 2 * forward, col: from.col };
    if (from.row === startRank && isInBounds(twoStep, state.dimensions) && !pieceAt(state.board, twoStep)) {
      moves.push({ type: "move", from, to: twoStep });
    }
  }

  // Modified pawn: range 2/3 forward movement
  if (flags?.range2 || flags?.range3) {
    const maxRange = flags.range3 ? 3 : 2;
    for (let step = 2; step <= maxRange; step++) {
      const target = { row: from.row + step * forward, col: from.col };
      if (isInBounds(target, state.dimensions) && !pieceAt(state.board, target)) {
        if (target.row === promoRank) {
          for (const promoType of ["queen", "rook", "bishop", "knight"] as PieceType[]) {
            moves.push({ type: "promotion", from, to: target, promotionPiece: promoType });
          }
        } else {
          moves.push({ type: "move", from, to: target });
        }
      } else {
        break; // blocked
      }
    }
  }

  // Captures (standard diagonal)
  for (const dc of [-1, 1]) {
    const target = { row: from.row + forward, col: from.col + dc };
    if (isInBounds(target, state.dimensions)) {
      const targetPiece = pieceAt(state.board, target);
      if (targetPiece && targetPiece.color !== piece.color) {
        if (target.row === promoRank) {
          for (const promoType of ["queen", "rook", "bishop", "knight"] as PieceType[]) {
            moves.push({ type: "promotion-capture", from, to: target, promotionPiece: promoType, capturedPiece: targetPiece.type });
          }
        } else {
          moves.push({ type: "capture", from, to: target, capturedPiece: targetPiece.type });
        }
      }
      // En passant
      if (state.enPassantTarget && target.row === state.enPassantTarget.row && target.col === state.enPassantTarget.col) {
        moves.push({ type: "en-passant", from, to: target });
      }
    }
  }

  // Modified pawn: multi-attack / extended capture range / multi-target / displacement
  if (flags?.multiAttack || flags?.range2 || flags?.range3 || flags?.multiTarget || flags?.displacement) {
    // For spike: generate additional capture patterns
    const maxCaptureRange = flags.range3 ? 3 : (flags.range2 ? 2 : 1);
    for (let step = 1; step <= maxCaptureRange; step++) {
      for (const dc of [-1, 1]) {
        const target = { row: from.row + step * forward, col: from.col + dc };
        if (isInBounds(target, state.dimensions)) {
          const targetPiece = pieceAt(state.board, target);
          if (targetPiece && targetPiece.color !== piece.color) {
            if (target.row === promoRank) {
              for (const promoType of ["queen", "rook", "bishop", "knight"] as PieceType[]) {
                moves.push({ type: "promotion-capture", from, to: target, promotionPiece: promoType, capturedPiece: targetPiece.type });
              }
            } else {
              moves.push({ type: "capture", from, to: target, capturedPiece: targetPiece.type });
            }
          } else if (flags?.displacement && targetPiece && targetPiece.color === piece.color) {
            // Displacement: can push own piece (simplified - just treat as move to that square)
            // Real implementation would push the piece forward
            moves.push({ type: "move", from, to: target, metadata: { displacement: true } });
          }
        }
      }
    }
  }

  return moves;
}

function generateKnightMoves(state: GameState, from: Coord, piece: Piece): StandardMove[] {
  const moves: StandardMove[] = [];
  for (const offset of KNIGHT_OFFSETS) {
    const to = addCoord(from, offset);
    if (!isInBounds(to, state.dimensions)) continue;
    const target = pieceAt(state.board, to);
    if (!target) {
      moves.push({ type: "move", from, to });
    } else if (target.color !== piece.color) {
      moves.push({ type: "capture", from, to, capturedPiece: target.type });
    }
  }
  return moves;
}

function generateSlidingMoves(state: GameState, from: Coord, piece: Piece, dirs: Coord[]): StandardMove[] {
  const moves: StandardMove[] = [];
  for (const dir of dirs) {
    let to = addCoord(from, dir);
    while (isInBounds(to, state.dimensions)) {
      const target = pieceAt(state.board, to);
      if (!target) {
        moves.push({ type: "move", from, to });
      } else {
        if (target.color !== piece.color) {
          moves.push({ type: "capture", from, to, capturedPiece: target.type });
        }
        break;
      }
      to = addCoord(to, dir);
    }
  }
  return moves;
}

function generateBishopMoves(state: GameState, from: Coord, piece: Piece): StandardMove[] {
  return generateSlidingMoves(state, from, piece, BISHOP_DIRS);
}

function generateRookMoves(state: GameState, from: Coord, piece: Piece): StandardMove[] {
  return generateSlidingMoves(state, from, piece, ROOK_DIRS);
}

function generateQueenMoves(state: GameState, from: Coord, piece: Piece): StandardMove[] {
  return generateSlidingMoves(state, from, piece, QUEEN_DIRS);
}

function generateKingMoves(state: GameState, from: Coord, piece: Piece): StandardMove[] {
  const moves: StandardMove[] = [];
  const color = piece.color;

  // Normal king moves
  for (const offset of KING_OFFSETS) {
    const to = addCoord(from, offset);
    if (!isInBounds(to, state.dimensions)) continue;
    const target = pieceAt(state.board, to);
    if (!target || target.color !== color) {
      // Check if moving into check
      const testState = cloneState(state);
      setPiece(testState.board, from, null);
      setPiece(testState.board, to, piece);
      if (!isInCheck(testState, color)) {
        moves.push(target ? { type: "capture", from, to, capturedPiece: target.type } : { type: "move", from, to });
      }
    }
  }

  // Castling
  if (color === "white") {
    // Kingside
    if (state.castling.whiteKingside &&
        !pieceAt(state.board, { row: 7, col: 5 }) &&
        !pieceAt(state.board, { row: 7, col: 6 }) &&
        !squareAttacked(state.board, { row: 7, col: 4 }, "black", state.dimensions, state.modifiedPawns) &&
        !squareAttacked(state.board, { row: 7, col: 5 }, "black", state.dimensions, state.modifiedPawns) &&
        !squareAttacked(state.board, { row: 7, col: 6 }, "black", state.dimensions, state.modifiedPawns)) {
      moves.push({ type: "castle-kingside", from, to: { row: 7, col: 6 } });
    }
    // Queenside
    if (state.castling.whiteQueenside &&
        !pieceAt(state.board, { row: 7, col: 1 }) &&
        !pieceAt(state.board, { row: 7, col: 2 }) &&
        !pieceAt(state.board, { row: 7, col: 3 }) &&
        !squareAttacked(state.board, { row: 7, col: 4 }, "black", state.dimensions, state.modifiedPawns) &&
        !squareAttacked(state.board, { row: 7, col: 3 }, "black", state.dimensions, state.modifiedPawns) &&
        !squareAttacked(state.board, { row: 7, col: 2 }, "black", state.dimensions, state.modifiedPawns)) {
      moves.push({ type: "castle-queenside", from, to: { row: 7, col: 2 } });
    }
  } else {
    // Black castling (row 0)
    if (state.castling.blackKingside &&
        !pieceAt(state.board, { row: 0, col: 5 }) &&
        !pieceAt(state.board, { row: 0, col: 6 }) &&
        !squareAttacked(state.board, { row: 0, col: 4 }, "white", state.dimensions, state.modifiedPawns) &&
        !squareAttacked(state.board, { row: 0, col: 5 }, "white", state.dimensions, state.modifiedPawns) &&
        !squareAttacked(state.board, { row: 0, col: 6 }, "white", state.dimensions, state.modifiedPawns)) {
      moves.push({ type: "castle-kingside", from, to: { row: 0, col: 6 } });
    }
    if (state.castling.blackQueenside &&
        !pieceAt(state.board, { row: 0, col: 1 }) &&
        !pieceAt(state.board, { row: 0, col: 2 }) &&
        !pieceAt(state.board, { row: 0, col: 3 }) &&
        !squareAttacked(state.board, { row: 0, col: 4 }, "white", state.dimensions, state.modifiedPawns) &&
        !squareAttacked(state.board, { row: 0, col: 3 }, "white", state.dimensions, state.modifiedPawns) &&
        !squareAttacked(state.board, { row: 0, col: 2 }, "white", state.dimensions, state.modifiedPawns)) {
      moves.push({ type: "castle-queenside", from, to: { row: 0, col: 2 } });
    }
  }

  return moves;
}

function generatePieceMoves(state: GameState, from: Coord): StandardMove[] {
  const piece = pieceAt(state.board, from);
  if (!piece || piece.color !== state.sideToMove) return [];

  switch (piece.type) {
    case "pawn": return generatePawnMoves(state, from, piece);
    case "knight": return generateKnightMoves(state, from, piece);
    case "bishop": return generateBishopMoves(state, from, piece);
    case "rook": return generateRookMoves(state, from, piece);
    case "queen": return generateQueenMoves(state, from, piece);
    case "king": return generateKingMoves(state, from, piece);
  }
}

// ---------------------------------------------------------------------------
// Nonstandard Action Generation (for AI spike benchmarking)
// ---------------------------------------------------------------------------

function generateNonstandardActions(state: GameState): NonstandardAction[] {
  const actions: NonstandardAction[] = [];

  // Ability activations (simplified for spike)
  // In real implementation, these come from character abilities
  // For benchmarking, we add some synthetic nonstandard actions

  // Example: Rally ability (global active ability allowance)
  if (state.sideToMove === "white") {
    actions.push({
      type: "nonstandard",
      actionId: "ability-rally",
      source: { row: 7, col: 4 }, // King position
      targets: [],
      metadata: { abilityId: "rally", grantsExtraAction: true },
    });
  }

  // Example: Triggered ability from a piece
  for (let r = 0; r < state.dimensions.height; r++) {
    for (let c = 0; c < state.dimensions.width; c++) {
      const piece = pieceAt(state.board, { row: r, col: c });
      if (piece && piece.color === state.sideToMove) {
        // Synthetic trigger for benchmarking
        if (piece.type === "pawn" && Math.random() < 0.1) { // 10% chance for demo
          actions.push({
            type: "nonstandard",
            actionId: `trigger-${piece.type}-${r}-${c}`,
            source: { row: r, col: c },
            targets: [],
            metadata: { triggerId: "pawn-promotion-bonus", priority: 10 },
          });
        }
      }
    }
  }

  return actions;
}

// ---------------------------------------------------------------------------
// Legal Action Generator Implementation
// ---------------------------------------------------------------------------

export class MinimalChessGenerator implements LegalActionGenerator {
  generateLegalActions(state: GameState): Action[] {
    const allMoves: StandardMove[] = [];

    // Generate all pseudo-legal moves
    for (let r = 0; r < state.dimensions.height; r++) {
      for (let c = 0; c < state.dimensions.width; c++) {
        const piece = pieceAt(state.board, { row: r, col: c });
        if (piece && piece.color === state.sideToMove) {
          allMoves.push(...generatePieceMoves(state, { row: r, col: c }));
        }
      }
    }

    // Filter for legality (king safety invariant)
    const legalMoves: StandardMove[] = [];
    for (const move of allMoves) {
      const newState = this.applyAction(state, move);
      if (!isInCheck(newState, state.sideToMove)) {
        legalMoves.push(move);
      }
    }

    // Add nonstandard actions
    const nonstandard = generateNonstandardActions(state);

    return [...legalMoves, ...nonstandard];
  }

  isLegalAction(state: GameState, action: Action): boolean {
    const legal = this.generateLegalActions(state);
    // Compare actions by their key properties
    return legal.some((a) => actionsEqual(a, action));
  }

  applyAction(state: GameState, action: Action): GameState {
    const newState = cloneState(state);

    if (action.type === "nonstandard") {
      // Nonstandard actions don't modify board state in this minimal implementation
      // They would trigger ability/trigger resolution in the full engine
      newState.sideToMove = newState.sideToMove === "white" ? "black" : "white";
      newState.fullmoveNumber += newState.sideToMove === "white" ? 1 : 0;
      return newState;
    }

    // Standard move application
    const move = action as StandardMove;
    const piece = pieceAt(newState.board, move.from);
    if (!piece) throw new Error("No piece at source");

    // Handle special moves
    switch (move.type) {
      case "castle-kingside":
        // King moves 2 squares toward rook, rook jumps over
        if (piece.color === "white") {
          setPiece(newState.board, { row: 7, col: 4 }, null);
          setPiece(newState.board, { row: 7, col: 7 }, null);
          setPiece(newState.board, { row: 7, col: 6 }, { type: "king", color: "white" });
          setPiece(newState.board, { row: 7, col: 5 }, { type: "rook", color: "white" });
        } else {
          setPiece(newState.board, { row: 0, col: 4 }, null);
          setPiece(newState.board, { row: 0, col: 7 }, null);
          setPiece(newState.board, { row: 0, col: 6 }, { type: "king", color: "black" });
          setPiece(newState.board, { row: 0, col: 5 }, { type: "rook", color: "black" });
        }
        newState.castling.whiteKingside = false;
        newState.castling.whiteQueenside = false;
        newState.castling.blackKingside = false;
        newState.castling.blackQueenside = false;
        break;

      case "castle-queenside":
        if (piece.color === "white") {
          setPiece(newState.board, { row: 7, col: 4 }, null);
          setPiece(newState.board, { row: 7, col: 0 }, null);
          setPiece(newState.board, { row: 7, col: 2 }, { type: "king", color: "white" });
          setPiece(newState.board, { row: 7, col: 3 }, { type: "rook", color: "white" });
        } else {
          setPiece(newState.board, { row: 0, col: 4 }, null);
          setPiece(newState.board, { row: 0, col: 0 }, null);
          setPiece(newState.board, { row: 0, col: 2 }, { type: "king", color: "black" });
          setPiece(newState.board, { row: 0, col: 3 }, { type: "rook", color: "black" });
        }
        newState.castling.whiteKingside = false;
        newState.castling.whiteQueenside = false;
        newState.castling.blackKingside = false;
        newState.castling.blackQueenside = false;
        break;

      case "en-passant":
        const capturedPawnRow = piece.color === "white" ? move.to.row + 1 : move.to.row - 1;
        setPiece(newState.board, move.from, null);
        setPiece(newState.board, move.to, piece);
        setPiece(newState.board, { row: capturedPawnRow, col: move.to.col }, null);
        break;

      case "promotion":
      case "promotion-capture":
        setPiece(newState.board, move.from, null);
        setPiece(newState.board, move.to, { type: move.promotionPiece!, color: piece.color });
        break;

      default:
        // Normal move/capture
        setPiece(newState.board, move.from, null);
        setPiece(newState.board, move.to, piece);
    }

    // Update castling rights
    if (piece.type === "king") {
      if (piece.color === "white") {
        newState.castling.whiteKingside = false;
        newState.castling.whiteQueenside = false;
      } else {
        newState.castling.blackKingside = false;
        newState.castling.blackQueenside = false;
      }
    }
    if (piece.type === "rook") {
      if (piece.color === "white") {
        if (move.from.col === 0) newState.castling.whiteQueenside = false;
        if (move.from.col === 7) newState.castling.whiteKingside = false;
      } else {
        if (move.from.col === 0) newState.castling.blackQueenside = false;
        if (move.from.col === 7) newState.castling.blackKingside = false;
      }
    }

    // En passant target
    if (piece.type === "pawn" && Math.abs(move.to.row - move.from.row) === 2) {
      const targetRow = (move.from.row + move.to.row) / 2;
      newState.enPassantTarget = { row: targetRow, col: move.from.col };
    } else {
      newState.enPassantTarget = null;
    }

    // Halfmove clock
    if (piece.type === "pawn" || move.type === "capture" || move.type === "promotion-capture" || move.type === "en-passant") {
      newState.halfmoveClock = 0;
    } else {
      newState.halfmoveClock++;
    }

    // Switch side
    newState.sideToMove = newState.sideToMove === "white" ? "black" : "white";
    if (newState.sideToMove === "white") newState.fullmoveNumber++;

    return newState;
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
// Export the generator instance
// ---------------------------------------------------------------------------

export const minimalGenerator = new MinimalChessGenerator();