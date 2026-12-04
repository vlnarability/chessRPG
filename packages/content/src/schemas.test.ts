import { describe, it, expect } from "vitest";
import { AbilitySchema, CharacterSchema, ContentManifestSchema, EMPTY_MANIFEST } from "./schemas.js";

describe("AbilitySchema", () => {
  it("accepts a valid active ability", () => {
    const result = AbilitySchema.safeParse({
      id: "rally",
      contentType: "ability",
      abilityType: "active",
      nameKey: "ability.rally.name",
      descriptionKey: "ability.rally.description",
    });
    expect(result.success).toBe(true);
  });

  it("rejects unknown abilityType", () => {
    const result = AbilitySchema.safeParse({
      id: "rally",
      contentType: "ability",
      abilityType: "unknown",
      nameKey: "ability.rally.name",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid nameKey format", () => {
    const result = AbilitySchema.safeParse({
      id: "rally",
      contentType: "ability",
      abilityType: "active",
      nameKey: "rally",
    });
    expect(result.success).toBe(false);
  });
});

describe("CharacterSchema", () => {
  it("accepts a valid character", () => {
    const result = CharacterSchema.safeParse({
      id: "knight-errant",
      contentType: "character",
      pieceType: "knight",
      nameKey: "character.knight_errant.name",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid piece type", () => {
    const result = CharacterSchema.safeParse({
      id: "mystery",
      contentType: "character",
      pieceType: "dragon",
      nameKey: "character.mystery.name",
    });
    expect(result.success).toBe(false);
  });
});

describe("EMPTY_MANIFEST", () => {
  it("is a valid ContentManifest", () => {
    const result = ContentManifestSchema.safeParse(EMPTY_MANIFEST);
    expect(result.success).toBe(true);
  });

  it("has empty arrays for all content types", () => {
    expect(EMPTY_MANIFEST.abilities).toHaveLength(0);
    expect(EMPTY_MANIFEST.characters).toHaveLength(0);
  });
});
