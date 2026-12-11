/**
 * Rule model per TDD §7.1
 * 
 * Fields:
 * - ID/source: Stable identifier and origin
 * - Scope: Unit, side, square, board, action, encounter
 * - Category: additive, restrictive, override, negate, immunity
 * - Priority: Resolution order within category
 * - Condition: When rule applies
 * - Effect/permission: What the rule grants or restricts
 * - Duration/expiry: How long it lasts
 * - Stacking/conflict policy: How multiple rules interact
 * - Explicit bypass targets: Which restrictions/rules are overridden
 * - Provenance: For logging/debugging
 */

export type RuleScope = 
  | 'unit'    // Applies to a specific unit
  | 'side'    // Applies to a side (player)
  | 'square'  // Applies to a specific square
  | 'board'   // Applies to the entire board
  | 'action'  // Applies to an action type
  | 'encounter';

export type RuleCategory = 
  | 'additive'     // Adds permissions or benefits
  | 'restrictive'  // Adds restrictions
  | 'override'      // Overrides other rules
  | 'negate'        // Negates effects
  | 'immunity';     // Provides immunity to effects

export interface Rule {
  /** Stable identifier and source */
  id: string;
  source: string;  // e.g., 'ability-id', 'environment', 'campaign-rule'
  
  /** What this rule applies to */
  scope: RuleScope;
  
  /** Effect category */
  category: RuleCategory;
  
  /** Priority within category (higher = more important) */
  priority: number;
  
  /** Condition for rule application */
  condition: RuleCondition;
  
  /** Effect or permission granted/restricted */
  effect: RuleEffect;
  
  /** Duration and expiry information */
  duration?: RuleDuration;
  
  /** Stacking and conflict policy */
  stacking?: RuleStacking;
  
  /** Explicit bypass targets */
  bypasses?: RuleBypass[];
  
  /** Provenance for debugging */
  provenance?: string;
}

/**
 * Rule condition - when the rule applies
 */
export interface RuleCondition {
  /** Always true (unconditional) */
  unconditional?: boolean;
  
  /** Target unit ID */
  unitId?: string;
  
  /** Target side */
  side?: 'light' | 'dark';
  
  /** Target square */
  square?: string;
  
  /** Action type filter */
  actionType?: 'move' | 'attack' | 'ability' | 'extra' | 'extra-move';
  
  /** Additional conditions */
  predicates?: RulePredicate[];
}

/**
 * Rule predicate for complex conditions
 */
export type RulePredicate = 
  | { type: 'has-status'; statusIds: string[] }
  | { type: 'no-status'; statusIds: string[] }
  | { type: 'unit-has-action'; actionCount?: number }
  | { type: 'side-has-action'; actionCount?: number }
  | { type: 'custom'; fn: (state: BattleState) => boolean };

/**
 * Rule effect - what the rule grants or restricts
 */
export interface RuleEffect {
  /** Type of effect */
  type: 'permission' | 'restriction' | 'modification';
  
  /** Effect description */
  description: string;
  
  /** Granted or restricted actions */
  actions?: RuleAction[];
  
  /** Modifier values */
  modifiers?: RuleModifiers;
  
  /** Special flags */
  flags?: RuleFlags;
}

/**
 * Rule action - specific actions affected
 */
export type RuleAction = 
  | { type: 'move'; permitted?: boolean; restrictions?: string[] }
  | { type: 'attack'; permitted?: boolean; restrictions?: string[] }
  | { type: 'ability'; permitted?: boolean; restrictions?: string[] }
  | { type: 'extra-action'; permitted?: boolean; restrictions?: string[] }
  | { type: 'extra-move'; permitted?: boolean; restrictions?: string[] }
  | { type: 'general'; description: string };

/**
 * Rule modifiers
 */
export interface RuleModifiers {
  /** Movement range modifier */
  movementRange?: number;
  
  /** Attack range modifier */
  attackRange?: number;
  
  /** Action count modifier */
  actionCount?: number;
  
  /** Other modifiers */
  [key: string]: number | boolean | undefined;
}

/**
 * Rule flags
 */
export type RuleFlags = {
  /** Can be overridden */
  overridable?: boolean;
  
  /** Consumes action */
  consumesAction?: boolean;
  
  /** Instant effect */
  instant?: boolean;
  
  /** Other flags */
  [key: string]: boolean | undefined;
};

/**
 * Rule duration
 */
export interface RuleDuration {
  /** Duration in turns */
  turns?: number;
  
  /** Duration in actions */
  actions?: number;
  
  /** Expiry condition */
  expiry?: RuleExpiry;
  
  /** Auto-remove conditions */
  autoRemove?: string[];
}

/**
 * Rule expiry
 */
export type RuleExpiry = 
  | { type: 'turn'; value: number }
  | { type: 'action'; value: number }
  | { type: 'conditional'; fn: (state: BattleState) => boolean };

/**
 * Rule stacking policy
 */
export interface RuleStacking {
  /** How multiple rules of same category stack */
  policy: 'sum' | 'max' | 'min' | 'last' | 'first' | 'exclusive';
  
  /** Can be stacked with rules of other categories */
  crossCategory?: boolean;
  
  /** Conflict resolution */
  conflict?: 'higher-priority' | 'source-order' | 'custom';
}

/**
 * Rule bypass target
 */
export type RuleBypass = 
  | { type: 'status'; statusIds: string[] }
  | { type: 'restriction'; restrictionId: string }
  | { type: 'rule'; ruleIds: string[] };

/**
 * Battle state for rule evaluation
 */
export interface BattleState {
  /** Current turn number */
  turn: number;
  
  /** Active side */
  activeSide: 'light' | 'dark';
  
  /** All units */
  units: Unit[];
  
  /** Board state */
  board: BoardState;
  
  /** Available actions */
  availableActions: Action[];
  
  /** Active statuses */
  activeStatuses: Status[];
  
  /** Action counts per unit */
  actionCounts: Record<string, number>;
  
  /** Total actions taken this turn */
  totalActions: number;
}

/**
 * Unit interface
 */
export interface Unit {
  id: string;
  type: 'pawn' | 'knight' | 'bishop' | 'rook' | 'queen' | 'king' | 'custom';
  side: 'light' | 'dark';
  position: string;
  abilities?: string[];
  statuses?: string[];
}

/**
 * Board state
 */
export interface BoardState {
  squares: Record<string, string | null>;
  blockers?: string[];
  hazards?: Hazard[];
}

/**
 * Hazard
 */
export interface Hazard {
  id: string;
  square: string;
  type: 'instant-death' | 'damage' | 'restriction' | 'movement';
  effect: string;
}

/**
 * Action
 */
export interface Action {
  id: string;
  type: 'move' | 'attack' | 'ability' | 'extra' | 'extra-move';
  unitId: string;
  target?: string;
  description: string;
}

/**
 * Status interface
 */
export interface Status {
  id: string;
  type: StatusType;
  targetUnitId: string;
  duration: number;
  source: string;
  appliedAt: number;
}

/**
 * Status type
 */
export type StatusType = 'Stun' | 'Disarmed' | 'Silenced' | 'Empowered';

/**
 * Action type enum
 */
export type ActionType = 
  | 'move'           // Normal chess move
  | 'unit-action'    // Unit-specific action
  | 'ability'        // Generic ability (not used in tests, but for future extensibility)
  | 'active-ability' // Active ability activation
  | 'triggered-ability' // Triggered ability activation
  | 'extra-action'   // Extra action (Rally, etc.)
  | 'extra-move'     // Extra move
  | 'boss-action';   // Boss action

/**
 * Rule resolver options
 */
export interface RuleResolverOptions {
  /** Apply all rules */
  applyAll?: boolean;
  
  /** Skip certain categories */
  skipCategories?: RuleCategory[];
  
  /** Custom state for evaluation */
  state?: BattleState;
}

/**
 * Rule evaluation result
 */
export interface RuleEvaluationResult {
  rule: Rule;
  applies: boolean;
  reason?: string;
  effect?: RuleEffect;
}

/**
 * Resolved permissions
 */
export interface ResolvedPermissions {
  move: boolean;
  attack: boolean;
  ability: boolean;
  extraAction: boolean;
  extraMove: boolean;
  restrictions: string[];
}

/**
 * Action record for tracking actions in the action economy
 */
export interface ActionRecord {
  id: string;
  type: ActionType;
  description?: string;
  timestamp: number;
  consumesAction?: boolean;
  consumesAbility?: boolean;
  unitId?: string;
  targets?: string[];
  duration?: number;
  effect?: RuleEffect;
}
