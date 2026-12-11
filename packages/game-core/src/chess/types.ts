export type Coord = {
  x: number;
  y: number;
};

export type PieceType = 'k' | 'q' | 'r' | 'b' | 'n' | 'p';
export type PieceColor = 'w' | 'b';

export type Piece = {
  type: PieceType;
  color: PieceColor;
  hasMoved: boolean;
};

export type BoardTile = Piece | null;

export type BoardState = {
  width: number;
  height: number;
  tiles: Record<string, BoardTile>;
  activeColor: PieceColor;
  moveHistory: Move[];
};

export type PromotionChoice = PieceType;

export type CastlingRights = {
  k: boolean;  // King-side
  q: boolean;  // Queen-side
};

export type EnPassantTarget = Coord | null;

export type GameStatus = 
  | 'active'
  | 'check'
  | 'checkmate'
  | 'stalemate'
  | 'draw-insufficient'
  | 'draw-repetition'
  | 'draw-fifty';

export type Move = {
  from: Coord;
  to: Coord;
  piece: Piece;
  captured?: Piece;
  promotion?: PromotionChoice;
  enPassant?: boolean;
  isCastle: boolean;
  side: PieceColor;
  notation: string;
};

export type FEN = {
  position: string;
  activeColor: string;
  castling: string;
  enPassant: string;
  halfmove: number;
  fullmove: number;
};
