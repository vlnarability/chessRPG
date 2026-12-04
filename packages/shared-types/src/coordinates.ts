/**
 * Variable-width/height coordinate model.
 *
 * The board dimensions are NOT fixed to 8×8.  Every coordinate
 * carries the board bounds so callers can validate without a
 * separate context object.
 */

import { z } from "zod";

// ---------------------------------------------------------------------------
// Core coordinate
// ---------------------------------------------------------------------------

/** Zero-based column index (file). Valid range: 0 .. boardWidth-1. */
export type Col = number & { readonly __brand: "Col" };
/** Zero-based row index (rank). Valid range: 0 .. boardHeight-1. */
export type Row = number & { readonly __brand: "Row" };

export const makeCol = (n: number): Col => n as Col;
export const makeRow = (n: number): Row => n as Row;

/** An (col, row) position on the board. */
export interface Coord {
  readonly col: Col;
  readonly row: Row;
}

/** Board dimensions – both dimensions are ≥ 1. */
export interface BoardDimensions {
  readonly width: number;   // number of columns
  readonly height: number;  // number of rows
}

// ---------------------------------------------------------------------------
// Zod schemas for JSON loading and validation
// ---------------------------------------------------------------------------

export const CoordSchema = z.object({
  col: z.number().int().nonnegative(),
  row: z.number().int().nonnegative(),
});

export const BoardDimensionsSchema = z.object({
  width: z.number().int().min(1),
  height: z.number().int().min(1),
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** True if `c` is within the given board dimensions. */
export function coordInBounds(c: Coord, dims: BoardDimensions): boolean {
  return (
    c.col >= 0 &&
    c.row >= 0 &&
    c.col < dims.width &&
    c.row < dims.height
  );
}

/** Equality check. */
export function coordEquals(a: Coord, b: Coord): boolean {
  return a.col === b.col && a.row === b.row;
}

/** Serialise to a compact string key suitable for use in Maps/Sets. */
export function coordKey(c: Coord): string {
  return `${c.col},${c.row}`;
}

/** Parse a coordKey back to a Coord. */
export function coordFromKey(key: string): Coord {
  const [col, row] = key.split(",").map(Number);
  return { col: makeCol(col), row: makeRow(row) };
}

/** Manhattan distance between two coordinates. */
export function manhattanDistance(a: Coord, b: Coord): number {
  return Math.abs(a.col - b.col) + Math.abs(a.row - b.row);
}

/** Chebyshev (chess king) distance between two coordinates. */
export function chebyshevDistance(a: Coord, b: Coord): number {
  return Math.max(Math.abs(a.col - b.col), Math.abs(a.row - b.row));
}

/** Return all coordinates in a rectangle [topLeft, bottomRight). */
export function rectCoords(
  topLeft: Coord,
  bottomRight: Coord,
): Coord[] {
  const coords: Coord[] = [];
  for (let r = topLeft.row; r < bottomRight.row; r++) {
    for (let c = topLeft.col; c < bottomRight.col; c++) {
      coords.push({ col: makeCol(c), row: makeRow(r) });
    }
  }
  return coords;
}

/** Return all valid coordinates for a board of given dimensions. */
export function allBoardCoords(dims: BoardDimensions): Coord[] {
  return rectCoords(
    { col: makeCol(0), row: makeRow(0) },
    { col: makeCol(dims.width), row: makeRow(dims.height) },
  );
}
