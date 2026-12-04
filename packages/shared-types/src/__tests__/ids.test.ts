import { describe, it, expect } from "vitest";
import {
  makeEncounterId,
  makePieceTypeId,
  makePieceInstanceId,
  makeCharacterId,
  makeAbilityId,
  makeSchemaVersion,
} from "../ids.js";

describe("ID branded types", () => {
  it("makes an EncounterId that equals the original string at runtime", () => {
    const id = makeEncounterId("enc-001");
    expect(id).toBe("enc-001");
  });

  it("makes a PieceTypeId", () => {
    expect(makePieceTypeId("pawn")).toBe("pawn");
  });

  it("makes a PieceInstanceId", () => {
    expect(makePieceInstanceId("inst-42")).toBe("inst-42");
  });

  it("makes a CharacterId", () => {
    expect(makeCharacterId("char-king-01")).toBe("char-king-01");
  });

  it("makes an AbilityId", () => {
    expect(makeAbilityId("ability-rally")).toBe("ability-rally");
  });

  it("makes a SchemaVersion", () => {
    expect(makeSchemaVersion("1.0")).toBe("1.0");
  });
});
