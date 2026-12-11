

import {
  BoardStateImpl,
} from '../board';

import {
  Piece,
  PieceType,
  PieceColor,
  Coord,
  Move,
  GameStatus,
} from '../chess';


import {
  coordInBounds,
  coordKey,
  coordEquals,
  allBoardCoords,
  manhattanDistance,
  chebyshevDistance,
} from '../board/coordinates';


import { BoardStateImpl as Board } from '../board/state';

export class ChessEngine {
  private board: BoardStateImpl;
  private pieceValues: Record<PieceType, number> = {
    p: 1,
    n: 3,
    b: 3,
    r: 5,
    q: 9,
    k: 100,
  };

  constructor(board: BoardStateImpl) {
    this.board = board;
  }

  public getBoard(): BoardStateImpl {
    return this.board;
  }

  public generateLegalMoves(from: Coord): Move[] {
    const moves: Move[] = [];
    const piece = this.board.getTile(from);
    
    if (!piece) return moves;
    if (piece.color !== this.board.getActiveColor()) return moves;

    const pieceMoves = this.generatePieceMoves(piece, from);
    moves.push(...pieceMoves);

    // Check for king safety violations
    moves.filter(m => this.wouldPutKingInCheck(from, m));

    return moves;
  }

  private generatePieceMoves(piece: Piece, from: Coord): Move[] {
    const moves: Move[] = [];
    const { x, y } = from;
    const color = piece.color;
    const opponentColor = color === 'w' ? 'b' : 'w';

    switch (piece.type) {
      case 'p':
        return this.generatePawnMoves(from, piece);
      case 'n':
        return this.generateKnightMoves(from, piece);
      case 'b':
        return this.generateBishopMoves(from, piece);
      case 'r':
        return this.generateRookMoves(from, piece);
      case 'q':
        return this.generateQueenMoves(from, piece);
      case 'k':
        return this.generateKingMoves(from, piece);
      default:
        return [];
    }
  }

  private generatePawnMoves(from: Coord, piece: Piece): Move[] {
    const moves: Move[] = [];
    const { x, y } = from;
    const direction = piece.color === 'w' ? -1 : 1;
    const startRow = piece.color === 'w' ? 6 : 1;

    // Forward move
    const forward = { x: x, y: y + direction };
    if (coordInBounds(forward, this.board.getWidth(), this.board.getHeight())) {
      const tile = this.board.getTile(forward);
      if (!tile) {
        // Single forward move
        moves.push(this.createMove(from, forward, piece, false));
        // Double forward from start
        if (y === startRow) {
          const double = { x: x, y: y + 2 * direction };
          if (coordInBounds(double, this.board.getWidth(), this.board.getHeight())) {
            const doubleTile = this.board.getTile(double);
            if (!doubleTile) {
              moves.push(this.createMove(from, double, piece, false));
            }
          }
        }
      } else if (tile.color === piece.color === 'w' ? 'b' : 'w') {
        // Capture
        moves.push(this.createMove(from, forward, piece, false, tile));
      }
    }

    // Captures (diagonal)
    const captureOffsets = [1, -1];
    for (const offset of captureOffsets) {
      const capture = { x: x + offset, y: y + direction };
      if (coordInBounds(capture, this.board.getWidth(), this.board.getHeight())) {
        const captureTile = this.board.getTile(capture);
        if (captureTile && captureTile.color === piece.color === 'w' ? 'b' : 'w') {
          moves.push(this.createMove(from, capture, piece, false, captureTile));
        }
      }
    }

    return moves;
  }

  private generateKnightMoves(from: Coord, piece: Piece): Move[] {
    const moves: Move[] = [];
    const { x, y } = from;
    const offsets = [
      [1, 2], [-1, 2], [1, -2], [-1, -2],
      [2, 1], [-2, 1], [2, -1], [-2, -1]
    ];

    for (const [dx, dy] of offsets) {
      const to = { x: x + dx, y: y + dy };
      if (coordInBounds(to, this.board.getWidth(), this.board.getHeight())) {
        const tile = this.board.getTile(to);
        if (!tile) {
          // Empty square - can move here
          moves.push(this.createMove(from, to, piece, false));
        } else if (tile.color !== piece.color) {
          // Opponent piece - can capture
          moves.push(this.createMove(from, to, piece, false, tile));
        }

      }
    }

    return moves;
  }

  private generateBishopMoves(from: Coord, piece: Piece): Move[] {
    return this.generateSlidingMoves(from, piece, [
      [1, 1], [1, -1], [-1, 1], [-1, -1]
    ]);
  }

  private generateRookMoves(from: Coord, piece: Piece): Move[] {
    return this.generateSlidingMoves(from, piece, [
      [1, 0], [-1, 0], [0, 1], [0, -1]
    ]);
  }

  private generateQueenMoves(from: Coord, piece: Piece): Move[] {
    return this.generateSlidingMoves(from, piece, [
      [1, 1], [1, -1], [-1, 1], [-1, -1],
      [1, 0], [-1, 0], [0, 1], [0, -1]
    ]);
  }

  private generateSlidingMoves(from: Coord, piece: Piece, directions: [number, number][]): Move[] {
    const moves: Move[] = [];
    const { x, y } = from;
    const color = piece.color;
    const opponentColor = color === 'w' ? 'b' : 'w';

    for (const [dx, dy] of directions) {
      let cx = x + dx;
      let cy = y + dy;

      while (coordInBounds({ x: cx, y: cy }, this.board.getWidth(), this.board.getHeight())) {
        const tile = this.board.getTile({ x: cx, y: cy });
        if (!tile) {
          moves.push(this.createMove(from, { x: cx, y: cy }, piece, false));
        } else {
          if (tile.color === piece.color === 'w' ? 'b' : 'w') {
            moves.push(this.createMove(from, { x: cx, y: cy }, piece, false, tile));
          }
          break;
        }
        cx += dx;
        cy += dy;
      }
    }

    return moves;
  }

  private generateKingMoves(from: Coord, piece: Piece): Move[] {
    const moves: Move[] = [];
    const { x, y } = from;
    const color = piece.color;
    const opponentColor = color === 'w' ? 'b' : 'w';

    // Normal moves
    const offsets = [
      [1, 0], [-1, 0], [0, 1], [0, -1],
      [1, 1], [1, -1], [-1, 1], [-1, -1]
    ];

    for (const [dx, dy] of offsets) {
      const to = { x: x + dx, y: y + dy };
      if (coordInBounds(to, this.board.getWidth(), this.board.getHeight())) {
        const tile = this.board.getTile(to);
        if (!tile) {
          // Empty square - can move here
          moves.push(this.createMove(from, to, piece, false));
        } else if (tile.color === piece.color === 'w' ? 'b' : 'w') {
          // Opponent piece - can capture
          moves.push(this.createMove(from, to, piece, false, tile));
        }

      }
    }

    // Castling
    if (piece.type === 'k' && !piece.hasMoved && !this.isKingInCheck(from)) {
      // Kingside
      if (this.canCastleKingside(from)) {
        const rookFrom = { x: x + 3, y: y };
        const rookTo = { x: x + 1, y: y };
        if (coordInBounds(rookFrom, this.board.getWidth(), this.board.getHeight()) &&
            coordInBounds(rookTo, this.board.getWidth(), this.board.getHeight())) {
          const rook = this.board.getTile(rookFrom);
          if (rook && rook.type === 'r' && !rook.hasMoved) {
            moves.push(this.createCastlingMove(from, rookFrom, rookTo, piece));
          }
        }
      }
      // Queenside
      if (this.canCastleQueenside(from)) {
        const rookFrom = { x: x - 1, y: y };
        const rookTo = { x: x - 2, y: y };
        if (coordInBounds(rookFrom, this.board.getWidth(), this.board.getHeight()) &&
            coordInBounds(rookTo, this.board.getWidth(), this.board.getHeight())) {
          const rook = this.board.getTile(rookFrom);
          if (rook && rook.type === 'r' && !rook.hasMoved) {
            moves.push(this.createCastlingMove(from, rookFrom, rookTo, piece));
          }
        }
      }
    }

    return moves;
  }

  private canCastleKingside(from: Coord): boolean {
    const kingFrom = from;
    const kingTo = { x: from.x + 1, y: from.y };
    const rookFrom = { x: from.x + 3, y: from.y };
    
    if (!coordInBounds(kingTo, this.board.getWidth(), this.board.getHeight())) return false;
    if (!coordInBounds(rookFrom, this.board.getWidth(), this.board.getHeight())) return false;
    
    const rook = this.board.getTile(rookFrom);
    if (!rook || rook.type !== 'r' || rook.hasMoved) return false;
    
    // Check squares between
    if (!this.isSquareSafe({ x: from.x + 1, y: from.y }) ||
        !this.isSquareSafe({ x: from.x + 2, y: from.y })) {
      return false;
    }

    return true;
  }

  private canCastleQueenside(from: Coord): boolean {
    const kingFrom = from;
    const kingTo = { x: from.x - 1, y: from.y };
    const rookFrom = { x: from.x - 1, y: from.y };
    
    if (!coordInBounds(kingTo, this.board.getWidth(), this.board.getHeight())) return false;
    if (!coordInBounds(rookFrom, this.board.getWidth(), this.board.getHeight())) return false;
    
    const rook = this.board.getTile(rookFrom);
    if (!rook || rook.type !== 'r' || rook.hasMoved) return false;
    
    // Check squares between
    if (!this.isSquareSafe({ x: from.x - 1, y: from.y }) ||
        !this.isSquareSafe({ x: from.x - 2, y: from.y })) {
      return false;
    }

    return true;
  }

  private isSquareSafe(coord: Coord): boolean {
    // Check if opponent has any piece attacks this square
    const activeColor = this.board.getActiveColor();
    const opponentColor = activeColor === 'w' ? 'b' : 'w';
    
    for (const [key, tile] of Object.entries(this.board.getTiles())) {
      if (tile && tile.color === opponentColor) {
        const moves = this.generatePieceMoves(tile, {
          x: parseInt(key.split(',')[0]),
          y: parseInt(key.split(',')[1])
        });
        for (const move of moves) {
          if (coordEquals(move.to, coord)) {
            return false;
          }
        }
      }
    }
    return true;
  }

  private createMove(from: Coord, to: Coord, piece: Piece, isCastle: boolean, capture?: Piece): Move {
    const notation = this.generateNotation(from, to, piece, isCastle, capture);
    return {
      from,
      to,
      piece,
      captured: capture,
      promotion: undefined,
      enPassant: false,
      isCastle,
      side: piece.color,
      notation
    };
  }

  private createCastlingMove(from: Coord, rookFrom: Coord, rookTo: Coord, piece: Piece): Move {
    const notation = piece.color === 'w' ? 
      (piece.type === 'k' ? 'O-O' : 'O-O-O') :
      (piece.type === 'k' ? '0-0' : '0-0-0');
    return {
      from,
      to: rookTo,
      piece,
      captured: undefined,
      promotion: undefined,
      enPassant: false,
      isCastle: true,
      side: piece.color,
      notation
    };
  }

  private generateNotation(from: Coord, to: Coord, piece: Piece, isCastle: boolean, capture?: Piece): string {
    if (isCastle) return piece.type === 'k' ? 'O-O' : 'O-O-O';
    
    const file = String.fromCharCode(97 + from.x);
    const rank = to.y + 1;
    
    if (capture) {
      if (piece.type === 'p') {
        return `${file.toUpperCase()}x${file}${rank}`;
      }
      return `${piece.type.toUpperCase()}x${file}${rank}`;
    }
    
    if (piece.type === 'p') {
      return `${file}${rank}`;
    }
    
    return `${piece.type.toUpperCase()}${file}${rank}`;
  }

  private wouldPutKingInCheck(from: Coord | null, to: Coord, piece: Piece, capturedCoord: Coord | null): boolean {
    if (!piece || piece.type !== 'k') return false;
    
    const tempBoard = this.board.clone();
    if (from) {
      tempBoard.setTile(from, null);
    }
    tempBoard.setTile(to, piece);
    if (capturedCoord) {
      tempBoard.setTile(capturedCoord, null);
    }
    
    const kingPos = this.findKing(tempBoard, piece.color === 'w' ? 'b' : 'w');
    if (!kingPos) return true;
    
    const opponent = piece.color === 'w' ? 'b' : 'w';
    const engine = new ChessEngine(tempBoard);
    
    const attacks = engine.generatePieceMoves(
      tempBoard.getTile(kingPos)!,
      kingPos
    );
    
    return attacks.some(m => coordEquals(m.to, kingPos));
  }

  private isKingInCheck(kingPos: Coord): boolean {
    if (!this.board.getTile(kingPos)) return false;
    
    const kingColor = this.board.getTile(kingPos)!.color;
    const opponent = kingColor === 'w' ? 'b' : 'w';
    
    for (const [key, tile] of Object.entries(this.board.getTiles())) {
      if (tile && tile.color === opponent) {
        const moves = this.generatePieceMoves(tile, {
          x: parseInt(key.split(',')[0]),
          y: parseInt(key.split(',')[1])
        });
        for (const move of moves) {
          if (coordEquals(move.to, kingPos)) {
            return true;
          }
        }
      }
    }
    
    return false;
  }

  private findKing(board: BoardStateImpl, color: PieceColor): Coord | null {
    for (const [key, tile] of Object.entries(board.getTiles())) {
      if (tile && tile.type === 'k' && tile.color === color) {
        return { x: parseInt(key.split(',')[0]), y: parseInt(key.split(',')[1]) };
      }
    }
    return null;
  }

  public makeMove(move: Move): void {
    const from = move.from;
    const to = move.to;
    const piece = move.piece;
    
    this.board.setTile(from, null);
    this.board.setTile(to, { ...piece, hasMoved: true });
    
    if (move.captured) {
      // For regular captures, the captured piece is at the destination
      this.board.setTile(to, null);
    } else if (move.enPassant) {
      // En passant capture - remove the pawn behind the destination
      const epTarget = { x: move.from.x, y: move.to.y };
      this.board.setTile(epTarget, null);
    }
    
    if (move.enPassant) {
      const epTarget = { x: to.x, y: from.y };
      const capturedPawn = this.board.getTile(epTarget);
      if (capturedPawn) {
        this.board.setTile(epTarget, null);
      }
    }
    
    this.board.getMoveHistory().push(move);
    
    // Update halfmove clock
    if (piece.type === 'p' || move.captured) {
      this.board.setHalfmoveClock(0);
    } else {
      this.board.setHalfmoveClock(this.board.getHalfmoveClock() + 1);
    }
    
    // Switch turn
    this.board.setActiveColor(piece.color === 'w' ? 'b' : 'w');
    
    // Update castling rights
    if (piece.type === 'k') {
      this.board.setCastlingRights({ ...this.board.getCastlingRights(), k: false, q: false });
    }
    if (piece.type === 'r') {
      const rights = this.board.getCastlingRights();
      if (from.x === 0) rights.q = false;
      if (from.x === 7) rights.k = false;
      this.board.setCastlingRights(rights);
    }
    
    // Update en passant target
    this.board.setEnPassantTarget(piece.type === 'p' && Math.abs(from.y - to.y) === 2 ? { x: from.x, y: (from.y + to.y) / 2 } : null);
    
    // Update fullmove number
    if (this.board.getActiveColor() === 'b') {
      this.board.setFullmoveNumber(this.board.getFullmoveNumber() + 1);
    }
  }

  public getStatus(): GameStatus {
    // Simplified status check
    const inCheck = this.isCheck();
    const hasLegalMoves = this.hasLegalMoves();
    
    if (inCheck && !hasLegalMoves) return 'checkmate';
    if (!inCheck && !hasLegalMoves) return 'stalemate';
    if (inCheck) return 'check';
    
    return 'active';
  }

  public isCheck(): boolean {
    const kingPos = this.findKing(this.board, this.board.getActiveColor());
    if (!kingPos) return false;
    
    const opponent = this.board.getActiveColor() === 'w' ? 'b' : 'w';
    const engine = new ChessEngine(this.board);
    const attacks = engine.generatePieceMoves(
      this.board.getTile(kingPos)!,
      kingPos
    );
    
    return attacks.some(m => coordEquals(m.to, kingPos));
  }

  private hasLegalMoves(): boolean {
    for (const coord of allBoardCoords(this.board.getWidth(), this.board.getHeight())) {
      const tile = this.board.getTile(coord);
      if (tile && tile.color === this.board.getActiveColor()) {
        const moves = this.generateLegalMoves(coord);
        if (moves.length > 0) return true;
      }
    }
    return false;
  }

  public getEnPassantTarget(): Coord | null {
    return this.board.getEnPassantTarget();
  }

  public getHalfmoveClock(): number {
    return this.board.getHalfmoveClock();
  }

  public getFullmoveNumber(): number {
    return this.board.getFullmoveNumber();
  }

  public reset(): void {
    this.board = new BoardStateImpl(8, 8);
  }
}

export default ChessEngine;
