import {
  BoardState,
  BoardTile,
  Piece,
  PieceType,
  PieceColor,
  Coord,
  CastlingRights,
  EnPassantTarget,
  PromotionChoice,
  Move,
  GameStatus,
  FEN,
} from '../chess';
import {
  coordInBounds,
  coordKey,
  allBoardCoords,
  isValidCoord,
  coordFromKey,
} from './coordinates';

export class BoardStateImpl {
  private width: number;
  private height: number;
  private tiles: Record<string, BoardTile>;
  private activeColor: PieceColor;
  private moveHistory: Move[];
  private castlingRights: CastlingRights;
  private enPassantTarget: EnPassantTarget;
  private halfmoveClock: number;
  private fullmoveNumber: number;

  constructor(
    width: number = 8,
    height: number = 8,
    initialFEN?: string
  ) {
    this.width = width;
    this.height = height;
    this.tiles = {};
    this.activeColor = 'w';
    this.moveHistory = [];
    this.castlingRights = { k: false, q: false };
    this.enPassantTarget = null;
    this.halfmoveClock = 0;
    this.fullmoveNumber = 1;

    if (initialFEN) {
      this.fromFEN(initialFEN);
    } else {
      this.setupStandardPosition();
    }
  }

  private setupStandardPosition(): void {
    // Standard chess setup
    const backRow: Record<PieceColor, Piece> = {
      w: { type: 'n', color: 'w', hasMoved: false },
      b: { type: 'n', color: 'b', hasMoved: false },
    };

    const pawnRow: Record<PieceColor, Piece> = {
      w: { type: 'p', color: 'w', hasMoved: false },
      b: { type: 'p', color: 'b', hasMoved: false },
    };

    for (let x = 0; x < this.width; x++) {
      for (let y = 0; y < this.height; y++) {
        const key = coordKey({ x, y });
        
        if (y === 0) {
          this.tiles[key] = backRow['b'];
        } else if (y === this.height - 1) {
          this.tiles[key] = backRow['w'];
        } else if (y === 1) {
          this.tiles[key] = pawnRow['b'];
        } else if (y === this.height - 2) {
          this.tiles[key] = pawnRow['w'];
        }
      }
    }
  }

  private fromFEN(fen: string): void {
    const parts = fen.split(' ');
    this.activeColor = parts[1] as PieceColor;
    this.halfmoveClock = parseInt(parts[3]) || 0;
    this.fullmoveNumber = parseInt(parts[4]) || 1;

    const castling = parts[2];
    this.castlingRights = {
      k: castling.includes('K'),
      q: castling.includes('Q'),
    };

    const epSquare = parts[3] === '-' ? null : coordFromKey(parts[3]);
    this.enPassantTarget = epSquare;

    this.tiles = {};
    this.moveHistory = [];

    const board = parts[0];
    let rank = 0;
    let file = 0;

    for (const char of board) {
      if (char === '/') {
        rank++;
        file = 0;
      } else if (isNaN(parseInt(char))) {
        file++;
      } else {
        const pieceChar = char.toLowerCase();
        const isWhite = parts[1] === 'w';
        const pieceType = pieceChar as PieceType;
        const piece: Piece = {
          type: pieceType,
          color: isWhite ? 'w' : 'b',
          hasMoved: pieceType === 'p',
        };
        this.tiles[coordKey({ x: file, y: rank })] = piece;
        file++;
      }
    }
  }

  public toFEN(): FEN {
    const fenParts: string[] = [];
    
    fenParts.push(this.positionString());
    fenParts.push(this.activeColor);
    fenParts.push(this.castlingString());
    fenParts.push(this.enPassantString());
    fenParts.push(this.halfmoveClock.toString());
    fenParts.push(this.fullmoveNumber.toString());

    return {
      position: fenParts[0],
      activeColor: fenParts[1],
      castling: fenParts[2],
      enPassant: fenParts[3],
      halfmove: parseInt(fenParts[4]),
      fullmove: parseInt(fenParts[5]),
    };
  }

  private positionString(): string {
    const lines: string[] = [];
    for (let y = this.height - 1; y >= 0; y--) {
      let rank = '';
      let file = 0;
      while (file < this.width) {
        const key = coordKey({ x: file, y });
        if (this.tiles[key]) {
          rank += this.tiles[key]!.type.toUpperCase();
          file++;
        } else {
          rank += ' ';
          file++;
        }
      }
      lines.push(rank);
      if (y > 0) lines.push('/');
      file = 0;
    }
    return lines.join('');
  }

  private castlingString(): string {
    let castling = '';
    if (this.castlingRights.k) castling += 'K';
    if (this.castlingRights.q) castling += 'Q';
    return castling || '-';
  }

  private enPassantString(): string {
    if (!this.enPassantTarget) return '-';
    return `${this.enPassantTarget.x},${this.enPassantTarget.y}`;
  }

  public getTile(coord: Coord): BoardTile | undefined {
    if (!isValidCoord(coord)) return undefined;
    return this.tiles[coordKey(coord)];
  }

  public setTile(coord: Coord, piece: BoardTile): void {
    if (!isValidCoord(coord)) throw new Error('Invalid coordinate');
    this.tiles[coordKey(coord)] = piece;
  }

  public getActiveColor(): PieceColor {
    return this.activeColor;
  }

  public getMoveHistory(): Move[] {
    return [...this.moveHistory];
  }

  public resetMoveHistory(): void {
    this.moveHistory = [];
  }

  public getWidth(): number {
    return this.width;
  }

  public getHeight(): number {
    return this.height;
  }

  public getTiles(): Record<string, BoardTile> {
    return { ...this.tiles };
  }

  public getCastlingRights(): CastlingRights {
    return { ...this.castlingRights };
  }

  public getEnPassantTarget(): EnPassantTarget | null {
    return this.enPassantTarget;
  }

  public getHalfmoveClock(): number {
    return this.halfmoveClock;
  }

  public getFullmoveNumber(): number {
    return this.fullmoveNumber;
  }

  public setActiveColor(color: PieceColor): void {
    this.activeColor = color;
  }

  public setCastlingRights(rights: CastlingRights): void {
    this.castlingRights = rights;
  }

  public setEnPassantTarget(target: EnPassantTarget | null): void {
    this.enPassantTarget = target;
  }

  public setHalfmoveClock(clock: number): void {
    this.halfmoveClock = clock;
  }

  public setFullmoveNumber(moveNumber: number): void {
    this.fullmoveNumber = moveNumber;
  }

  public isActive(): boolean {
    return this.getStatus() === 'active';
  }

  public getStatus(): GameStatus {
    // Placeholder - will be implemented in chess module
    return 'active';
  }

  public clone(): BoardStateImpl {
    const clone = new BoardStateImpl(
      this.width,
      this.height,
      this.toFEN().position
    );
    clone.activeColor = this.activeColor;
    clone.castlingRights = { ...this.castlingRights };
    clone.enPassantTarget = this.enPassantTarget ? { ...this.enPassantTarget } : null;
    clone.halfmoveClock = this.halfmoveClock;
    clone.fullmoveNumber = this.fullmoveNumber;
    clone.tiles = { ...this.tiles };
    return clone;
  }
}

export default BoardStateImpl;
