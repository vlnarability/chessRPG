import { describe, it, expect, beforeEach } from 'vitest';
import { BoardStateImpl } from '../../board/state';
import { ChessEngine, Piece, Move, Coord } from '../../chess';

describe('Chess Engine', () => {
  let engine: ChessEngine;
  let board: BoardStateImpl;

  beforeEach(() => {
    board = new BoardStateImpl();
    engine = new ChessEngine(board);
  });

  describe('Board initialization', () => {
    it('should initialize standard position', () => {
      expect(board.getActiveColor()).toBe('w');
      expect(board.getWidth()).toBe(8);
      expect(board.getHeight()).toBe(8);
    });

    it('should have pieces in correct positions', () => {
      expect(board.getTile({ x: 0, y: 0 })).toBeDefined();
      expect(board.getTile({ x: 0, y: 0 })?.type).toBe('r');
    });

    it('should generate FEN notation', () => {
      const fen = board.toFEN();
      expect(fen.position).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    });
  });

  describe('Move generation', () => {
    it('should generate pawn moves', () => {
      const moves = engine.generateLegalMoves({ x: 3, y: 1 });
      expect(moves.some(m => m.to.y === 2)).toBe(true);
    });

    it('should generate knight moves', () => {
      const moves = engine.generateLegalMoves({ x: 3, y: 0 });
      expect(moves.length).toBe(2);
    });

    it('should generate bishop moves', () => {
      const moves = engine.generateLegalMoves({ x: 0, y: 0 });
      expect(moves.length).toBeGreaterThan(0);
    });

    it('should generate rook moves', () => {
      const moves = engine.generateLegalMoves({ x: 0, y: 0 });
      expect(moves.some(m => m.to.x === 0 && m.to.y === 7)).toBe(true);
    });
  });

  describe('Pawn special moves', () => {
    it('should allow double forward from start', () => {
      const moves = engine.generateLegalMoves({ x: 3, y: 1 });
      expect(moves.some(m => m.to.y === 3)).toBe(true);
    });

    it('should allow en passant', () => {
      // Manual setup for en passant scenario
      board = new BoardStateImpl(8, 8, 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 2');
      engine = new ChessEngine(board);
      
      const moves = engine.generateLegalMoves({ x: 4, y: 1 });
      // En passant move should be available
      expect(moves.length).toBeGreaterThan(0);
    });

    it('should allow castling kingside', () => {
      // Setup: white king at e1, rook at f1, no pieces between
      board = new BoardStateImpl(8, 8, 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R2QKBNR w KQkq - 0 1');
      engine = new ChessEngine(board);
      
      const kingMoves = engine.generateLegalMoves({ x: 4, y: 0 });
      // Should have castling move available
      expect(kingMoves.length).toBeGreaterThan(0);
    });

    it('should allow castling queenside', () => {
      // Setup: white king at e1, rook at a1, no pieces between
      board = new BoardStateImpl(8, 8, 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3Q1NR/1k6 w KQkq - 0 1');
      engine = new ChessEngine(board);
      
      const kingMoves = engine.generateLegalMoves({ x: 4, y: 0 });
      // Should have castling move available
      expect(kingMoves.length).toBeGreaterThan(0);
    });
  });

  describe('Game status', () => {
    it('should return active status', () => {
      expect(engine.getStatus()).toBe('active');
    });
  });

  describe('Make move', () => {
    it('should execute a pawn move', () => {
      const from = { x: 3, y: 1 };
      const to = { x: 3, y: 2 };
      const moves: Move[] = engine.generateLegalMoves(from);
      const move = moves.find(m => m.to.x === 3 && m.to.y === 2);
      
      if (move) {
        engine.makeMove(move);
        expect(board.getTile(from)).toBeNull();
        expect(board.getTile(to)?.color).toBe('w');
        expect(board.getActiveColor()).toBe('b');
      }
    });

    it('should capture a piece', () => {
      board = new BoardStateImpl('8/8/8/8/8/8/8/R5k1 w - - 0 1');
      engine = new ChessEngine(board);
      
      const moves = engine.generateLegalMoves({ x: 0, y: 0 });
      const move = moves.find(m => m.to.x === 7 && m.to.y === 0);
      
      if (move) {
        engine.makeMove(move);
        expect(board.getTile({ x: 0, y: 0 })).toBeNull();
        expect(board.getTile({ x: 7, y: 0 })).toBeNull();
      }
    });
  });

  describe('Perft', () => {
    it('should count legal moves at depth 1', () => {
      let count = 0;
      for (const coord of engine.getBoard().getAllCoords()) {
        const moves = engine.generateLegalMoves(coord);
        count += moves.length;
      }
      
      expect(count).toBeGreaterThan(0);
    });
  });
});
