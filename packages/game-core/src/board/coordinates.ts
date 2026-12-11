import { Coord } from '../chess/types';

export const coordInBounds = (coord: Coord, width: number, height: number): boolean =>
  coord.x >= 0 && coord.x < width && coord.y >= 0 && coord.y < height;

export const coordEquals = (a: Coord, b: Coord): boolean =>
  a.x === b.x && a.y === b.y;

export const coordKey = (coord: Coord): string => `${coord.x},${coord.y}`;

export const coordFromKey = (key: string): Coord => {
  const [x, y] = key.split(',').map(Number);
  return { x, y };
};

export const allBoardCoords = (width: number, height: number): Coord[] => {
  const coords: Coord[] = [];
  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) {
      coords.push({ x, y });
    }
  }
  return coords;
};

export const rectCoords = (x1: number, y1: number, x2: number, y2: number): Coord[] => {
  const coords: Coord[] = [];
  for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) {
    for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) {
      coords.push({ x, y });
    }
  }
  return coords;
};

export const manhattanDistance = (a: Coord, b: Coord): number =>
  Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

export const chebyshevDistance = (a: Coord, b: Coord): number =>
  Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

export const isValidCoord = (coord: Coord): boolean =>
  typeof coord.x === 'number' && typeof coord.y === 'number' &&
  Number.isInteger(coord.x) && Number.isInteger(coord.y) &&
  coord.x >= 0 && coord.y >= 0;
