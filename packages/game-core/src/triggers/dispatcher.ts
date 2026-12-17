/**
 * Trigger Dispatcher
 * 
 * Pipeline for collecting, evaluating, ordering, and executing triggers with
 * revalidation and chain management.
 * 
 * TDD §7.4: Pipeline: 1. Receive structured event. 2. Collect potentially eligible
 * triggers. 3. Evaluate conditions against current state. 4. Order by priority
 * and deterministic tie-break. 5. Revalidate immediately before activation. 6.
 * Skip invalid triggers without consuming charge. 7. Consume charge at activation
 * according to definition. 8. Apply effect. 9. Emit resulting events and enqueue
 * permitted chains. 10. Enforce depth and activation caps. 11. Revalidate state
 * and pending work. 12. Return control when the chain is resolved.
 */

import type { 
  TriggerDefinition, 
  TriggerRecord, 
  TriggerState, 
  ConditionEvaluator,
  TriggerCategory 
} from './types.js';
import { DefaultConditionEvaluator } from './types.js';
import type { Event, EventType, EventRegistry } from '../events/index.js';

// =====================================================
// Pipeline State
// =====================================================

export interface PipelineState {
  /** Events being processed */
  events: Event[];
  /** Triggers being evaluated */
  triggers: TriggerDefinition[];
  /** Records of triggered abilities */
  records: Map<string, TriggerRecord>;
  /** Event history for condition evaluation */
  history: Event[];
  /** Maximum chain depth */
  maxChainDepth: number;
  /** Maximum activations per turn */
  maxActivationsPerTurn: number;
  /** Current chain depth */
  currentChainDepth: number;
  /** Activations this turn */
  activationsThisTurn: number;
  /** Side whose turn it is */
  activeSide: 'player' | 'enemy';
  /** Turn number */
  turnNumber: number;
}

// =====================================================
// Revalidation System (BTL-12)
// =====================================================

export interface Revalidator {
  /** Revalidate a trigger before activation */
  revalidate(trigger: TriggerDefinition, state: TriggerState, record: TriggerRecord): boolean;
  /** Revalidate all triggers in a batch */
  revalidateAll(triggers: TriggerDefinition[], state: TriggerState, records: Map<string, TriggerRecord>): TriggerDefinition[];
}

/**
 * Default revalidator - checks conditions, charges, and activation limits
 */
export class DefaultRevalidator implements Revalidator {
  private evaluator: ConditionEvaluator;
  
  constructor(evaluator?: ConditionEvaluator) {
    this.evaluator = evaluator || new DefaultConditionEvaluator();
  }
  
  revalidate(trigger: TriggerDefinition, state: TriggerState, record: TriggerRecord): boolean {
    // Check 1: Conditions still met
    const conditionsMet = this.evaluator.evaluateAll(trigger.conditions, state);
    if (!conditionsMet) {
      return false;
    }
    
    // Check 2: Has charges
    if (record.currentCharges <= 0) {
      return false;
    }
    
    // Check 3: Not at activation limit this turn
    if (state.activationsThisTurn >= state.maxActivationsPerTurn) {
      return false;
    }
    
    // Check 4: Not at chain depth limit
    if (state.currentChainDepth >= state.maxChainDepth) {
      return false;
    }
    
    // Check 5: Turn number hasn't changed (for turn-based triggers)
    if (trigger.timing === 'startOfTurn' || trigger.timing === 'endOfTurn') {
      if (state.turnNumber !== record.lastActivationTime / 1000) {
        return false;
      }
    }
    
    return true;
  }
  
  revalidateAll(triggers: TriggerDefinition[], state: TriggerState, records: Map<string, TriggerRecord>): TriggerDefinition[] {
    return triggers.filter(trigger => {
      const record = records.get(trigger.id);
      if (!record) {
        return false;
      }
      return this.revalidate(trigger, state, record);
    });
  }
}

// =====================================================
// Trigger Dispatcher
// =====================================================

export interface TriggerDispatcher {
  /** Dispatch an event through the pipeline */
  dispatch(event: Event): Promise<void>;
  /** Dispatch multiple events */
  dispatchBatch(events: Event[]): Promise<void>;
  /** Get activation count for this turn */
  getActivationsThisTurn(): number;
  /** Get current chain depth */
  getChainDepth(): number;
  /** Reset turn state */
  resetTurn(): void;
}

/**
 * TriggerDispatcher - implements the full pipeline
 */
export class TriggerDispatcher implements TriggerDispatcher {
  private registry: TriggerRegistry;
  private evaluator: ConditionEvaluator;
  private revalidator: Revalidator;
  private state: PipelineState;
  private chainStack: Array<TriggerDefinition[]> = [];
  private readonly maxChainDepth: number;
  private readonly maxActivationsPerTurn: number;
  
  constructor(
    registry: TriggerRegistry,
    evaluator?: ConditionEvaluator,
    revalidator?: Revalidator,
    maxChainDepth = 5,
    maxActivationsPerTurn = 3
  ) {
    this.registry = registry;
    this.evaluator = evaluator || new DefaultConditionEvaluator();
    this.revalidator = revalidator || new DefaultRevalidator(evaluator);
    this.maxChainDepth = maxChainDepth;
    this.maxActivationsPerTurn = maxActivationsPerTurn;
    this.initializeState();
  }
  
  private initializeState(): void {
    this.state = {
      events: [],
      triggers: [],
      records: new Map(),
      history: [],
      maxChainDepth: this.maxChainDepth,
      maxActivationsPerTurn: this.maxActivationsPerTurn,
      currentChainDepth: 0,
      activationsThisTurn: 0,
      activeSide: 'player',
      turnNumber: 0,
    };
  }
  
  /** Dispatch an event through the pipeline */
  async dispatch(event: Event): Promise<void> {
    try {
      await this.processEvent(event);
    } catch (error) {
      console.error('[TriggerDispatcher] Error dispatching event:', event.type, error);
      throw error;
    }
  }
  
  /** Dispatch multiple events */
  async dispatchBatch(events: Event[]): Promise<void> {
    for (const event of events) {
      await this.dispatch(event);
    }
  }
  
  private async processEvent(event: Event): Promise<void> {
    // Step 1: Add to history
    this.state.history.push(event);
    this.state.events.push(event);
    
    // Step 2: Collect potentially eligible triggers
    const eligible = this.collectEligibleTriggers(event);
    
    // Step 2.5: Ensure records exist for eligible triggers
    this.ensureRecords(eligible);
    
    // Step 3: Evaluate conditions
    const evaluated = this.evaluateConditions(eligible, event);
    
    // Step 4: Order by priority
    const ordered = this.orderByPriority(evaluated);
    
    // Step 5-12: Process triggers in order
    for (const trigger of ordered) {
      await this.processTrigger(trigger, event);
    }
    
    // Emit completion event if needed
    if (this.state.events.length > 0) {
      this.emitEvent({
        type: 'TriggersProcessed',
        payload: {
          eventId: event.id,
          processedCount: ordered.length,
          activatedCount: this.state.activationsThisTurn,
        },
        correlationId: event.correlationId,
        source: 'triggers',
      });
    }
  }
  
  /** Ensure TriggerRecords exist for all eligible triggers */
  private ensureRecords(triggers: TriggerDefinition[]): void {
    for (const trigger of triggers) {
      if (!this.state.records.has(trigger.id)) {
        this.state.records.set(trigger.id, {
          definitionId: trigger.id,
          definition: trigger,
          currentCharges: trigger.charges.start,
          maxCharges: trigger.charges.max,
          lastActivationTime: 0,
          totalActivations: 0,
          chainDepth: 0,
          tags: trigger.tags || [],
        });
      }
    }
  }
  
  private collectEligibleTriggers(event: Event): TriggerDefinition[] {
    // Get all triggers for this event type
    const triggers = this.registry.getEligibleForEvent(event);
    
    // Filter by timing (immediate vs queued)
    const now = Date.now();
    const eligible = triggers.filter(trigger => {
      if (trigger.timing === 'startOfTurn') {
        return now >= (this.state.turnNumber * 1000);
      }
      if (trigger.timing === 'endOfTurn') {
        return now >= (this.state.turnNumber * 1000) + 5000; // Assume 5s per turn
      }
      return true; // immediate or custom
    });
    
    return eligible;
  }
  
  private evaluateConditions(triggers: TriggerDefinition[], event: Event): TriggerDefinition[] {
    // Build trigger state for condition evaluation
    const state = this.buildTriggerState(event);
    
    // Evaluate each trigger
    return triggers.filter(trigger => {
      const record = this.state.records.get(trigger.id);
      if (!record) {
        return false;
      }
      
      const conditionsMet = this.evaluator.evaluateAll(trigger.conditions, state);
      return conditionsMet;
    });
  }
  
  private orderByPriority(triggers: TriggerDefinition[]): TriggerDefinition[] {
    // Sort by priority (lower number = higher priority)
    return triggers.sort((a: TriggerDefinition, b: TriggerDefinition) => a.priority - b.priority);
  }
  
  private async processTrigger(trigger: TriggerDefinition, event: Event): Promise<void> {
    const record = this.state.records.get(trigger.id);
    if (!record) {
      return;
    }
    
    // Step 5: Revalidate immediately before activation
    const valid = this.revalidator.revalidate(trigger, this.state, record);
    if (!valid) {
      return; // Skip invalid triggers without consuming charge
    }
    
    // Step 6-7: Consume charge at activation
    record.currentCharges--;
    record.totalActivations++;
    record.lastActivationTime = Date.now();
    
    // Step 8: Apply effect
    await this.applyEffect(trigger, event, record);
    
    // Step 9: Emit resulting events
    this.emitEventsForTrigger(trigger, event, record);
    
    // Step 10: Enqueue permitted chains
    await this.processChains(trigger, event, record);
    
    // Update counters
    this.state.activationsThisTurn++;
  }
  
  private async applyEffect(trigger: TriggerDefinition, event: Event, record: TriggerRecord): Promise<void> {
    // Apply the effect defined by the trigger
    // This is where the actual game logic happens
    console.log(`[TriggerDispatcher] Applying effect for trigger ${trigger.id}`);
    
    // Example: Apply status effect
    if (trigger.effect.type === 'status') {
      // Status effect application would go here
      // This would interact with the status system
    }
    
    // Example: Apply ability
    if (trigger.effect.type === 'ability') {
      // Ability activation would go here
      // This would interact with the ability system
    }
  }
  
  private emitEventsForTrigger(trigger: TriggerDefinition, event: Event, record: TriggerRecord): void {
    // Emit events based on the trigger effect
    // Example: AbilityActivated event
    if (trigger.effect.type === 'ability') {
      this.emitEvent({
        type: 'AbilityActivated',
        payload: {
          abilityId: trigger.id,
          unitId: event.payload.unitId || 'unknown',
          abilityType: 'triggered',
          effectIds: trigger.effect.effectIds,
        },
        correlationId: event.correlationId,
        source: 'triggers',
      });
    }
  }
  
  private async processChains(trigger: TriggerDefinition, event: Event, record: TriggerRecord): Promise<void> {
    // Check if this trigger can spawn chains
    if (!trigger.selfTriggering || record.currentCharges <= 0) {
      return;
    }
    
    // Save current depth
    const currentDepth = this.state.currentChainDepth;
    this.state.currentChainDepth++;
    
    // Check against limits
    if (this.state.currentChainDepth > this.state.maxChainDepth) {
      this.state.currentChainDepth = currentDepth;
      return; // Max depth exceeded
    }
    
    if (this.state.activationsThisTurn >= this.state.maxActivationsPerTurn) {
      this.state.currentChainDepth = currentDepth;
      return; // Activation limit reached
    }
    
    // Find triggers that can be chained
    const chainable = this.registry.getEligibleForEvent(event);
    
    // Evaluate and process chains
    const chainableTriggers = chainable.filter(t => {
      const rec = this.state.records.get(t.id);
      return rec && rec.currentCharges > 0;
    });
    
    // Re-evaluate conditions for chain
    const state = this.buildTriggerState(event);
    const evaluated = chainableTriggers.filter(t => {
      const rec = this.state.records.get(t.id);
      if (!rec) return false;
      return this.evaluator.evaluateAll(t.conditions, state);
    });
    
    // Order and process
    const ordered = this.orderByPriority(evaluated);
    
    for (const chainTrigger of ordered) {
      const chainRecord = this.state.records.get(chainTrigger.id);
      if (!chainRecord) continue;
      
      // Check if chainable
      if (!chainTrigger.selfTriggering) continue;
      
      // Revalidate
      const valid = this.revalidator.revalidate(chainTrigger, this.state, chainRecord);
      if (!valid) continue;
      
      // Consume charge
      chainRecord.currentCharges--;
      
      // Apply effect
      await this.applyEffect(chainTrigger, event, chainRecord);
      
      // Emit events
      this.emitEventsForTrigger(chainTrigger, event, chainRecord);
    }
    
    // Restore depth
    this.state.currentChainDepth = currentDepth;
  }
  
  private emitEvent(event: Event): void {
    // Emit to subscribers
    console.log(`[TriggerDispatcher] Emitting event: ${event.type}`);
  }
  
  private buildTriggerState(event: Event): TriggerState {
    // Convert records map to object
    const recordsObj = Array.from(this.state.records.entries()).reduce((acc: any, [key, rec]) => {
      acc[key] = rec;
      return acc;
    }, {});
    
    return {
      battle: {
        activeSide: this.state.activeSide,
        turnNumber: this.state.turnNumber,
        isCheckmate: false,
        isStalemate: false,
        activeAbilities: new Set<string>(),
      },
      units: {},
      events: this.state.history,
      triggers: recordsObj,
      activeSide: this.state.activeSide,
      turnNumber: this.state.turnNumber,
      dayNumber: 1,
    };
  }
  
  getActivationsThisTurn(): number {
    return this.state.activationsThisTurn;
  }
  
  getChainDepth(): number {
    return this.state.currentChainDepth;
  }
  
  resetTurn(): void {
    this.state.activationsThisTurn = 0;
    this.state.currentChainDepth = 0;
    
    // Reset charges for triggers that reset at start of turn
    for (const [, record] of this.state.records) {
      if (record.definition.charges.reset === 'startOfTurn') {
        record.currentCharges = record.definition.charges.start;
      }
    }
  }
}

// =====================================================
// Trigger Registry Interface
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
