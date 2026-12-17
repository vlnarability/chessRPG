/**
 * Trigger Model
 * 
 * Defines the structure and behavior of triggered abilities and game triggers.
 * 
 * TDD §7.4: Pipeline: 1. Receive structured event. 2. Collect potentially eligible
 * triggers. 3. Evaluate conditions against current state. 4. Order by priority
 * and deterministic tie-break. 5. Revalidate immediately before activation. 6.
 * Skip invalid triggers without consuming charge. 7. Consume charge at activation
 * according to definition. 8. Apply effect. 9. Emit resulting events and enqueue
 * permitted chains. 10. Enforce depth and activation caps. 11. Revalidate state
 * and pending work. 12. Return control when the chain is resolved.
 */

import type { Event, EventType } from '../events/index.js';

// =====================================================
// Trigger Definition
// =====================================================

/** Trigger categories - determines what can trigger this trigger */
export type TriggerCategory = 
  | 'ability'           // Triggered ability
  | 'game'              // Game state change (piece moved, check, etc.)
  | 'turn'              // Turn-based triggers
  | 'custom';           // Custom triggers

/** Target types - what can this trigger affect */
export type TriggerTargetType = 
  | 'self'              // Trigger on self
  | 'source'            // Trigger on event source
  | 'affected'          // Trigger on affected target
  | 'all';              // Trigger on all units

/** Trigger timing - when does the trigger activate */
export type TriggerTiming = 
  | 'immediate'         // Activate immediately
  | 'queued'            // Queue for later activation
  | 'startOfTurn'       // Activate at start of turn
  | 'endOfTurn';        // Activate at end of turn

/**
 * Trigger definition - defines when and how a trigger fires
 */
export interface TriggerDefinition {
  /** Unique stable identifier */
  id: string;
  
  /** Name for UI/debugging */
  name: string;
  
  /** Description */
  description: string;
  
  /** Category - what kind of trigger this is */
  category: TriggerCategory;
  
  /** Trigger type (event that activates this trigger) */
  eventType: string;
  
  /** Priority - lower number = higher priority */
  priority: number;
  
  /** Conditions that must be met for trigger to fire */
  conditions: TriggerCondition[];
  
  /** Target types this trigger can affect */
  targets: TriggerTargetType[];
  
  /** Timing - when does this trigger activate */
  timing: TriggerTiming;
  
  /** Charge system */
  charges: {
    /** Maximum charges available */
    max: number;
    /** Starting charges */
    start: number;
    /** Reset timing */
    reset: 'startOfTurn' | 'startOfDay' | 'permanent';
  };
  
  /** Effect to apply when trigger fires */
  effect: TriggerEffect;
  
  /** Can this trigger be configured for player choice? */
  allowsPlayerChoice: boolean;
  
  /** Can this trigger activate itself (self-triggering)? */
  selfTriggering: boolean;
  
  /** Tags for filtering/grouping */
  tags?: string[];
  
  /** Version for schema compatibility */
  version: string;
}

/**
 * Trigger condition - a requirement that must be met
 */
export interface TriggerCondition {
  /** Condition type */
  type: 'always' | 'unit' | 'state' | 'event' | 'math' | 'logic';
  
  /** Condition expression/predicate */
  expression: string;
  
  /** Condition parameters */
  parameters?: Record<string, unknown>;
  
  /** Is this condition mandatory? */
  mandatory: boolean;
}

/**
 * Trigger effect - what happens when trigger fires
 */
export interface TriggerEffect {
  /** Effect type */
  type: 'ability' | 'status' | 'movement' | 'attack' | 'modifier' | 'custom';
  
  /** Effect payload */
  payload: Record<string, unknown>;
  
  /** Effect IDs from effect system */
  effectIds?: string[];
  
  /** Duration for temporary effects */
  duration?: number;
  
  /** Stack behavior */
  stackable: boolean;
}

/**
 * Runtime trigger state - track charges and activation history
 */
export interface TriggerRecord {
  /** Reference to definition */
  definitionId: string;
  /** Definition copy (for context) */
  definition: TriggerDefinition;
  /** Current charges */
  currentCharges: number;
  /** Maximum charges */
  maxCharges: number;
  /** Last activation timestamp */
  lastActivationTime: number;
  /** Total activations */
  totalActivations: number;
  /** Current chain depth (for infinite loop prevention) */
  chainDepth: number;
  /** Tags */
  tags: string[];
}

// =====================================================
// Trigger Registry
// =====================================================

export interface TriggerRegistry {
  /** Register a trigger definition */
  register(definition: TriggerDefinition): void;
  /** Get trigger by ID */
  get(id: string): TriggerDefinition | undefined;
  /** Get all triggers */
  getAll(): TriggerDefinition[];
  /** Get triggers by event type */
  getByEventType(eventType: string): TriggerDefinition[];
  /** Get triggers by category */
  getByCategory(category: TriggerCategory): TriggerDefinition[];
  /** Get triggers matching tags */
  getWithTag(tag: string): TriggerDefinition[];
  /** Get triggers eligible for a specific event */
  getEligibleForEvent(event: Event): TriggerDefinition[];
  /** Unregister a trigger */
  unregister(id: string): boolean;
  /** Clear all triggers */
  clear(): void;
  /** Get trigger count */
  getCount(): number;
}

/**
 * In-memory trigger registry implementation
 */
export class TriggerRegistryImpl implements TriggerRegistry {
  private triggers: Map<string, TriggerDefinition> = new Map();
  
  register(definition: TriggerDefinition): void {
    this.triggers.set(definition.id, definition);
  }
  
  get(id: string): TriggerDefinition | undefined {
    return this.triggers.get(id);
  }
  
  getAll(): TriggerDefinition[] {
    return Array.from(this.triggers.values());
  }
  
  getByEventType(eventType: string): TriggerDefinition[] {
    return this.getAll().filter(t => t.eventType === eventType);
  }
  
  getByCategory(category: TriggerCategory): TriggerDefinition[] {
    return this.getAll().filter(t => t.category === category);
  }
  
  getWithTag(tag: string): TriggerDefinition[] {
    return this.getAll().filter(t => t.tags?.includes(tag));
  }
  
  getEligibleForEvent(event: Event): TriggerDefinition[] {
    // Filter by event type
    let eligible = this.getByEventType(event.type);
    
    // Additional filtering can be added based on event payload
    return eligible;
  }
  
  unregister(id: string): boolean {
    return this.triggers.delete(id);
  }
  
  clear(): void {
    this.triggers.clear();
  }
  
  getCount(): number {
    return this.triggers.size;
  }
}

// =====================================================
// Trigger Condition Evaluator
// =====================================================

export interface ConditionEvaluator {
  /** Evaluate a condition against current state */
  evaluate(condition: TriggerCondition, state: TriggerState): boolean;
  /** Evaluate multiple conditions (AND logic) */
  evaluateAll(conditions: TriggerCondition[], state: TriggerState): boolean;
}

/**
 * Trigger state - current state for condition evaluation
 */
export interface TriggerState {
  /** Current battle state */
  battle: BattleState;
  /** Current unit states */
  units: Record<string, UnitState>;
  /** Event history */
  events: Event[];
  /** Trigger records */
  triggers: Record<string, TriggerRecord>;
  /** Side whose turn it is */
  activeSide: 'player' | 'enemy';
  /** Turn number */
  turnNumber: number;
  /** Day number */
  dayNumber: number;
}

/**
 * Battle state for condition evaluation
 */
export interface BattleState {
  /** Active side */
  activeSide: 'player' | 'enemy';
  /** Turn number */
  turnNumber: number;
  /** Is checkmate */
  isCheckmate: boolean;
  /** Is stalemate */
  isStalemate: boolean;
  /** Active abilities */
  activeAbilities: Set<string>;
}

/**
 * Unit state for condition evaluation
 */
export interface UnitState {
  /** Unit ID */
  id: string;
  /** Piece type */
  pieceType: string;
  /** Current level */
  level: number;
  /** Current status */
  status: string[];
  /** Current charges for abilities */
  charges: Record<string, number>;
  /** Position */
  position: { x: number; y: number };
  /** Is alive */
  isAlive: boolean;
}

/**
 * Default condition evaluator
 */
export class DefaultConditionEvaluator implements ConditionEvaluator {
  evaluate(condition: TriggerCondition, state: TriggerState): boolean {
    switch (condition.type) {
      case 'always':
        return true;
      
      case 'unit':
        return this.evaluateUnitCondition(condition, state);
      
      case 'state':
        return this.evaluateStateCondition(condition, state);
      
      case 'event':
        return this.evaluateEventCondition(condition, state);
      
      case 'math':
        return this.evaluateMathCondition(condition, state);
      
      case 'logic':
        return this.evaluateLogicCondition(condition, state);
      
      default:
        return false;
    }
  }
  
  evaluateAll(conditions: TriggerCondition[], state: TriggerState): boolean {
    // All conditions must pass (AND logic)
    return conditions.every(c => this.evaluate(c, state));
  }
  
  private evaluateUnitCondition(condition: TriggerCondition, state: TriggerState): boolean {
    // Unit-based conditions
    return true; // Default - implement specific checks
  }
  
  private evaluateStateCondition(condition: TriggerCondition, state: TriggerState): boolean {
    // State-based conditions (turn number, day, etc.)
    return true; // Default - implement specific checks
  }
  
  private evaluateEventCondition(condition: TriggerCondition, state: TriggerState): boolean {
    // Event-based conditions
    return true; // Default - implement specific checks
  }
  
  private evaluateMathCondition(condition: TriggerCondition, state: TriggerState): boolean {
    // Math conditions (comparisons, etc.)
    return true; // Default - implement specific checks
  }
  
  private evaluateLogicCondition(condition: TriggerCondition, state: TriggerState): boolean {
    // Logic conditions (OR, NOT, combinations)
    return true; // Default - implement specific checks
  }
}
