/**
 * Objectives and Result Resolver System
 * 
 * TDD §7.5, §9; GDD §7.6-7.8; DECISIONS BTL-17..BTL-33
 * 
 * Implements:
 * - Data-driven objectives with evaluators
 * - Centralized result resolver with precedence
 * - Retreat system with full/partial retreat logic
 */

// =====================================================
// Objective Types
// =====================================================

/** Objective type - determines evaluation logic */
export type ObjectiveType =
  | 'eliminateAll'           // Eliminate all enemy pieces
  | 'surviveTurns'           // Survive N turns
  | 'kingReachesSquare'      // King reaches specific square
  | 'keepUnitsOutOfZone'     // Keep units out of a zone
  | 'escort'                 // Escort a unit to destination
  | 'defend'                 // Defend a unit/area for N turns
  | 'assassinate'            // Eliminate specific target
  | 'territoryControl'       // Control territory (zone) for N turns
  | 'escape';                // Escape with King to edge

/** Objective timing - when it can be completed */
export type ObjectiveTiming =
  | 'immediate'      // Can complete any time
  | 'endOfTurn'      // Evaluated at end of turn
  | 'endOfBattle';   // Evaluated at battle end

/** Objective priority for AI and disclosure */
export type ObjectivePriority = 'critical' | 'high' | 'medium' | 'low';

/** Objective completion status */
export type ObjectiveStatus = 'active' | 'completed' | 'failed' | 'hidden';

/** Objective definition - data-driven */
export interface Objective {
  /** Unique stable identifier */
  id: string;
  
  /** Display name */
  name: string;
  
  /** Description for UI */
  description: string;
  
  /** Objective type - determines evaluator */
  type: ObjectiveType;
  
  /** Type-specific parameters */
  parameters: ObjectiveParameters;
  
  /** Is this objective mandatory for victory? */
  mandatory: boolean;
  
  /** When can this objective be evaluated */
  timing: ObjectiveTiming;
  
  /** Precedence for multiple objectives (lower = higher precedence) */
  precedence: number;
  
  /** Rewards for completing this objective */
  rewards: ObjectiveRewards;
  
  /** UI disclosure rules */
  disclosure: ObjectiveDisclosure;
  
  /** AI priority weight */
  aiPriority: ObjectivePriority;
  
  /** Version for schema compatibility */
  version: string;
}

/** Type-specific parameters for each objective type */
export interface ObjectiveParameters {
  // For eliminateAll
  targetSide?: 'enemy' | 'player' | 'both';
  
  // For surviveTurns
  turns?: number;
  
  // For kingReachesSquare
  targetSquare?: string;
  kingSide?: 'player' | 'enemy';
  
  // For keepUnitsOutOfZone
  zone?: ZoneDefinition;
  allowedSides?: ('player' | 'enemy')[];
  maxUnitsInZone?: number;
  
  // For escort
  escortUnitId?: string;
  destinationSquare?: string;
  escortSide?: 'player' | 'enemy';
  
  // For defend
  defendTargetId?: string;
  defendTurns?: number;
  defendSide?: 'player' | 'enemy';
  
  // For assassinate
  targetUnitId?: string;
  assassinateTargetSide?: 'player' | 'enemy';
  
  // For territoryControl
  controlZone?: ZoneDefinition;
  controlTurns?: number;
  requiredSide?: 'player' | 'enemy';
  
  // For escape
  escapeSide?: 'player' | 'enemy';
  escapeEdge?: 'top' | 'bottom' | 'left' | 'right';
  
  // Generic
  [key: string]: unknown;
}

/** Zone definition for territory/zone objectives */
export interface ZoneDefinition {
  /** Zone type */
  type: 'rectangle' | 'circle' | 'squares';
  /** Center or top-left */
  x: number;
  y: number;
  /** Width/radius or square list */
  width?: number;
  height?: number;
  radius?: number;
  squares?: string[];
}

/** Rewards for completing an objective */
export interface ObjectiveRewards {
  /** Gold reward */
  gold?: number;
  /** Prestige reward */
  prestige?: number;
  /** XP reward (shared) */
  xp?: number;
  /** Per-unit XP bonus */
  unitXp?: number;
  /** Items/equipment */
  items?: string[];
  /** Unlocks */
  unlocks?: string[];
}

/** UI disclosure rules */
export interface ObjectiveDisclosure {
  /** Show in objectives panel from start */
  visibleFromStart: boolean;
  /** Reveal when this event occurs */
  revealOnEvent?: string;
  /** Reveal after this turn */
  revealAfterTurn?: number;
  /** Show progress indicator */
  showProgress: boolean;
  /** Hide when completed */
  hideOnComplete: boolean;
}

/** Runtime objective state */
export interface ObjectiveState {
  /** Reference to definition */
  definitionId: string;
  /** Current status */
  status: ObjectiveStatus;
  /** Progress value (0-1 or type-specific) */
  progress: number;
  /** Turn when completed/failed */
  completedTurn?: number;
  /** Turn when failed */
  failedTurn?: number;
  /** Additional state data */
  data: Record<string, unknown>;
}

// =====================================================
// Battle Result System
// =====================================================

/** Battle result types */
export type BattleResult =
  | 'Victory'              // Checkmate or mandatory objectives met
  | 'ObjectiveVictory'     // Optional objectives met without checkmate
  | 'Defeat'               // King captured or mandatory defeat
  | 'Draw'                 // Stalemate
  | 'FullRetreat'          // All survivors evacuated
  | 'PartialRetreat'       // King only evacuated
  | 'KingCaptured';        // Player King captured (explicit defeat)

/** Result metadata for logging/replay */
export interface ResultMetadata {
  /** Primary result */
  result: BattleResult;
  /** Turn when battle ended */
  endTurn: number;
  /** Side that won (if applicable) */
  winningSide?: 'player' | 'enemy';
  /** Objectives completed */
  objectivesCompleted: string[];
  /** Objectives failed */
  objectivesFailed: string[];
  /** Checkmate occurred */
  checkmate: boolean;
  /** Stalemate occurred */
  stalemate: boolean;
  /** King captured */
  kingCaptured: boolean;
  /** Retreat type */
  retreatType?: 'full' | 'partial' | 'boss';
  /** Units that retreated */
  retreatedUnits: string[];
  /** Units lost */
  lostUnits: string[];
  /** Casualties before retreat */
  casualties: string[];
  /** Gold earned */
  goldEarned: number;
  /** Prestige earned */
  prestigeEarned: number;
  /** XP earned */
  xpEarned: number;
  /** Day advanced */
  dayAdvanced: boolean;
  /** Mission-specific data */
  missionData?: Record<string, unknown>;
}

/** Full retreat consequence data (mode-neutral per BTL-17..BTL-33) */
export interface FullRetreatConsequences {
  /** No victory gold */
  victoryGold: 0;
  /** No victory prestige */
  victoryPrestige: 0;
  /** No survival XP */
  survivalXp: 0;
  /** Capture XP retained */
  captureXpRetained: boolean;
  /** Day advances */
  dayAdvances: boolean;
  /** Node not completed */
  nodeCompleted: false;
  /** Survivors and equipment kept */
  survivorsKept: boolean;
  /** Equipment kept */
  equipmentKept: boolean;
  /** Earlier casualties persist */
  casualtiesPersist: boolean;
  /** Fallen/abandoned equipment not recovered */
  abandonedEquipmentLost: boolean;
  /** Retries allowed */
  retriesAllowed: boolean;
}

/** Partial retreat consequence data */
export interface PartialRetreatConsequences {
  /** Counts as defeat for mission completion */
  countsAsDefeat: true;
  /** No rewards */
  rewards: 'none';
  /** King captured flag for progression */
  kingCaptured: true;
  /** Day advances */
  dayAdvances: boolean;
  /** Node not completed */
  nodeCompleted: false;
  /** Survivors and equipment kept */
  survivorsKept: boolean;
  /** Casualties persist */
  casualtiesPersist: boolean;
  /** Retries allowed */
  retriesAllowed: boolean;
}

// =====================================================
// Retreat System
// =====================================================

/** Retreat zone definition */
export interface RetreatZone {
  /** Side this zone belongs to */
  side: 'player' | 'enemy';
  /** Rows that constitute the retreat zone (0-indexed from side's edge) */
  rows: number[];
  /** Minimum row to be considered "in zone" */
  minRow: number;
  /** Maximum row to be considered "in zone" */
  maxRow: number;
}

/** Retreat state for a battle */
export interface RetreatState {
  /** Is retreat in progress */
  inProgress: boolean;
  /** Units that have retreated */
  retreatedUnits: Map<string, RetreatedUnit>;
  /** Units eligible for retreat */
  eligibleUnits: Set<string>;
  /** Retreat started turn */
  startedTurn?: number;
  /** Retreat completed turn */
  completedTurn?: number;
  /** Retreat type */
  type?: 'full' | 'partial' | 'boss';
}

/** Unit that has retreated */
export interface RetreatedUnit {
  /** Unit ID */
  unitId: string;
  /** Turn retreated */
  turn: number;
  /** Was in retreat zone */
  inZone: boolean;
  /** Equipment kept */
  equipmentKept: boolean;
}

/** Retreat evaluation result */
export interface RetreatEvaluation {
  /** Can retreat be initiated */
  canRetreat: boolean;
  /** Reason if cannot retreat */
  reason?: string;
  /** Units that would retreat */
  eligibleUnits: string[];
  /** Units that would be left behind */
  leftBehind: string[];
  /** Would be full or partial retreat */
  retreatType: 'full' | 'partial' | 'none';
  /** Mission restrictions */
  missionRestrictions?: string[];
}

// =====================================================
// Objective Evaluator Interface
// =====================================================

/** Objective evaluator - evaluates objective completion */
export interface ObjectiveEvaluator {
  /** Evaluate objective progress given current battle state */
  evaluate(objective: Objective, state: BattleState, objectiveState: ObjectiveState): ObjectiveEvaluation;
  
  /** Get objective type this evaluator handles */
  getType(): ObjectiveType;
}

/** Objective evaluation result */
export interface ObjectiveEvaluation {
  /** Current status */
  status: ObjectiveStatus;
  /** Progress (0-1) */
  progress: number;
  /** Is completed */
  completed: boolean;
  /** Is failed */
  failed: boolean;
  /** Additional data */
  data?: Record<string, unknown>;
}

/** Battle state for objective evaluation */
export interface BattleState {
  /** Current turn number */
  turnNumber: number;
  /** Active side */
  activeSide: 'player' | 'enemy';
  /** All units on board */
  units: Map<string, UnitState>;
  /** King positions */
  kings: Map<'player' | 'enemy', { id: string; position: { x: number; y: number } }>;
  /** Captured units this battle */
  capturedUnits: string[];
  /** Units that have retreated */
  retreatedUnits: string[];
  /** Casualties (units lost before retreat) */
  casualties: string[];
  /** Is retreat in progress */
  retreatInProgress: boolean;
  /** King captured flag */
  kingCaptured: boolean;
  /** Is checkmate */
  isCheckmate: boolean;
  /** Is stalemate */
  isStalemate: boolean;
  /** Check status */
  checkStatus: Map<string, boolean>;
  /** Event history */
  events: any[];
  /** Objective states */
  objectives: Map<string, ObjectiveState>;
}

/** Unit state for evaluation */
export interface UnitState {
  /** Unit ID */
  id: string;
  /** Piece type */
  pieceType: string;
  /** Side */
  side: 'player' | 'enemy';
  /** Position */
  position: { x: number; y: number };
  /** Is alive */
  isAlive: boolean;
  /** Current HP */
  hp: number;
  /** Max HP */
  maxHp: number;
  /** Equipment */
  equipment: string[];
  /** Status effects */
  status: string[];
}

// =====================================================
// Result Resolver
// =====================================================

/** Result resolver - determines battle outcome */
export interface ResultResolver {
  /** Resolve battle result from current state */
  resolve(state: BattleState, objectives: ObjectiveState[], objectiveDefs: Map<string, Objective>): ResultResolution;
}

/** Result resolution output */
export interface ResultResolution {
  /** Final result */
  result: BattleResult;
  /** Metadata for logging */
  metadata: ResultMetadata;
  /** Consequences (for retreat) */
  consequences?: FullRetreatConsequences | PartialRetreatConsequences;
  /** Should battle continue */
  continue: boolean;
  /** Reason for result */
  reason: string;
}

// =====================================================
// Objective Registry
// =====================================================

export interface ObjectiveRegistry {
  /** Register an objective definition */
  register(objective: Objective): void;
  /** Get objective by ID */
  get(id: string): Objective | undefined;
  /** Get all objectives */
  getAll(): Objective[];
  /** Get objectives by type */
  getByType(type: ObjectiveType): Objective[];
  /** Get mandatory objectives */
  getMandatory(): Objective[];
  /** Get optional objectives */
  getOptional(): Objective[];
  /** Unregister objective */
  unregister(id: string): boolean;
  /** Clear all */
  clear(): void;
}