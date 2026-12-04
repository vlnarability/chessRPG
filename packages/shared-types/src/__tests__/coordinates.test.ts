import { describe, it, expect } from "vitest";
import {
  makeCol,
  makeRow,
  coordInBounds,
  coordEquals,
  coordKey,
  coordFromKey,
  manhattanDistance,
  chebyshevDistance,
  allBoardCoords,
  rectCoords,
  CoordSchema,
  BoardDimensionsSchema,
} from "../coordinates.js";

const dims8x8 = { width: 8, height: 8 };
const dims5x5 = { width: 5, height: 5 };

describe("coordInBounds", () => {
  it("accepts corner squares on 8×8", () => {
    expect(coordInBounds({ col: makeCol(0), row: makeRow(0) }, dims8x8)).toBe(true);
    expect(coordInBounds({ col: makeCol(7), row: makeRow(7) }, dims8x8)).toBe(true);
  });

  it("rejects out-of-bounds squares", () => {
    expect(coordInBounds({ col: makeCol(8), row: makeRow(0) }, dims8x8)).toBe(false);
    expect(coordInBounds({ col: makeCol(0), row: makeRow(8) }, dims8x8)).toBe(false);
    expect(coordInBounds({ col: makeCol(-1), row: makeRow(0) }, dims8x8)).toBe(false);
  });

  it("works for variable board sizes", () => {
    expect(coordInBounds({ col: makeCol(4), row: makeRow(4) }, dims5x5)).toBe(true);
    expect(coordInBounds({ col: makeCol(5), row: makeRow(4) }, dims5x5)).toBe(false);
  });
});

describe("coordEquals", () => {
  it("returns true for identical coords", () => {
    const a = { col: makeCol(3), row: makeRow(3) };
    expect(coordEquals(a, { col: makeCol(3), row: makeRow(3) })).toBe(true);
  });

  it("returns false for different coords", () => {
    expect(
      coordEquals({ col: makeCol(3), row: makeRow(3) }, { col: makeCol(3), row: makeRow(4) }),
    ).toBe(false);
  });
});

describe("coordKey / coordFromKey", () => {
  it("round-trips a coordinate through key serialisation", () => {
    const original = { col: makeCol(5), row: makeRow(2) };
    const key = coordKey(original);
    const restored = coordFromKey(key);
    expect(restored.col).toBe(original.col);
    expect(restored.row).toBe(original.row);
  });
});

describe("manhattanDistance", () => {
  it("computes correct distances", () => {
    expect(
      manhattanDistance({ col: makeCol(0), row: makeRow(0) }, { col: makeCol(3), row: makeRow(4) }),
    ).toBe(7);
    expect(
      manhattanDistance({ col: makeCol(2), row: makeRow(2) }, { col: makeCol(2), row: makeRow(2) }),
    ).toBe(0);
  });
});

describe("chebyshevDistance", () => {
  it("computes correct king-move distances", () => {
    // A king at (0,0) needs 3 moves to reach (3,2)
    expect(
      chebyshevDistance({ col: makeCol(0), row: makeRow(0) }, { col: makeCol(3), row: makeRow(2) }),
    ).toBe(3);
    expect(
      chebyshevDistance({ col: makeCol(1), row: makeRow(1) }, { col: makeCol(4), row: makeRow(4) }),
    ).toBe(3);
  });
});

describe("allBoardCoords", () => {
  it("returns width×height coords for 8×8", () => {
    const coords = allBoardCoords(dims8x8);
    expect(coords).toHaveLength(64);
  });

  it("returns 25 coords for 5×5", () => {
    expect(allBoardCoords(dims5x5)).toHaveLength(25);
  });

  it("every coord is in bounds", () => {
    allBoardCoords(dims5x5).forEach((c) => {
      expect(coordInBounds(c, dims5x5)).toBe(true);
    });
  });
});

describe("rectCoords", () => {
  it("returns coords in the rectangle", () => {
    const coords = rectCoords(
      { col: makeCol(1), row: makeRow(1) },
      { col: makeCol(3), row: makeRow(3) },
    );
    expect(coords).toHaveLength(4); // 2×2
  });
});

describe("Zod schemas", () => {
  it("CoordSchema validates a valid coord", () => {
    expect(CoordSchema.safeParse({ col: 3, row: 4 }).success).toBe(true);
  });

  it("CoordSchema rejects negative values", () => {
    expect(CoordSchema.safeParse({ col: -1, row: 0 }).success).toBe(false);
  });

  it("BoardDimensionsSchema validates standard sizes", () => {
    expect(BoardDimensionsSchema.safeParse({ width: 8, height: 8 }).success).toBe(true);
    expect(BoardDimensionsSchema.safeParse({ width: 10, height: 12 }).success).toBe(true);
  });

  it("BoardDimensionsSchema rejects zero or negative dimensions", () => {
    expect(BoardDimensionsSchema.safeParse({ width: 0, height: 8 }).success).toBe(false);
    expect(BoardDimensionsSchema.safeParse({ width: 8, height: -1 }).success).toBe(false);
  });
});
