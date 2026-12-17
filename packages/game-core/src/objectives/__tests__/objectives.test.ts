/**
 * Comprehensive test suite for Objectives, Result Resolver, and Retreat
 * 
 * Tests cover:
 * - Objective evaluation for all types
 * - Result precedence (checkmate → mandatory victory → mandatory defeat → draw → retreat → continue)
 * - Retreat full/partial logic
 * - Mission restrictions on retreat
 * - Simultaneous condition cases
 */

import { describe, it, expect, beforeEach } from 'vitest';
import {
  Objective,
  ObjectiveType,
  ObjectiveState,
  BattleState,
  UnitState,
  BattleResult,
  ResultResolverImpl,
  ObjectiveRegistryImpl,
  createRetreatZones,
  isInRetreatZone,
  getEligibleRetreatUnits,
  evaluateRetreat,
  processRetreat,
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
} from '../../objectives/index.js';

// =====================================================
// Test Helpers
// =====================================================

function createMockBattleState(overrides: Partial<BattleState> = {}): BattleState {
  const units = new Map<string, UnitState>();
  
  // Default player king
  const playerKing: UnitState = {
    id: 'king1',
    pieceType: 'king',
    side: 'player',
    position: { x: 4, y: 7 },
    isAlive: true,
    hp: 10,
    maxHp: 10,
    equipment: [],
    status: [],
  };
  units.set('king1', playerKing);
  
  // Default enemy king
  const enemyKing: UnitState = {
    id: 'king2',
    pieceType: 'king',
    side: 'enemy',
    position: { x: 4, y: 0 },
    isAlive: true,
    hp: 10,
    maxHp: 10,
    equipment: [],
    status: [],
  };
  units.set('king2', enemyKing);
  
  const kings = new Map<'player' | 'enemy', { id: string; position: { x: number; y: number } }>();
  kings.set('player', { id: 'king1', position: { x: 4, y: 7 } });
  kings.set('enemy', { id: 'king2', position: { x: 4, y: 0 } });
  
  return {
    turnNumber: 1,
    activeSide: 'player',
    units,
    kings,
    capturedUnits: [],
    retreatedUnits: [],
    casualties: [],
    retreatInProgress: false,
    kingCaptured: false,
    isCheckmate: false,
    isStalemate: false,
    checkStatus: new Map(),
    events: [],
    objectives: new Map(),
    ...overrides,
  };
}

function createMockObjective(id: string, type: ObjectiveType, params: any = {}): Objective {
  return {
    id,
    name: `Test ${type}`,
    description: `Test objective ${type}`,
    type,
    parameters: params,
    mandatory: false,
    timing: 'immediate',
    precedence: 1,
    rewards: { gold: 100, prestige: 10, xp: 50 },
    disclosure: { visibleFromStart: true, showProgress: true, hideOnComplete: false },
    aiPriority: 'medium',
    version: '1.0.0',
  };
}

// =====================================================
// Objective Evaluator Tests
// =====================================================

describe('Objective Evaluators', () => {
  let state: BattleState;
  
  beforeEach(() => {
    state = createMockBattleState();
  });
  
  describe('EliminateAllEvaluator', () => {
    it('should return completed when no enemies remain', () => {
      // Remove enemy king
      state.units.delete('king2');
      state.kings.delete('enemy');
      
      const objective = createMockObjective('obj1', 'eliminateAll', { targetSide: 'enemy' });
      const objState: ObjectiveState = { definitionId: 'obj1', status: 'active', progress: 0, data: {} };
      
      const result = evaluateObjective(objective, state, objState);
      
      expect(result.completed).toBe(true);
      expect(result.status).toBe('completed');
      expect(result.progress).toBe(1);
    });
    
    it('should return active when enemies remain', () => {
      const objective = createMockObjective('obj1', 'eliminateAll', { targetSide: 'enemy' });
      const objState: ObjectiveState = { definitionId: 'obj1', status: 'active', progress: 0, data: {} };
      
      const result = evaluateObjective(objective, state, objState);
      
      expect(result.completed).toBe(false);
      expect(result.status).toBe('active');
      expect(result.progress).toBeLessThan(1);
    });
  });
  
  describe('SurviveTurnsEvaluator', () => {
    it('should return completed when required turns survived', () => {
      state.turnNumber = 10;
      const objective = createMockObjective('obj1', 'surviveTurns', { turns: 5 });
      const objState: ObjectiveState = { definitionId: 'obj1', status: 'active', progress: 0, data: {} };
      
      const result = evaluateObjective(objective, state, objState);
      
      expect(result.completed).toBe(true);
      expect(result.progress).toBe(1);
    });
    
    it('should return failed when king dead', () => {
      state.units.get('king1')!.isAlive = false;
      const objective = createMockObjective('obj1', 'surviveTurns', { turns: 10 });
      const objState: ObjectiveState = { definitionId: 'obj1', status: 'active', progress: 0, data: {} };
      
      const result = evaluateObjective(objective, state, objState);
      
      expect(result.failed).toBe(true);
      expect(result.status).toBe('failed');
    });
  });
  
  describe('KingReachesSquareEvaluator', () => {
    it('should return completed when king reaches target', () => {
      state.units.get('king1')!.position = { x: 0, y: 0 };
      const objective = createMockObjective('obj1', 'kingReachesSquare', { targetSquare: '0,0', kingSide: 'player' });
      const objState: ObjectiveState = { definitionId: 'obj1', status: 'active', progress: 0, data: {} };
      
      const result = evaluateObjective(objective, state, objState);
      
      expect(result.completed).toBe(true);
      expect(result.status).toBe('completed');
    });
    
    it('should return failed when king dead', () => {
      state.units.get('king1')!.isAlive = false;
      const objective = createMockObjective('obj1', 'kingReachesSquare', { targetSquare: '0,0', kingSide: 'player' });
      const objState: ObjectiveState = { definitionId: 'obj1', status: 'active', progress: 0, data: {} };
      
      const result = evaluateObjective(objective, state, objState);
      
      expect(result.failed).toBe(true);
    });
  });
  
  describe('KeepUnitsOutOfZoneEvaluator', () => {
    it('should return completed when no units in zone', () => {
      const objective = createMockObjective('obj1', 'keepUnitsOutOfZone', { 
        zone: { type: 'rectangle', x: 0, y: 0, width: 2, height: 2 },
        allowedSides: ['player'],
        maxUnitsInZone: 0,
      });
      const objState: ObjectiveState = { definitionId: 'obj1', status: 'active', progress: 0, data: {} };
      
      const result = evaluateObjective(objective, state, objState);
      
      expect(result.completed).toBe(true);
      expect(result.progress).toBe(1);
    });
    
    it('should return failed when units in zone exceed max', () => {
      // Move player king into zone
      state.units.get('king1')!.position = { x: 0, y: 0 };
      const objective = createMockObjective('obj1', 'keepUnitsOutOfZone', { 
        zone: { type: 'rectangle', x: 0, y: 0, width: 2, height: 2 },
        allowedSides: ['player'],
        maxUnitsInZone: 0,
      });
      const objState: ObjectiveState = { definitionId: 'obj1', status: 'active', progress: 0, data: {} };
      
      const result = evaluateObjective(objective, state, objState);
      
      expect(result.failed).toBe(true);
      expect(result.progress).toBe(0);
    });
  });
  
  describe('EscortEvaluator', () => {
    it('should return completed when escort unit reaches destination', () => {
      // Add escort unit
      const escortUnit: UnitState = {
        id: 'pawn1',
        pieceType: 'pawn',
        side: 'player',
        position: { x: 0, y: 0 },
        isAlive: true,
        hp: 5,
        maxHp: 5,
        equipment: [],
        status: [],
      };
      state.units.set('pawn1', escortUnit);
      
      const objective = createMockObjective('obj1', 'escort', { escortUnitId: 'pawn1', destinationSquare: '0,0' });
      const objState: ObjectiveState = { definitionId: 'obj1', status: 'active', progress: 0, data: {} };
      
      const result = evaluateObjective(objective, state, objState);
      
      expect(result.completed).toBe(true);
    });
    
    it('should return failed when escort unit dead', () => {
      const objective = createMockObjective('obj1', 'escort', { escortUnitId: 'pawn1', destinationSquare: '0,0' });
      const objState: ObjectiveState = { definitionId: 'obj1', status: 'active', progress: 0, data: {} };
      
      const result = evaluateObjective(objective, state, objState);
      
      expect(result.failed).toBe(true);
    });
  });
  
  describe('DefendEvaluator', () => {
    it('should track defended turns', () => {
      state.activeSide = 'enemy'; // Enemy turn = defending
      state.turnNumber = 3;
      
      const objective = createMockObjective('obj1', 'defend', { defendTargetId: 'king1', defendTurns: 3, defendSide: 'player' });
      const objState: ObjectiveState = { definitionId: 'obj1', status: 'active', progress: 0, data: { defendedTurns: 2 } };
      
      const result = evaluateObjective(objective, state, objState);
      
      expect(result.data.defendedTurns).toBe(3);
      expect(result.completed).toBe(true);
    });
  });
  
  describe('AssassinateEvaluator', () => {
    it('should return completed when target assassinated', () => {
      const target: UnitState = {
        id: 'target1',
        pieceType: 'queen',
        side: 'enemy',
        position: { x: 3, y: 1 },
        isAlive: false,
        hp: 0,
        maxHp: 10,
        equipment: [],
        status: [],
      };
      state.units.set('target1', target);
      
      const objective = createMockObjective('obj1', 'assassinate', { targetUnitId: 'target1', assassinateTargetSide: 'enemy' });
      const objState: ObjectiveState = { definitionId: 'obj1', status: 'active', progress: 0, data: {} };
      
      const result = evaluateObjective(objective, state, objState);
      
      expect(result.completed).toBe(true);
    });
    
    it('should return failed when wrong side killed', () => {
      const target: UnitState = {
        id: 'target1',
        pieceType: 'queen',
        side: 'player',
        position: { x: 3, y: 6 },
        isAlive: false,
        hp: 0,
        maxHp: 10,
        equipment: [],
        status: [],
      };
      state.units.set('target1', target);
      
      const objective = createMockObjective('obj1', 'assassinate', { targetUnitId: 'target1', assassinateTargetSide: 'enemy' });
      const objState: ObjectiveState = { definitionId: 'obj1', status: 'active', progress: 0, data: {} };
      
      const result = evaluateObjective(objective, state, objState);
      
      expect(result.failed).toBe(true);
    });
  });
  
  describe('TerritoryControlEvaluator', () => {
    it('should return completed when control maintained for required turns', () => {
      // Add player unit in zone
      const unit: UnitState = {
        id: 'knight1',
        pieceType: 'knight',
        side: 'player',
        position: { x: 2, y: 2 },
        isAlive: true,
        hp: 8,
        maxHp: 8,
        equipment: [],
        status: [],
      };
      state.units.set('knight1', unit);
      
      const objective = createMockObjective('obj1', 'territoryControl', { 
        controlZone: { type: 'rectangle', x: 1, y: 1, width: 3, height: 3 },
        controlTurns: 2,
        requiredSide: 'player',
      });
      const objState: ObjectiveState = { definitionId: 'obj1', status: 'active', progress: 0, data: { controlledTurns: 1 } };
      
      const result = evaluateObjective(objective, state, objState);
      
      expect(result.data.controlledTurns).toBe(2);
      expect(result.completed).toBe(true);
    });
    
    it('should reset when control lost', () => {
      const objective = createMockObjective('obj1', 'territoryControl', { 
        controlZone: { type: 'rectangle', x: 1, y: 1, width: 3, height: 3 },
        controlTurns: 3,
        requiredSide: 'player',
      });
      const objState: ObjectiveState = { definitionId: 'obj1', status: 'active', progress: 0, data: { controlledTurns: 2 } };
      
      const result = evaluateObjective(objective, state, objState);
      
      expect(result.data.controlledTurns).toBe(0);
      expect(result.progress).toBe(0);
    });
  });
  
  describe('EscapeEvaluator', () => {
    it('should return completed when king reaches escape edge', () => {
      state.units.get('king1')!.position = { x: 4, y: 0 }; // Top edge
      const objective = createMockObjective('obj1', 'escape', { escapeSide: 'player', escapeEdge: 'top' });
      const objState: ObjectiveState = { definitionId: 'obj1', status: 'active', progress: 0, data: {} };
      
      const result = evaluateObjective(objective, state, objState);
      
      expect(result.completed).toBe(true);
    });
  });
});

// =====================================================
// Result Resolver Tests
// =====================================================

describe('Result Resolver - Precedence', () => {
  let resolver: ResultResolverImpl;
  let registry: ObjectiveRegistryImpl;
  let state: BattleState;
  let objectives: ObjectiveState[];
  let objectiveDefs: Map<string, Objective>;
  
  beforeEach(() => {
    resolver = new ResultResolverImpl();
    registry = new ObjectiveRegistryImpl();
    state = createMockBattleState();
    objectives = [];
    objectiveDefs = new Map();
  });
  
  it('should return Victory for checkmate (highest precedence)', () => {
    state.isCheckmate = true;
    state.activeSide = 'player';
    
    const result = resolver.resolve(state, objectives, objectiveDefs);
    
    expect(result.result).toBe('Victory');
    expect(result.continue).toBe(false);
    expect(result.metadata.checkmate).toBe(true);
  });
  
  it('should return Victory for mandatory objectives completed', () => {
    const objDef = createMockObjective('mandatory1', 'eliminateAll', { targetSide: 'enemy' });
    objDef.mandatory = true;
    objectiveDefs.set('mandatory1', objDef);
    registry.register(objDef);
    
    objectives.push({ definitionId: 'mandatory1', status: 'completed', progress: 1, data: {} });
    
    // Remove all enemies
    state.units.delete('king2');
    state.kings.delete('enemy');
    
    const result = resolver.resolve(state, objectives, objectiveDefs);
    
    expect(result.result).toBe('Victory');
    expect(result.continue).toBe(false);
    expect(result.metadata.objectivesCompleted).toContain('Test eliminateAll');
  });
  
  it('should return Defeat when King captured on same action as mandatory objective', () => {
    const objDef = createMockObjective('mandatory1', 'eliminateAll', { targetSide: 'enemy' });
    objDef.mandatory = true;
    objectiveDefs.set('mandatory1', objDef);
    
    objectives.push({ definitionId: 'mandatory1', status: 'completed', progress: 1, data: {}, completedTurn: 5 });
    
    state.turnNumber = 5;
    state.kingCaptured = true;
    state.units.get('king1')!.isAlive = false;
    
    const result = resolver.resolve(state, objectives, objectiveDefs);
    
    expect(result.result).toBe('Defeat');
    expect(result.continue).toBe(false);
    expect(result.metadata.kingCaptured).toBe(true);
  });
  
  it('should return Draw for stalemate', () => {
    state.isStalemate = true;
    
    const result = resolver.resolve(state, objectives, objectiveDefs);
    
    expect(result.result).toBe('Draw');
    expect(result.continue).toBe(false);
    expect(result.metadata.stalemate).toBe(true);
  });
  
  it('should return FullRetreat when all units evacuated', () => {
    state.retreatInProgress = true;
    state.retreatedUnits = ['king1']; // All player units retreated
    state.units.get('king1')!.isAlive = true;
    
    const result = resolver.resolve(state, objectives, objectiveDefs);
    
    expect(result.result).toBe('FullRetreat');
    expect(result.continue).toBe(false);
    expect(result.consequences).toBeDefined();
    expect(result.consequences?.victoryGold).toBe(0);
    expect(result.consequences?.captureXpRetained).toBe(true);
  });
  
  it('should return PartialRetreat when only King evacuated', () => {
    // Add another player unit that didn't retreat
    const unit: UnitState = {
      id: 'pawn1',
      pieceType: 'pawn',
      side: 'player',
      position: { x: 3, y: 5 },
      isAlive: true,
      hp: 5,
      maxHp: 5,
      equipment: [],
      status: [],
    };
    state.units.set('pawn1', unit);
    
    state.retreatInProgress = true;
    state.retreatedUnits = ['king1']; // Only king retreated
    
    const result = resolver.resolve(state, objectives, objectiveDefs);
    
    expect(result.result).toBe('PartialRetreat');
    expect(result.continue).toBe(false);
    expect(result.consequences).toBeDefined();
    expect(result.consequences?.countsAsDefeat).toBe(true);
  });
  
  it('should return KingCaptured for explicit king capture', () => {
    state.kingCaptured = true;
    state.units.get('king1')!.isAlive = false;
    
    const result = resolver.resolve(state, objectives, objectiveDefs);
    
    expect(result.result).toBe('KingCaptured');
    expect(result.continue).toBe(false);
  });
  
  it('should continue battle when no end condition met', () => {
    const result = resolver.resolve(state, objectives, objectiveDefs);
    
    expect(result.continue).toBe(true);
    expect(result.reason).toBe('Battle continues');
  });
});

// =====================================================
// Retreat System Tests
// =====================================================

describe('Retreat System', () => {
  let state: BattleState;
  let zones: ReturnType<typeof createRetreatZones>;
  
  beforeEach(() => {
    state = createMockBattleState();
    zones = createRetreatZones(8);
  });
  
  it('should create retreat zones for both sides', () => {
    expect(zones.player.side).toBe('player');
    expect(zones.enemy.side).toBe('enemy');
    expect(zones.player.rows.length).toBe(2);
    expect(zones.enemy.rows.length).toBe(2);
  });
  
  it('should detect unit in retreat zone', () => {
    // Player retreat zone is rows 6,7 (0-indexed from bottom)
    state.units.get('king1')!.position = { x: 4, y: 7 };
    
    const inZone = isInRetreatZone(state.units.get('king1')!, zones);
    expect(inZone).toBe(true);
  });
  
  it('should not detect unit outside retreat zone', () => {
    state.units.get('king1')!.position = { x: 4, y: 4 };
    
    const inZone = isInRetreatZone(state.units.get('king1')!, zones);
    expect(inZone).toBe(false);
  });
  
  it('should get eligible retreat units (king always eligible)', () => {
    state.units.get('king1')!.position = { x: 4, y: 3 }; // Not in zone
    
    const eligible = getEligibleRetreatUnits(state, zones);
    
    expect(eligible).toContain('king1');
  });
  
  it('should get eligible retreat units (non-king must be in zone)', () => {
    // Add pawn in zone
    const pawn: UnitState = {
      id: 'pawn1',
      pieceType: 'pawn',
      side: 'player',
      position: { x: 3, y: 7 }, // In player retreat zone
      isAlive: true,
      hp: 5,
      maxHp: 5,
      equipment: [],
      status: [],
    };
    state.units.set('pawn1', pawn);
    
    const eligible = getEligibleRetreatUnits(state, zones);
    
    expect(eligible).toContain('pawn1');
  });
  
  it('should not include dead units in eligible', () => {
    state.units.get('king1')!.isAlive = false;
    
    const eligible = getEligibleRetreatUnits(state, zones);
    
    expect(eligible).not.toContain('king1');
  });
  
  it('should evaluate retreat correctly', () => {
    // Add a pawn NOT in retreat zone (so it can't retreat)
    const pawn: UnitState = {
      id: 'pawn1',
      pieceType: 'pawn',
      side: 'player',
      position: { x: 3, y: 4 }, // Not in retreat zone (rows 6,7)
      isAlive: true,
      hp: 5,
      maxHp: 5,
      equipment: [],
      status: [],
    };
    state.units.set('pawn1', pawn);
    
    const evaluation = evaluateRetreat(state, zones);
    
    expect(evaluation.canRetreat).toBe(true);
    expect(evaluation.eligibleUnits).toContain('king1');
    expect(evaluation.retreatType).toBe('partial'); // King can retreat, pawn left behind
  });
  
  it('should block retreat when mission restriction', () => {
    const evaluation = evaluateRetreat(state, zones, ['noRetreat']);
    
    expect(evaluation.canRetreat).toBe(false);
    expect(evaluation.reason).toBe('Mission does not allow retreat');
  });
  
  it('should process retreat correctly', () => {
    const { retreatedUnits, leftBehind } = processRetreat(state, ['king1'], zones);
    
    expect(retreatedUnits.length).toBe(1);
    expect(retreatedUnits[0].unitId).toBe('king1');
    expect(retreatedUnits[0].equipmentKept).toBe(true);
    expect(leftBehind.length).toBe(0);
  });
});

// =====================================================
// Objective Registry Tests
// =====================================================

describe('Objective Registry', () => {
  let registry: ObjectiveRegistryImpl;
  
  beforeEach(() => {
    registry = new ObjectiveRegistryImpl();
  });
  
  it('should register and retrieve objectives', () => {
    const obj = createMockObjective('obj1', 'eliminateAll');
    registry.register(obj);
    
    expect(registry.get('obj1')).toBeDefined();
    expect(registry.get('obj1')!.id).toBe('obj1');
  });
  
  it('should filter by type', () => {
    registry.register(createMockObjective('obj1', 'eliminateAll'));
    registry.register(createMockObjective('obj2', 'surviveTurns'));
    registry.register(createMockObjective('obj3', 'eliminateAll'));
    
    const eliminate = registry.getByType('eliminateAll');
    const survive = registry.getByType('surviveTurns');
    
    expect(eliminate.length).toBe(2);
    expect(survive.length).toBe(1);
  });
  
  it('should filter mandatory/optional', () => {
    const mandatory = createMockObjective('obj1', 'eliminateAll');
    mandatory.mandatory = true;
    const optional = createMockObjective('obj2', 'surviveTurns');
    optional.mandatory = false;
    
    registry.register(mandatory);
    registry.register(optional);
    
    expect(registry.getMandatory().length).toBe(1);
    expect(registry.getOptional().length).toBe(1);
  });
});

// =====================================================
// Integration Tests - Simultaneous Conditions
// =====================================================

describe('Integration - Simultaneous Conditions', () => {
  let resolver: ResultResolverImpl;
  let state: BattleState;
  let objectives: ObjectiveState[];
  let objectiveDefs: Map<string, Objective>;
  
  beforeEach(() => {
    resolver = new ResultResolverImpl();
    state = createMockBattleState();
    objectives = [];
    objectiveDefs = new Map();
  });
  
  it('should prioritize checkmate over mandatory objective', () => {
    state.isCheckmate = true;
    
    const objDef = createMockObjective('mandatory1', 'eliminateAll', { targetSide: 'enemy' });
    objDef.mandatory = true;
    objectiveDefs.set('mandatory1', objDef);
    objectives.push({ definitionId: 'mandatory1', status: 'completed', progress: 1, data: {} });
    
    const result = resolver.resolve(state, objectives, objectiveDefs);
    
    // Checkmate has highest precedence
    expect(result.result).toBe('Victory');
    expect(result.metadata.checkmate).toBe(true);
  });
  
  it('should prioritize mandatory defeat over draw', () => {
    state.isStalemate = true;
    state.kingCaptured = true;
    state.units.get('king1')!.isAlive = false;
    
    const objDef = createMockObjective('mandatory1', 'eliminateAll', { targetSide: 'enemy' });
    objDef.mandatory = true;
    objectiveDefs.set('mandatory1', objDef);
    objectives.push({ definitionId: 'mandatory1', status: 'completed', progress: 1, data: {}, completedTurn: 5 });
    state.turnNumber = 5;
    
    const result = resolver.resolve(state, objectives, objectiveDefs);
    
    // King captured on same action as mandatory objective = defeat
    expect(result.result).toBe('Defeat');
  });
  
  it('should return draw for stalemate with incomplete objective', () => {
    state.isStalemate = true;
    
    const objDef = createMockObjective('optional1', 'surviveTurns', { turns: 10 });
    objDef.mandatory = false;
    objectiveDefs.set('optional1', objDef);
    objectives.push({ definitionId: 'optional1', status: 'active', progress: 0.5, data: {} });
    
    const result = resolver.resolve(state, objectives, objectiveDefs);
    
    // Stalemate always = draw (partial rewards, no node completion)
    expect(result.result).toBe('Draw');
    expect(result.metadata.stalemate).toBe(true);
  });
  
  it('should handle objective victory without checkmate', () => {
    const objDef = createMockObjective('mandatory1', 'eliminateAll', { targetSide: 'enemy' });
    objDef.mandatory = true;
    objectiveDefs.set('mandatory1', objDef);
    objectives.push({ definitionId: 'mandatory1', status: 'completed', progress: 1, data: {} });
    
    // Remove all enemies but no checkmate
    state.units.delete('king2');
    state.kings.delete('enemy');
    
    const result = resolver.resolve(state, objectives, objectiveDefs);
    
    // Objective victory possible without checkmate
    expect(result.result).toBe('Victory');
    expect(result.metadata.checkmate).toBe(false);
  });
});

/*
describe('Content Types', () => {
  it('should have all required objective types defined', () => {
    // This test verifies all types from TDD §7.5 are implemented
    const types: ObjectiveType[] = [
      'eliminateAll',
      'surviveTurns',
      'kingReachesSquare',
      'keepUnitsOutOfZone',
      'escort',
      'defend',
      'assassinate',
      'territoryControl',
      'escape',
    ];
    
    for (const type of types) {
      const evaluator = getEvaluator(type);
      expect(evaluator).toBeDefined();
      expect(evaluator.getType()).toBe(type);
    }
  });
});
*/