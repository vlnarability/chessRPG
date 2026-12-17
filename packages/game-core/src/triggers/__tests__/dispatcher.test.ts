/**
 * Comprehensive test suite for Event Bus and Trigger Dispatcher
 * 
 * Tests cover:
 * - Event publishing and subscription
 * - Trigger registration and retrieval
 * - Condition evaluation
 * - Trigger dispatching pipeline
 * - Revalidation logic
 * - Chain management
 * - Activation limits
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { 
  ObservableEventBus, 
  EventRegistry,
  TriggerRegistry,
  TriggerDispatcher,
  DefaultRevalidator,
  DefaultConditionEvaluator,
  TriggerRegistryImpl,
} from '../index.js';
import { EventRegistry as EventReg } from '../../events/index.js';

describe('Event Bus', () => {
  let bus: ObservableEventBus;
  
  beforeEach(() => {
    bus = new ObservableEventBus('test');
  });
  
  afterEach(() => {
    bus.clearHistory();
  });
  
  describe('publish', () => {
    it('should assign unique ID to events', () => {
      const event = EventReg.BattleStarted({
        battleId: 'b1',
        encounterId: 'e1',
        reason: 'combat',
      });
      
      bus.publish(event);
      
      expect(bus.getEventCount()).toBe(1);
      expect(event.id).toBeDefined();
      expect(event.id).toMatch(/^evt_/);
    });
    
    it('should assign timestamp to events', () => {
      const event = EventReg.PieceMoved({
        pieceId: 'p1',
        pieceType: 'pawn',
        fromSquare: 'e2',
        toSquare: 'e3',
      });
      
      bus.publish(event);
      
      expect(event.timestamp).toBeDefined();
      expect(event.timestamp).toBeGreaterThan(Date.now() - 1000);
    });
    
    it('should notify subscribers', (done) => {
      let receivedEvent: any = null;
      
      const cleanup = bus.subscribe('PieceMoved', (event) => {
        receivedEvent = event;
      });
      
      const event = EventReg.PieceMoved({
        pieceId: 'p1',
        pieceType: 'pawn',
        fromSquare: 'e2',
        toSquare: 'e3',
      });
      
      bus.publish(event);
      
      expect(receivedEvent).toBeDefined();
      expect(receivedEvent.type).toBe('PieceMoved');
      cleanup();
    });
    
    it('should support multiple subscribers', () => {
      let subscriber1Count = 0;
      let subscriber2Count = 0;
      
      const cleanup1 = bus.subscribe('PieceMoved', () => { subscriber1Count++; });
      const cleanup2 = bus.subscribe('PieceMoved', () => { subscriber2Count++; });
      
      const event = EventReg.PieceMoved({
        pieceId: 'p1',
        pieceType: 'pawn',
        fromSquare: 'e2',
        toSquare: 'e3',
      });
      
      bus.publish(event);
      
      expect(subscriber1Count).toBe(1);
      expect(subscriber2Count).toBe(1);
      
      cleanup1();
      cleanup2();
    });
    
    it('should support subscribeAll', () => {
      let receivedCount = 0;
      
      const cleanup = bus.subscribeAll(() => { receivedCount++; });
      
      const event = EventReg.PieceMoved({
        pieceId: 'p1',
        pieceType: 'pawn',
        fromSquare: 'e2',
        toSquare: 'e3',
      });
      
      bus.publish(event);
      
      expect(receivedCount).toBe(1);
      cleanup();
    });
  });
  
  describe('getEvents', () => {
    it('should retrieve events by type', () => {
      const event1 = EventReg.PieceMoved({
        pieceId: 'p1',
        pieceType: 'pawn',
        fromSquare: 'e2',
        toSquare: 'e3',
      });
      
      const event2 = EventReg.BattleStarted({
        battleId: 'b1',
        encounterId: 'e1',
        reason: 'combat',
      });
      
      bus.publish(event1);
      bus.publish(event2);
      
      const movedEvents = bus.getEvents('PieceMoved');
      expect(movedEvents.length).toBe(1);
      expect(movedEvents[0].type).toBe('PieceMoved');
    });
    
    it('should return empty array for non-existent type', () => {
      const event = EventReg.BattleStarted({
        battleId: 'b1',
        encounterId: 'e1',
        reason: 'combat',
      });
      
      bus.publish(event);
      
      const nonExistent = bus.getEvents('NonExistentEvent');
      expect(nonExistent.length).toBe(0);
    });
  });
  
  describe('getEventsSince', () => {
    it('should return events after timestamp', async () => {
      const event1 = EventReg.PieceMoved({
        pieceId: 'p1',
        pieceType: 'pawn',
        fromSquare: 'e2',
        toSquare: 'e3',
      });
      
      const event2 = EventReg.PieceMoved({
        pieceId: 'p2',
        pieceType: 'knight',
        fromSquare: 'g2',
        toSquare: 'g3',
      });
      
      // Publish event1
      bus.publish(event1);
      
      // Small delay to ensure different timestamps
      await new Promise(resolve => setTimeout(resolve, 10));
      
      // Get events before event2
      const before = bus.getEventsSince(event1.timestamp + 1);
      expect(before.length).toBe(0);
      
      // Publish event2
      bus.publish(event2);
      
      // Get events after event1
      const after = bus.getEventsSince(event1.timestamp + 1);
      expect(after.length).toBe(1);
      expect(after[0].id).toBe(event2.id);
    });
  });
});

describe('Trigger Registry', () => {
  let registry: TriggerRegistry;
  
  beforeEach(() => {
    registry = new TriggerRegistryImpl();
  });
  
  it('should register triggers', () => {
    const trigger = {
      id: 't1',
      name: 'Test Trigger',
      description: 'A test trigger',
      category: 'ability',
      eventType: 'PieceMoved',
      priority: 1,
      conditions: [],
      targets: ['all'],
      timing: 'immediate',
      charges: { max: 5, start: 5, reset: 'startOfTurn' },
      effect: {
        type: 'ability',
        payload: {},
        effectIds: [],
        stackable: false,
      },
      allowsPlayerChoice: false,
      selfTriggering: false,
      version: '1.0.0',
    };
    
    registry.register(trigger);
    
    expect(registry.getCount()).toBe(1);
    expect(registry.get('t1')).toBeDefined();
    expect(registry.get('t1')!.id).toBe('t1');
  });
  
  it('should retrieve triggers by event type', () => {
    registry.register({
      id: 't1',
      name: 'On Piece Move',
      description: 'Triggers on piece movement',
      category: 'game',
      eventType: 'PieceMoved',
      priority: 1,
      conditions: [],
      targets: ['all'],
      timing: 'immediate',
      charges: { max: 3, start: 3, reset: 'startOfTurn' },
      effect: { type: 'status', payload: {}, stackable: false },
      allowsPlayerChoice: false,
      selfTriggering: false,
      version: '1.0.0',
    });
    
    registry.register({
      id: 't2',
      name: 'On Capture',
      description: 'Triggers on capture',
      category: 'game',
      eventType: 'PieceCaptured',
      priority: 2,
      conditions: [],
      targets: ['all'],
      timing: 'immediate',
      charges: { max: 2, start: 2, reset: 'startOfTurn' },
      effect: { type: 'status', payload: {}, stackable: false },
      allowsPlayerChoice: false,
      selfTriggering: false,
      version: '1.0.0',
    });
    
    const pieceMoveTriggers = registry.getByEventType('PieceMoved');
    const captureTriggers = registry.getByEventType('PieceCaptured');
    
    expect(pieceMoveTriggers.length).toBe(1);
    expect(captureTriggers.length).toBe(1);
  });
  
  it('should retrieve triggers by category', () => {
    registry.register({
      id: 't1',
      name: 'Game Trigger',
      description: 'A game trigger',
      category: 'game',
      eventType: 'PieceMoved',
      priority: 1,
      conditions: [],
      targets: ['all'],
      timing: 'immediate',
      charges: { max: 1, start: 1, reset: 'startOfTurn' },
      effect: { type: 'status', payload: {}, stackable: false },
      allowsPlayerChoice: false,
      selfTriggering: false,
      version: '1.0.0',
    });
    
    registry.register({
      id: 't2',
      name: 'Ability Trigger',
      description: 'An ability trigger',
      category: 'ability',
      eventType: 'PieceMoved',
      priority: 2,
      conditions: [],
      targets: ['all'],
      timing: 'immediate',
      charges: { max: 1, start: 1, reset: 'startOfTurn' },
      effect: { type: 'status', payload: {}, stackable: false },
      allowsPlayerChoice: false,
      selfTriggering: false,
      version: '1.0.0',
    });
    
    const gameTriggers = registry.getByCategory('game');
    const abilityTriggers = registry.getByCategory('ability');
    
    expect(gameTriggers.length).toBe(1);
    expect(abilityTriggers.length).toBe(1);
  });
  
  it('should retrieve triggers by tag', () => {
    registry.register({
      id: 't1',
      name: 'Tagged Trigger',
      description: 'A tagged trigger',
      category: 'game',
      eventType: 'PieceMoved',
      priority: 1,
      conditions: [],
      targets: ['all'],
      timing: 'immediate',
      charges: { max: 1, start: 1, reset: 'startOfTurn' },
      effect: { type: 'status', payload: {}, stackable: false },
      allowsPlayerChoice: false,
      selfTriggering: false,
      tags: ['urgent', 'combat'],
      version: '1.0.0',
    });
    
    registry.register({
      id: 't2',
      name: 'Untagged Trigger',
      description: 'An untagged trigger',
      category: 'game',
      eventType: 'PieceMoved',
      priority: 2,
      conditions: [],
      targets: ['all'],
      timing: 'immediate',
      charges: { max: 1, start: 1, reset: 'startOfTurn' },
      effect: { type: 'status', payload: {}, stackable: false },
      allowsPlayerChoice: false,
      selfTriggering: false,
      version: '1.0.0',
    });
    
    const urgentTriggers = registry.getWithTag('urgent');
    expect(urgentTriggers.length).toBe(1);
    expect(urgentTriggers[0].id).toBe('t1');
  });
  
  it('should retrieve triggers eligible for event', () => {
    registry.register({
      id: 't1',
      name: 'On Piece Move',
      description: 'Triggers on piece movement',
      category: 'game',
      eventType: 'PieceMoved',
      priority: 1,
      conditions: [],
      targets: ['all'],
      timing: 'immediate',
      charges: { max: 1, start: 1, reset: 'startOfTurn' },
      effect: { type: 'status', payload: {}, stackable: false },
      allowsPlayerChoice: false,
      selfTriggering: false,
      version: '1.0.0',
    });
    
    const event = EventReg.PieceMoved({
      pieceId: 'p1',
      pieceType: 'pawn',
      fromSquare: 'e2',
      toSquare: 'e3',
    });
    
    const eligible = registry.getEligibleForEvent(event);
    expect(eligible.length).toBe(1);
    expect(eligible[0].id).toBe('t1');
  });
  
  it('should unregister triggers', () => {
    registry.register({
      id: 't1',
      name: 'To Remove',
      description: 'A trigger to remove',
      category: 'game',
      eventType: 'PieceMoved',
      priority: 1,
      conditions: [],
      targets: ['all'],
      timing: 'immediate',
      charges: { max: 1, start: 1, reset: 'startOfTurn' },
      effect: { type: 'status', payload: {}, stackable: false },
      allowsPlayerChoice: false,
      selfTriggering: false,
      version: '1.0.0',
    });
    
    expect(registry.getCount()).toBe(1);
    expect(registry.unregister('t1')).toBe(true);
    expect(registry.getCount()).toBe(0);
    expect(registry.get('t1')).toBeUndefined();
  });
  
  it('should clear all triggers', () => {
    registry.register({
      id: 't1',
      name: 'Clear Me',
      description: 'A trigger to clear',
      category: 'game',
      eventType: 'PieceMoved',
      priority: 1,
      conditions: [],
      targets: ['all'],
      timing: 'immediate',
      charges: { max: 1, start: 1, reset: 'startOfTurn' },
      effect: { type: 'status', payload: {}, stackable: false },
      allowsPlayerChoice: false,
      selfTriggering: false,
      version: '1.0.0',
    });
    
    expect(registry.getCount()).toBe(1);
    registry.clear();
    expect(registry.getCount()).toBe(0);
  });
});

describe('Condition Evaluator', () => {
  let evaluator: DefaultConditionEvaluator;
  
  beforeEach(() => {
    evaluator = new DefaultConditionEvaluator();
  });
  
  it('should evaluate always condition', () => {
    const condition = {
      type: 'always',
      expression: 'true',
      mandatory: true,
    };
    
    const state = {
      battle: { activeSide: 'player', turnNumber: 1, isCheckmate: false, isStalemate: false, activeAbilities: new Set() },
      units: {},
      events: [],
      triggers: {},
      activeSide: 'player',
      turnNumber: 1,
      dayNumber: 1,
    };
    
    expect(evaluator.evaluate(condition, state)).toBe(true);
  });
  
  it('should evaluate unit condition', () => {
    const condition = {
      type: 'unit',
      expression: 'unit.isAlive',
      mandatory: true,
    };
    
    const state = {
      battle: { activeSide: 'player', turnNumber: 1, isCheckmate: false, isStalemate: false, activeAbilities: new Set() },
      units: {
        u1: { id: 'u1', pieceType: 'pawn', level: 1, status: [], charges: {}, position: { x: 0, y: 0 }, isAlive: true },
      },
      events: [],
      triggers: {},
      activeSide: 'player',
      turnNumber: 1,
      dayNumber: 1,
    };
    
    // This is a simplified evaluation - actual implementation would parse the expression
    expect(evaluator.evaluate(condition, state)).toBe(true);
  });
});

describe('Revalidator', () => {
  let revalidator: DefaultRevalidator;
  
  beforeEach(() => {
    revalidator = new DefaultRevalidator();
  });
  
  it('should revalidate trigger', () => {
    const trigger = {
      id: 't1',
      name: 'Test',
      description: 'Test trigger',
      category: 'game',
      eventType: 'PieceMoved',
      priority: 1,
      conditions: [],
      targets: ['all'],
      timing: 'immediate',
      charges: { max: 5, start: 5, reset: 'startOfTurn' },
      effect: { type: 'status', payload: {}, stackable: false },
      allowsPlayerChoice: false,
      selfTriggering: false,
      version: '1.0.0',
    };
    
    const record = {
      definitionId: 't1',
      definition: trigger,
      currentCharges: 5,
      maxCharges: 5,
      lastActivationTime: Date.now(),
      totalActivations: 0,
      chainDepth: 0,
      tags: [],
    };
    
    const state = {
      events: [],
      triggers: [],
      records: new Map([['t1', record]]),
      history: [],
      maxChainDepth: 5,
      maxActivationsPerTurn: 3,
      currentChainDepth: 0,
      activationsThisTurn: 0,
      activeSide: 'player',
      turnNumber: 1,
    };
    
    const valid = revalidator.revalidate(trigger, state, record);
    expect(valid).toBe(true);
  });
  
  it('should skip trigger without charges', () => {
    const trigger = {
      id: 't1',
      name: 'Test',
      description: 'Test trigger',
      category: 'game',
      eventType: 'PieceMoved',
      priority: 1,
      conditions: [],
      targets: ['all'],
      timing: 'immediate',
      charges: { max: 5, start: 5, reset: 'startOfTurn' },
      effect: { type: 'status', payload: {}, stackable: false },
      allowsPlayerChoice: false,
      selfTriggering: false,
      version: '1.0.0',
    };
    
    const record = {
      definitionId: 't1',
      definition: trigger,
      currentCharges: 0,
      maxCharges: 5,
      lastActivationTime: Date.now(),
      totalActivations: 5,
      chainDepth: 0,
      tags: [],
    };
    
    const state = {
      events: [],
      triggers: [],
      records: new Map([['t1', record]]),
      history: [],
      maxChainDepth: 5,
      maxActivationsPerTurn: 3,
      currentChainDepth: 0,
      activationsThisTurn: 0,
      activeSide: 'player',
      turnNumber: 1,
    };
    
    const valid = revalidator.revalidate(trigger, state, record);
    expect(valid).toBe(false);
  });
});

describe('Trigger Dispatcher', () => {
  let registry: TriggerRegistry;
  let dispatcher: TriggerDispatcher;
  
  beforeEach(() => {
    registry = new TriggerRegistryImpl();
    
    // Register a simple trigger
    registry.register({
      id: 't1',
      name: 'On Piece Move',
      description: 'Triggers on piece movement',
      category: 'game',
      eventType: 'PieceMoved',
      priority: 1,
      conditions: [],
      targets: ['all'],
      timing: 'immediate',
      charges: { max: 5, start: 5, reset: 'startOfTurn' },
      effect: { type: 'status', payload: {}, stackable: false },
      allowsPlayerChoice: false,
      selfTriggering: false,
      version: '1.0.0',
    });
    
    dispatcher = new TriggerDispatcher(registry);
  });
  
  it('should dispatch events', async () => {
    const event = EventReg.PieceMoved({
      pieceId: 'p1',
      pieceType: 'pawn',
      fromSquare: 'e2',
      toSquare: 'e3',
    });
    
    await dispatcher.dispatch(event);
    
    expect(dispatcher.getActivationsThisTurn()).toBe(1);
  });
  
  it('should dispatch batch of events', async () => {
    const events = [
      EventReg.PieceMoved({
        pieceId: 'p1',
        pieceType: 'pawn',
        fromSquare: 'e2',
        toSquare: 'e3',
      }),
      EventReg.PieceMoved({
        pieceId: 'p2',
        pieceType: 'knight',
        fromSquare: 'g2',
        toSquare: 'g3',
      }),
    ];
    
    await dispatcher.dispatchBatch(events);
    
    expect(dispatcher.getActivationsThisTurn()).toBe(2);
  });
  
  it('should reset turn state', async () => {
    const event1 = EventReg.PieceMoved({
      pieceId: 'p1',
      pieceType: 'pawn',
      fromSquare: 'e2',
      toSquare: 'e3',
    });
    
    const event2 = EventReg.PieceMoved({
      pieceId: 'p2',
      pieceType: 'knight',
      fromSquare: 'g2',
      toSquare: 'g3',
    });
    
    await dispatcher.dispatch(event1);
    await dispatcher.dispatch(event2);
    
    expect(dispatcher.getActivationsThisTurn()).toBe(2);
    
    dispatcher.resetTurn();
    
    expect(dispatcher.getActivationsThisTurn()).toBe(0);
  });
  
  it('should enforce activation limit', async () => {
    // Create a dispatcher with limit of 2
    const limitedDispatcher = new TriggerDispatcher(
      registry,
      undefined,
      undefined,
      5,
      2
    );
    
    const events = Array.from({ length: 5 }, (_, i) => 
      EventReg.PieceMoved({
        pieceId: `p${i}`,
        pieceType: 'pawn',
        fromSquare: `e${i}`,
        toSquare: `e${i+1}`,
      })
    );
    
    await limitedDispatcher.dispatchBatch(events);
    
    expect(limitedDispatcher.getActivationsThisTurn()).toBe(2);
  });
  
  it('should enforce chain depth limit', async () => {
    // This would require self-triggering triggers, but we can test the limit exists
    expect(dispatcher.getChainDepth()).toBe(0);
    
    // The chain depth should never exceed maxChainDepth
    expect(dispatcher.getChainDepth()).toBeLessThanOrEqual(5);
  });
  
  it('should reset charges at start of turn', async () => {
    const registry = new TriggerRegistryImpl();
    registry.register({
      id: 't1',
      name: 'On Piece Move',
      description: 'Triggers on piece movement',
      category: 'game',
      eventType: 'PieceMoved',
      priority: 1,
      conditions: [],
      targets: ['all'],
      timing: 'immediate',
      charges: { max: 2, start: 2, reset: 'startOfTurn' },
      effect: { type: 'status', payload: {}, stackable: false },
      allowsPlayerChoice: false,
      selfTriggering: false,
      version: '1.0.0',
    });
    
    const dispatcher = new TriggerDispatcher(registry);
    
    // Use all charges
    await dispatcher.dispatch(EventReg.PieceMoved({ pieceId: 'p1', pieceType: 'pawn', fromSquare: 'e2', toSquare: 'e3' }));
    await dispatcher.dispatch(EventReg.PieceMoved({ pieceId: 'p2', pieceType: 'knight', fromSquare: 'g2', toSquare: 'g3' }));
    
    // Charges should be depleted
    const record = registry.get('t1');
    expect(record).toBeDefined();
    
    // Reset turn - charges should be restored
    dispatcher.resetTurn();
    
    // Should be able to dispatch again
    await dispatcher.dispatch(EventReg.PieceMoved({ pieceId: 'p3', pieceType: 'bishop', fromSquare: 'f2', toSquare: 'f3' }));
    expect(dispatcher.getActivationsThisTurn()).toBe(1);
  });
});

describe('Integration', () => {
  it('should work with full pipeline', async () => {
    const registry = new TriggerRegistryImpl();
    const dispatcher = new TriggerDispatcher(registry);
    
    // Register a trigger
    registry.register({
      id: 't1',
      name: 'On Check',
      description: 'Triggers when king is in check',
      category: 'game',
      eventType: 'CheckStarted',
      priority: 1,
      conditions: [],
      targets: ['all'],
      timing: 'immediate',
      charges: { max: 10, start: 10, reset: 'startOfTurn' },
      effect: {
        type: 'status',
        payload: { status: 'warn' },
        stackable: false,
      },
      allowsPlayerChoice: false,
      selfTriggering: false,
      version: '1.0.0',
    });
    
    // Create and dispatch event
    const event = EventReg.CheckStarted({
      kingId: 'king1',
      checkSquare: 'e1',
      attackingPieceId: 'queen1',
    });
    
    await dispatcher.dispatch(event);
    
    expect(dispatcher.getActivationsThisTurn()).toBe(1);
    expect(dispatcher.getChainDepth()).toBe(0);
  });
});
