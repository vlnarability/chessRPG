/**
 * Stable opaque ID types for the Chess RPG domain.
 *
 * These branded string types prevent accidentally swapping IDs of
 * different entity classes at compile time.  Every ID is a plain
 * string at runtime; the brand exists only in TypeScript.
 */

/** Unique identifier for a battle/encounter definition. */
export type EncounterId = string & { readonly __brand: "EncounterId" };

/** Unique identifier for a piece-type definition (e.g. "pawn", "rook"). */
export type PieceTypeId = string & { readonly __brand: "PieceTypeId" };

/** Unique identifier for a runtime piece instance within a battle. */
export type PieceInstanceId = string & { readonly __brand: "PieceInstanceId" };

/** Unique identifier for a character definition (roster entry template). */
export type CharacterId = string & { readonly __brand: "CharacterId" };

/** Unique identifier for an ability definition. */
export type AbilityId = string & { readonly __brand: "AbilityId" };

/** Unique identifier for a status effect definition. */
export type StatusId = string & { readonly __brand: "StatusId" };

/** Unique identifier for an equipment/item definition. */
export type ItemId = string & { readonly __brand: "ItemId" };

/** Unique identifier for a trait definition. */
export type TraitId = string & { readonly __brand: "TraitId" };

/** Unique identifier for a region definition. */
export type RegionId = string & { readonly __brand: "RegionId" };

/** Unique identifier for a campaign-map node. */
export type NodeId = string & { readonly __brand: "NodeId" };

/** Unique identifier for a faction definition. */
export type FactionId = string & { readonly __brand: "FactionId" };

/** Unique identifier for a building definition. */
export type BuildingId = string & { readonly __brand: "BuildingId" };

/** Unique identifier for a quest definition. */
export type QuestId = string & { readonly __brand: "QuestId" };

/** Unique identifier for a dialogue definition. */
export type DialogueId = string & { readonly __brand: "DialogueId" };

/** Unique identifier for an objective definition. */
export type ObjectiveId = string & { readonly __brand: "ObjectiveId" };

/** Unique identifier for a campaign run instance. */
export type CampaignId = string & { readonly __brand: "CampaignId" };

/** Unique identifier for a battle run instance. */
export type BattleId = string & { readonly __brand: "BattleId" };

/** Unique identifier for a save-slot record. */
export type SaveSlotId = string & { readonly __brand: "SaveSlotId" };

/** Unique identifier for a localization string key. */
export type LocalizationKey = string & { readonly __brand: "LocalizationKey" };

/**
 * Schema version string in MAJOR.MINOR format.
 * Breaking changes increment MAJOR; additive changes increment MINOR.
 */
export type SchemaVersion = string & { readonly __brand: "SchemaVersion" };

// ---------------------------------------------------------------------------
// Constructor helpers – cast a plain string to the branded type.
// Use these instead of raw casts throughout the codebase.
// ---------------------------------------------------------------------------

export const makeEncounterId = (s: string): EncounterId => s as EncounterId;
export const makePieceTypeId = (s: string): PieceTypeId => s as PieceTypeId;
export const makePieceInstanceId = (s: string): PieceInstanceId => s as PieceInstanceId;
export const makeCharacterId = (s: string): CharacterId => s as CharacterId;
export const makeAbilityId = (s: string): AbilityId => s as AbilityId;
export const makeStatusId = (s: string): StatusId => s as StatusId;
export const makeItemId = (s: string): ItemId => s as ItemId;
export const makeTraitId = (s: string): TraitId => s as TraitId;
export const makeRegionId = (s: string): RegionId => s as RegionId;
export const makeNodeId = (s: string): NodeId => s as NodeId;
export const makeFactionId = (s: string): FactionId => s as FactionId;
export const makeBuildingId = (s: string): BuildingId => s as BuildingId;
export const makeQuestId = (s: string): QuestId => s as QuestId;
export const makeDialogueId = (s: string): DialogueId => s as DialogueId;
export const makeObjectiveId = (s: string): ObjectiveId => s as ObjectiveId;
export const makeCampaignId = (s: string): CampaignId => s as CampaignId;
export const makeBattleId = (s: string): BattleId => s as BattleId;
export const makeSaveSlotId = (s: string): SaveSlotId => s as SaveSlotId;
export const makeLocalizationKey = (s: string): LocalizationKey => s as LocalizationKey;
export const makeSchemaVersion = (s: string): SchemaVersion => s as SchemaVersion;
