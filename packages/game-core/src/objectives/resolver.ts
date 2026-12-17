/**
 * Result Resolver
 * 
 * Centralized battle result resolution with precedence rules.
 * TDD §7.5, §9; GDD §7.6-7.8; DECISIONS BTL-17..BTL-33
 * 
 * Precedence: checkmate victory → mandatory victory → mandatory defeat → draw/stalemate → retreat → continue
 */

import type {
  BattleResult,
  ResultMetadata,
  ResultResolution,
  ResultResolver,
  BattleState,
  ObjectiveState,
  FullRetreatConsequences,
  PartialRetreatConsequences,
} from './types.js';

import { evaluateObjective } from './evaluators.js';

// =====================================================
// Result Resolver Implementation
// =====================================================

export class ResultResolverImpl implements ResultResolver {
  
  resolve(state: BattleState, objectives: ObjectiveState[], objectiveDefs: Map<string, Objective>): ResultResolution {
    // Check each condition in precedence order
    
    // 1. Checkmate victory (highest precedence)
    if (state.isCheckmate) {
      return this.createCheckmateVictory(state, objectives, objectiveDefs);
    }
    
    // 2. Mandatory objective defeat (King captured on same action as objective) - takes precedence over mandatory victory
    const mandatoryDefeat = this.checkMandatoryDefeat(state, objectives, objectiveDefs);
    if (mandatoryDefeat) {
      return mandatoryDefeat;
    }
    
    // 3. Mandatory objective victory
    const mandatoryVictory = this.checkMandatoryVictory(state, objectives, objectiveDefs);
    if (mandatoryVictory) {
      return mandatoryVictory;
    }
    
    // 4. Draw/Stalemate
    if (state.isStalemate) {
      return this.createDraw(state, objectives, objectiveDefs);
    }
    
    // 5. Retreat (full or partial)
    const retreatResult = this.checkRetreat(state, objectives, objectiveDefs);
    if (retreatResult) {
      return retreatResult;
    }
    
    // 6. King captured (explicit defeat)
    if (state.kingCaptured) {
      return this.createKingCapturedDefeat(state, objectives, objectiveDefs);
    }
    
    // 7. Continue battle
    return this.createContinue(state, objectives, objectiveDefs);
  }
  
  private createCheckmateVictory(
    state: BattleState, 
    objectives: ObjectiveState[], 
    objectiveDefs: Map<string, Objective>
  ): ResultResolution {
    const winningSide = state.activeSide === 'player' ? 'enemy' : 'player';
    const completedObjectives = this.getCompletedObjectives(objectives, objectiveDefs);
    
    return {
      result: 'Victory',
      metadata: this.buildMetadata(state, objectives, objectiveDefs, 'Victory', winningSide, true, false, false),
      continue: false,
      reason: 'Checkmate',
    };
  }
  
  private checkMandatoryVictory(
    state: BattleState, 
    objectives: ObjectiveState[], 
    objectiveDefs: Map<string, Objective>
  ): ResultResolution | null {
    // Check if all mandatory objectives are completed
    const mandatoryObjectives = objectives.filter(os => {
      const def = objectiveDefs.get(os.definitionId);
      return def?.mandatory && os.status === 'completed';
    });
    
    const allMandatory = Array.from(objectiveDefs.values())
      .filter(d => d.mandatory)
      .every(d => objectives.some(os => os.definitionId === d.id && os.status === 'completed'));
    
    if (allMandatory && objectives.some(os => {
      const def = objectiveDefs.get(os.definitionId);
      return def?.mandatory && os.status === 'completed';
    })) {
      return {
        result: 'Victory',
        metadata: this.buildMetadata(state, objectives, objectiveDefs, 'Victory', state.activeSide, false, false, false),
        continue: false,
        reason: 'All mandatory objectives completed',
      };
    }
    
    return null;
  }
  
  private checkMandatoryDefeat(
    state: BattleState, 
    objectives: ObjectiveState[], 
    objectiveDefs: Map<string, Objective>
  ): ResultResolution | null {
    // Per TDD: "Objective completion on the same action as player King capture = defeat"
    // Check if player king was captured this turn
    const playerKing = state.kings.get('player');
    const kingCaptured = playerKing && !state.units.get(playerKing.id)?.isAlive;
    
    if (kingCaptured) {
      // Check if a mandatory objective was completed on same action
      const mandatoryCompletedThisTurn = objectives.some(os => {
        const def = objectiveDefs.get(os.definitionId);
        return def?.mandatory && os.status === 'completed' && os.completedTurn === state.turnNumber;
      });
      
      if (mandatoryCompletedThisTurn) {
        return {
          result: 'Defeat',
          metadata: this.buildMetadata(state, objectives, objectiveDefs, 'Defeat', 'enemy', false, false, true),
          continue: false,
          reason: 'King captured on same action as mandatory objective completion',
        };
      }
    }
    
    return null;
  }
  
  private createDraw(
    state: BattleState, 
    objectives: ObjectiveState[], 
    objectiveDefs: Map<string, Objective>
  ): ResultResolution {
    // Stalemate always = draw (partial rewards, no node completion)
    return {
      result: 'Draw',
      metadata: this.buildMetadata(state, objectives, objectiveDefs, 'Draw', undefined, false, true, false),
      continue: false,
      reason: 'Stalemate',
    };
  }
  
  private checkRetreat(
    state: BattleState, 
    objectives: ObjectiveState[], 
    objectiveDefs: Map<string, Objective>
  ): ResultResolution | null {
    // Check if retreat is in progress and completed
    if (!state.retreatInProgress) return null;
    
    const retreatedUnits = state.retreatedUnits || [];
    const playerUnits = Array.from(state.units.values()).filter(u => u.side === 'player' && u.isAlive);
    const allEvacuated = playerUnits.every(u => retreatedUnits.includes(u.id));
    const kingEvacuated = retreatedUnits.some(id => {
      const king = state.kings.get('player');
      return king && id === king.id;
    });
    
    if (allEvacuated) {
      // Full retreat
      return {
        result: 'FullRetreat',
        metadata: this.buildMetadata(state, objectives, objectiveDefs, 'FullRetreat', undefined, false, false, false),
        consequences: this.getFullRetreatConsequences(),
        continue: false,
        reason: 'Full retreat - all survivors evacuated',
      };
    } else if (kingEvacuated && retreatedUnits.length > 0) {
      // Partial retreat (King only)
      return {
        result: 'PartialRetreat',
        metadata: this.buildMetadata(state, objectives, objectiveDefs, 'PartialRetreat', undefined, false, false, false),
        consequences: this.getPartialRetreatConsequences(),
        continue: false,
        reason: 'Partial retreat - King evacuated but units left behind',
      };
    }
    
    return null;
  }
  
  private createKingCapturedDefeat(
    state: BattleState, 
    objectives: ObjectiveState[], 
    objectiveDefs: Map<string, Objective>
  ): ResultResolution {
    return {
      result: 'KingCaptured',
      metadata: this.buildMetadata(state, objectives, objectiveDefs, 'KingCaptured', 'enemy', false, false, true),
      continue: false,
      reason: 'Player King captured',
    };
  }
  
  private createContinue(
    state: BattleState, 
    objectives: ObjectiveState[], 
    objectiveDefs: Map<string, Objective>
  ): ResultResolution {
    return {
      result: 'Victory', // Placeholder - battle continues
      metadata: this.buildMetadata(state, objectives, objectiveDefs, 'Victory', undefined, false, false, false),
      continue: true,
      reason: 'Battle continues',
    };
  }
  
  private buildMetadata(
    state: BattleState,
    objectives: ObjectiveState[],
    objectiveDefs: Map<string, Objective>,
    result: BattleResult,
    winningSide?: 'player' | 'enemy',
    checkmate: boolean = false,
    stalemate: boolean = false,
    kingCaptured: boolean = false
  ): ResultMetadata {
    const completed = this.getCompletedObjectives(objectives, objectiveDefs);
    const failed = this.getFailedObjectives(objectives, objectiveDefs);
    
    return {
      result,
      endTurn: state.turnNumber,
      winningSide,
      objectivesCompleted: completed,
      objectivesFailed: failed,
      checkmate,
      stalemate,
      kingCaptured,
      retreatedUnits: state.retreatedUnits || [],
      lostUnits: state.capturedUnits || [],
      casualties: state.casualties || [],
      goldEarned: 0, // Calculated by campaign layer
      prestigeEarned: 0,
      xpEarned: 0,
      dayAdvanced: false,
      missionData: {},
    };
  }
  
  private getCompletedObjectives(objectives: ObjectiveState[], objectiveDefs: Map<string, Objective>): string[] {
    return objectives
      .filter(os => os.status === 'completed')
      .map(os => {
        const def = objectiveDefs.get(os.definitionId);
        return def?.name || os.definitionId;
      });
  }
  
  private getFailedObjectives(objectives: ObjectiveState[], objectiveDefs: Map<string, Objective>): string[] {
    return objectives
      .filter(os => os.status === 'failed')
      .map(os => {
        const def = objectiveDefs.get(os.definitionId);
        return def?.name || os.definitionId;
      });
  }
  
  private getFullRetreatConsequences(): FullRetreatConsequences {
    return {
      victoryGold: 0,
      victoryPrestige: 0,
      survivalXp: 0,
      captureXpRetained: true,
      dayAdvances: true,
      nodeCompleted: false,
      survivorsKept: true,
      equipmentKept: true,
      casualtiesPersist: true,
      abandonedEquipmentLost: true,
      retriesAllowed: true,
    };
  }
  
  private getPartialRetreatConsequences(): PartialRetreatConsequences {
    return {
      countsAsDefeat: true,
      rewards: 'none',
      kingCaptured: true,
      dayAdvances: true,
      nodeCompleted: false,
      survivorsKept: true,
      casualtiesPersist: true,
      retriesAllowed: true,
    };
  }
}

// =====================================================
// Retreat System
// =====================================================

import type { RetreatZone, RetreatState, RetreatEvaluation, RetreatedUnit } from './types.js';

export function createRetreatZones(boardHeight: number = 8): { player: RetreatZone; enemy: RetreatZone } {
  // Two-row zone on each side
  const playerRows = [boardHeight - 2, boardHeight - 1]; // Bottom two rows for player
  const enemyRows = [0, 1]; // Top two rows for enemy
  
  return {
    player: {
      side: 'player',
      rows: playerRows,
      minRow: playerRows[0],
      maxRow: playerRows[1],
    },
    enemy: {
      side: 'enemy',
      rows: enemyRows,
      minRow: enemyRows[0],
      maxRow: enemyRows[1],
    },
  };
}

export function isInRetreatZone(unit: { position: { x: number; y: number }; side: 'player' | 'enemy' }, zones: { player: RetreatZone; enemy: RetreatZone }): boolean {
  const zone = zones[unit.side];
  return unit.position.y >= zone.minRow && unit.position.y <= zone.maxRow;
}

export function getEligibleRetreatUnits(state: BattleState, zones: { player: RetreatZone; enemy: RetreatZone }): string[] {
  const eligible: string[] = [];
  
  for (const unit of state.units.values()) {
    if (!unit.isAlive) continue;
    if (unit.side !== 'player') continue; // Only player can retreat
    if (state.retreatedUnits?.includes(unit.id)) continue;
    
    // King can always retreat
    const king = state.kings.get('player');
    if (king && unit.id === king.id) {
      eligible.push(unit.id);
      continue;
    }
    
    // Other units must be in retreat zone
    if (isInRetreatZone(unit, zones)) {
      eligible.push(unit.id);
    }
  }
  
  return eligible;
}

export function evaluateRetreat(
  state: BattleState, 
  zones: { player: RetreatZone; enemy: RetreatZone },
  missionRestrictions?: string[]
): RetreatEvaluation {
  const eligibleUnits = getEligibleRetreatUnits(state, zones);
  const playerUnits = Array.from(state.units.values()).filter(u => u.side === 'player' && u.isAlive);
  const leftBehind = playerUnits.filter(u => !eligibleUnits.includes(u.id)).map(u => u.id);
  
  // Check mission restrictions
  if (missionRestrictions?.includes('noRetreat')) {
    return {
      canRetreat: false,
      reason: 'Mission does not allow retreat',
      eligibleUnits: [],
      leftBehind: playerUnits.map(u => u.id),
      retreatType: 'none',
      missionRestrictions,
    };
  }
  
  if (missionRestrictions?.includes('retreatCostsGold')) {
    // This would be handled by campaign layer
  }
  
  const allEvacuated = leftBehind.length === 0;
  const king = state.kings.get('player');
  const kingEvacuated = king && eligibleUnits.includes(king.id);
  
  let retreatType: 'full' | 'partial' | 'none' = 'none';
  if (allEvacuated) retreatType = 'full';
  else if (kingEvacuated && eligibleUnits.length > 0) retreatType = 'partial';
  else retreatType = 'none';
  
  return {
    canRetreat: eligibleUnits.length > 0,
    reason: eligibleUnits.length === 0 ? 'No units in retreat zone' : undefined,
    eligibleUnits,
    leftBehind,
    retreatType,
    missionRestrictions,
  };
}

export function processRetreat(
  state: BattleState,
  unitIds: string[],
  zones: { player: RetreatZone; enemy: RetreatZone }
): { retreatedUnits: RetreatedUnit[]; leftBehind: string[] } {
  const retreated: RetreatedUnit[] = [];
  const leftBehind: string[] = [];
  
  for (const unitId of unitIds) {
    const unit = state.units.get(unitId);
    if (!unit || !unit.isAlive) {
      leftBehind.push(unitId);
      continue;
    }
    
    const inZone = isInRetreatZone(unit, zones);
    const king = state.kings.get('player');
    const isKing = king && unit.id === king.id;
    
    // King can retreat from anywhere
    if (isKing || inZone) {
      retreated.push({
        unitId,
        turn: state.turnNumber,
        inZone,
        equipmentKept: true,
      });
    } else {
      leftBehind.push(unitId);
    }
  }
  
  return { retreatedUnits: retreated, leftBehind };
}

// =====================================================
// Objective Registry Implementation
// =====================================================

import type { ObjectiveRegistry, Objective } from './types.js';

export class ObjectiveRegistryImpl implements ObjectiveRegistry {
  private objectives: Map<string, Objective> = new Map();
  
  register(objective: Objective): void {
    this.objectives.set(objective.id, objective);
  }
  
  get(id: string): Objective | undefined {
    return this.objectives.get(id);
  }
  
  getAll(): Objective[] {
    return Array.from(this.objectives.values());
  }
  
  getByType(type: ObjectiveType): Objective[] {
    return this.getAll().filter(o => o.type === type);
  }
  
  getMandatory(): Objective[] {
    return this.getAll().filter(o => o.mandatory);
  }
  
  getOptional(): Objective[] {
    return this.getAll().filter(o => !o.mandatory);
  }
  
  unregister(id: string): boolean {
    return this.objectives.delete(id);
  }
  
  clear(): void {
    this.objectives.clear();
  }
}