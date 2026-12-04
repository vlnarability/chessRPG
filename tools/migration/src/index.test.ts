import { describe, it, expect } from "vitest";
import {
  registerMigration,
  getRegisteredMigrations,
  applyMigrations,
  type Migration,
} from "./index.js";
import { makeSchemaVersion } from "@chess-rpg/shared-types";

describe("migration framework (stub)", () => {
  it("applyMigrations returns data unchanged (stub passthrough)", () => {
    const data = { x: 1 };
    const result = applyMigrations(
      data,
      makeSchemaVersion("1.0"),
      makeSchemaVersion("1.0")
    );
    expect(result).toBe(data);
  });

  it("registerMigration adds to the registry", () => {
    const before = getRegisteredMigrations().length;
    const migration: Migration = {
      fromVersion: makeSchemaVersion("1.0"),
      toVersion: makeSchemaVersion("2.0"),
      migrate: (d) => d,
    };
    registerMigration(migration);
    const after = getRegisteredMigrations().length;
    expect(after).toBe(before + 1);
  });

  it("getRegisteredMigrations returns a copy (not mutable reference)", () => {
    const copy1 = getRegisteredMigrations();
    const copy2 = getRegisteredMigrations();
    expect(copy1).not.toBe(copy2);
  });
});
