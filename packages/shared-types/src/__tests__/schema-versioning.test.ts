import { describe, it, expect } from "vitest";
import {
  compareSchemaVersions,
  isSchemaCompatible,
  SchemaVersionSchema,
  LocalizationKeySchema,
  CURRENT_SCHEMA_VERSION,
  MINIMUM_SUPPORTED_SCHEMA_VERSION,
} from "../schema-versioning.js";
import { makeSchemaVersion } from "../ids.js";

describe("SchemaVersionSchema", () => {
  it("accepts valid version strings", () => {
    expect(SchemaVersionSchema.safeParse("1.0").success).toBe(true);
    expect(SchemaVersionSchema.safeParse("2.14").success).toBe(true);
  });

  it("rejects invalid formats", () => {
    expect(SchemaVersionSchema.safeParse("1").success).toBe(false);
    expect(SchemaVersionSchema.safeParse("1.0.0").success).toBe(false);
    expect(SchemaVersionSchema.safeParse("v1.0").success).toBe(false);
    expect(SchemaVersionSchema.safeParse("").success).toBe(false);
  });
});

describe("compareSchemaVersions", () => {
  it("returns 0 for equal versions", () => {
    expect(compareSchemaVersions(makeSchemaVersion("1.0"), makeSchemaVersion("1.0"))).toBe(0);
  });

  it("returns -1 when a < b by major", () => {
    expect(compareSchemaVersions(makeSchemaVersion("1.5"), makeSchemaVersion("2.0"))).toBe(-1);
  });

  it("returns +1 when a > b by minor", () => {
    expect(compareSchemaVersions(makeSchemaVersion("1.5"), makeSchemaVersion("1.3"))).toBe(1);
  });
});

describe("isSchemaCompatible", () => {
  it("accepts the current schema version", () => {
    expect(isSchemaCompatible(CURRENT_SCHEMA_VERSION)).toBe(true);
  });

  it("accepts the minimum supported schema version", () => {
    expect(isSchemaCompatible(MINIMUM_SUPPORTED_SCHEMA_VERSION)).toBe(true);
  });

  it("rejects a future (too-new) major version", () => {
    expect(isSchemaCompatible(makeSchemaVersion("99.0"))).toBe(false);
  });
});

describe("LocalizationKeySchema", () => {
  it("accepts well-formed keys", () => {
    expect(LocalizationKeySchema.safeParse("ability.rally.name").success).toBe(true);
    expect(LocalizationKeySchema.safeParse("status.stun.description").success).toBe(true);
    expect(LocalizationKeySchema.safeParse("building.barracks.name").success).toBe(true);
  });

  it("rejects malformed keys", () => {
    expect(LocalizationKeySchema.safeParse("ability").success).toBe(false);
    expect(LocalizationKeySchema.safeParse("ability.rally").success).toBe(false);
    expect(LocalizationKeySchema.safeParse("Ability.Rally.Name").success).toBe(false);
    expect(LocalizationKeySchema.safeParse("").success).toBe(false);
  });
});
