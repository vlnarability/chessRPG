/**
 * Objectives Module Index
 */

// Types
export {
  Objective,
  ObjectiveType,
  ObjectiveTiming,
  ObjectivePriority,
  ObjectiveStatus,
  ObjectiveParameters,
  ZoneDefinition,
  ObjectiveRewards,
  ObjectiveDisclosure,
  ObjectiveState,
  BattleResult,
  ResultMetadata,
  ResultResolution,
  ResultResolver,
  FullRetreatConsequences,
  PartialRetreatConsequences,
  RetreatZone,
  RetreatState,
  RetreatEvaluation,
  RetreatedUnit,
  BattleState,
  UnitState,
  ObjectiveRegistry,
  ObjectiveEvaluator,
  ObjectiveEvaluation,
} from './types.js';

// Evaluators
export {
  getEvaluator,
  evaluateObjective,
  EliminateAllEvaluator,
  SurviveTurnsEvaluator,
  KingReachesSquareEvaluator,
  KeepUnitsOutOfZoneEvaluator,
  EscortEvaluator,
  DefendEvaluator,
  AssassinateEvaluator,
  TerritoryControlEvaluator,
  EscapeEvaluator,
} from './evaluators.js';

// Resolver and Retreat
export {
  ResultResolverImpl,
  createRetreatZones,
  isInRetreatZone,
  getEligibleRetreatUnits,
  evaluateRetreat,
  processRetreat,
  ObjectiveRegistryImpl,
} from './resolver.js';