import { z } from "zod";
import {
  LocalizationKeySchema,
  CURRENT_SCHEMA_VERSION,
  SchemaVersionSchema,
} from "@chess-rpg/shared-types";

/** Base schema for all content objects. */
export const BaseContentSchema = z.object({
  schemaVersion: SchemaVersionSchema.default(CURRENT_SCHEMA_VERSION),
  id: z.string().regex(
    /^[a-z][a-z0-9-]*[a-z0-9]$|^[a-z]$/,
    "Content ID must be lowercase alphanumeric with hyphens"
  ),
  nameKey: LocalizationKeySchema,
  descriptionKey: LocalizationKeySchema.optional(),
});

export type BaseContent = z.infer<typeof BaseContentSchema>;

/** Piece type enum used across content. */
export const PieceTypeSchema = z.enum([
  "king", "queen", "rook", "bishop", "knight", "pawn",
]);
export type PieceType = z.infer<typeof PieceTypeSchema>;

/** Minimal ability definition schema (fields expanded in Prompt 10). */
export const AbilitySchema = BaseContentSchema.extend({
  contentType: z.literal("ability"),
  abilityType: z.enum(["active", "passive", "triggered", "campaign"]),
});
export type AbilityDefinition = z.infer<typeof AbilitySchema>;

/** Minimal character definition schema (expanded in Prompt 09). */
export const CharacterSchema = BaseContentSchema.extend({
  contentType: z.literal("character"),
  pieceType: PieceTypeSchema,
  isUnique: z.boolean().default(false),
});
export type CharacterDefinition = z.infer<typeof CharacterSchema>;

/** Content manifest listing all loaded content by type. */
export const ContentManifestSchema = z.object({
  schemaVersion: SchemaVersionSchema,
  abilities: z.array(AbilitySchema).default([]),
  characters: z.array(CharacterSchema).default([]),
});
export type ContentManifest = z.infer<typeof ContentManifestSchema>;

/** Empty valid manifest — used by the content validator on empty content set. */
export const EMPTY_MANIFEST: ContentManifest = {
  schemaVersion: CURRENT_SCHEMA_VERSION,
  abilities: [],
  characters: [],
};
