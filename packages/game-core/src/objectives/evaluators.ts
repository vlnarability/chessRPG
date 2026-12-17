/**
 * Objective Evaluators
 * 
 * Implements evaluation logic for each objective type.
 * TDD §7.5, §9; GDD §7.6-7.8
 */

import type {
  Objective,
  ObjectiveType,
  ObjectiveState,
  ObjectiveEvaluation,
  ObjectiveEvaluator,
  BattleState,
  UnitState,
  ZoneDefinition,
} from './types.js';

// =====================================================
// Base Evaluator
// =====================================================

abstract class BaseEvaluator implements ObjectiveEvaluator {
  abstract getType(): ObjectiveType;
  
  abstract evaluate(objective: Objective, state: BattleState, objectiveState: ObjectiveState): ObjectiveEvaluation;
  
  protected getUnitsInZone(state: BattleState, zone: ZoneDefinition, sideFilter?: ('player' | 'enemy')[]): UnitState[] {
    const units: UnitState[] = [];
    const squares = this.getZoneSquares(zone);
    
    for (const unit of state.units.values()) {
      if (!unit.isAlive) continue;
      if (sideFilter && !sideFilter.includes(unit.side)) continue;
      
      const posKey = `${unit.position.x},${unit.position.y}`;
      if (squares.has(posKey)) {
        units.push(unit);
      }
    }
    
    return units;
  }
  
  protected getZoneSquares(zone: ZoneDefinition): Set<string> {
    const squares = new Set<string>();
    
    if (zone.type === 'squares' && zone.squares) {
      for (const sq of zone.squares) {
        squares.add(sq);
      }
    } else if (zone.type === 'rectangle' && zone.width && zone.height) {
      for (let x = zone.x; x < zone.x + zone.width; x++) {
        for (let y = zone.y; y < zone.y + zone.height; y++) {
          squares.add(`${x},${y}`);
        }
      }
    } else if (zone.type === 'circle' && zone.radius) {
      const r2 = zone.radius * zone.radius;
      for (let dx = -zone.radius; dx <= zone.radius; dx++) {
        for (let dy = -zone.radius; dy <= zone.radius; dy++) {
          if (dx * dx + dy * dy <= r2) {
            const x = zone.x + dx;
            const y = zone.y + dy;
            if (x >= 0 && y >= 0) {
              squares.add(`${x},${y}`);
            }
          }
        }
      }
    }
    
    return squares;
  }
  
  protected isSquareInZone(pos: { x: number; y: number }, zone: ZoneDefinition): boolean {
    const squares = this.getZoneSquares(zone);
    return squares.has(`${pos.x},${pos.y}`);
  }
}

// =====================================================
// Eliminate All Evaluator
// =====================================================

export class EliminateAllEvaluator extends BaseEvaluator {
  getType(): ObjectiveType {
    return 'eliminateAll';
  }
  
  evaluate(objective: Objective, state: BattleState, objectiveState: ObjectiveState): ObjectiveEvaluation {
    const targetSide = objective.parameters.targetSide || 'enemy';
    let enemyCount = 0;
    let totalCount = 0;
    
    for (const unit of state.units.values()) {
      if (!unit.isAlive) continue;
      totalCount++;
      if (targetSide === 'enemy' && unit.side !== state.activeSide) {
        enemyCount++;
      } else if (targetSide === 'player' && unit.side === state.activeSide) {
        enemyCount++;
      } else if (targetSide === 'both') {
        enemyCount++;
      }
    }
    
    const completed = enemyCount === 0;
    const progress = totalCount > 0 ? 1 - (enemyCount / totalCount) : 1;
    
    return {
      status: completed ? 'completed' : 'active',
      progress,
      completed,
      failed: false,
      data: { remainingEnemies: enemyCount, totalUnits: totalCount },
    };
  }
}

// =====================================================
// Survive Turns Evaluator
// =====================================================

export class SurviveTurnsEvaluator extends BaseEvaluator {
  getType(): ObjectiveType {
    return 'surviveTurns';
  }
  
  evaluate(objective: Objective, state: BattleState, objectiveState: ObjectiveState): ObjectiveEvaluation {
    const requiredTurns = objective.parameters.turns || 10;
    const currentTurn = state.turnNumber;
    
    // Check if player king is still alive
    const playerKing = state.kings.get('player');
    const kingAlive = playerKing ? state.units.get(playerKing.id)?.isAlive : false;
    
    const completed = currentTurn >= requiredTurns && kingAlive;
    const failed = !kingAlive;
    const progress = Math.min(currentTurn / requiredTurns, 1);
    
    return {
      status: completed ? 'completed' : (failed ? 'failed' : 'active'),
      progress,
      completed,
      failed,
      data: { turnsSurvived: currentTurn, requiredTurns, kingAlive },
    };
  }
}

// =====================================================
// King Reaches Square Evaluator
// =====================================================

export class KingReachesSquareEvaluator extends BaseEvaluator {
  getType(): ObjectiveType {
    return 'kingReachesSquare';
  }
  
  evaluate(objective: Objective, state: BattleState, objectiveState: ObjectiveState): ObjectiveEvaluation {
    const targetSquare = objective.parameters.targetSquare || '0,0';
    const kingSide = objective.parameters.kingSide || 'player';
    const [targetX, targetY] = targetSquare.split(',').map(Number);
    
    const kingInfo = state.kings.get(kingSide);
    if (!kingInfo) {
      return { status: 'failed', progress: 0, completed: false, failed: true, data: { reason: 'King not found' } };
    }
    
    const king = state.units.get(kingInfo.id);
    if (!king || !king.isAlive) {
      return { status: 'failed', progress: 0, completed: false, failed: true, data: { reason: 'King dead' } };
    }
    
    const reached = king.position.x === targetX && king.position.y === targetY;
    const distance = Math.abs(king.position.x - targetX) + Math.abs(king.position.y - targetY);
    const maxDistance = 16; // Assume max board distance
    const progress = Math.max(0, 1 - distance / maxDistance);
    
    return {
      status: reached ? 'completed' : 'active',
      progress,
      completed: reached,
      failed: false,
      data: { kingPosition: king.position, targetPosition: { x: targetX, y: targetY }, distance },
    };
  }
}

// =====================================================
// Keep Units Out of Zone Evaluator
// =====================================================

export class KeepUnitsOutOfZoneEvaluator extends BaseEvaluator {
  getType(): ObjectiveType {
    return 'keepUnitsOutOfZone';
  }
  
  evaluate(objective: Objective, state: BattleState, objectiveState: ObjectiveState): ObjectiveEvaluation {
    const zone = objective.parameters.zone as ZoneDefinition;
    const allowedSides = objective.parameters.allowedSides || ['player'];
    const maxUnitsInZone = objective.parameters.maxUnitsInZone || 0;
    
    if (!zone) {
      return { status: 'failed', progress: 0, completed: false, failed: true, data: { reason: 'No zone defined' } };
    }
    
    const unitsInZone = this.getUnitsInZone(state, zone, allowedSides);
    const count = unitsInZone.length;
    const violated = count > maxUnitsInZone;
    
    // For "keep out" objectives, progress is inverse of violation
    // Completed if never violated (can complete on turn 1 if no units ever in zone)
    const neverViolated = objectiveState.data.neverViolated !== false;
    const progress = violated ? 0 : 1;
    const completed = !violated && neverViolated;
    const failed = violated;
    
    return {
      status: completed ? 'completed' : (failed ? 'failed' : 'active'),
      progress,
      completed,
      failed,
      data: { unitsInZone: count, maxAllowed: maxUnitsInZone, violatingUnits: unitsInZone.map(u => u.id), neverViolated: !violated },
    };
  }
}

// =====================================================
// Escort Evaluator
// =====================================================

export class EscortEvaluator extends BaseEvaluator {
  getType(): ObjectiveType {
    return 'escort';
  }
  
  evaluate(objective: Objective, state: BattleState, objectiveState: ObjectiveState): ObjectiveEvaluation {
    const escortUnitId = objective.parameters.escortUnitId;
    const destinationSquare = objective.parameters.destinationSquare || '0,0';
    const [destX, destY] = destinationSquare.split(',').map(Number);
    
    if (!escortUnitId) {
      return { status: 'failed', progress: 0, completed: false, failed: true, data: { reason: 'No escort unit specified' } };
    }
    
    const unit = state.units.get(escortUnitId);
    if (!unit || !unit.isAlive) {
      return { status: 'failed', progress: 0, completed: false, failed: true, data: { reason: 'Escort unit dead or missing' } };
    }
    
    const reached = unit.position.x === destX && unit.position.y === destY;
    const distance = Math.abs(unit.position.x - destX) + Math.abs(unit.position.y - destY);
    const maxDistance = 16;
    const progress = Math.max(0, 1 - distance / maxDistance);
    
    return {
      status: reached ? 'completed' : 'active',
      progress,
      completed: reached,
      failed: false,
      data: { unitPosition: unit.position, destination: { x: destX, y: destY }, distance },
    };
  }
}

// =====================================================
// Defend Evaluator
// =====================================================

export class DefendEvaluator extends BaseEvaluator {
  getType(): ObjectiveType {
    return 'defend';
  }
  
  evaluate(objective: Objective, state: BattleState, objectiveState: ObjectiveState): ObjectiveEvaluation {
    const defendTargetId = objective.parameters.defendTargetId;
    const defendTurns = objective.parameters.defendTurns || 5;
    const defendSide = objective.parameters.defendSide || 'player';
    
    if (!defendTargetId) {
      return { status: 'failed', progress: 0, completed: false, failed: true, data: { reason: 'No defend target specified' } };
    }
    
    const target = state.units.get(defendTargetId);
    if (!target || !target.isAlive) {
      return { status: 'failed', progress: 0, completed: false, failed: true, data: { reason: 'Defend target dead or missing' } };
    }
    
    const defendedTurns = objectiveState.data.defendedTurns as number || 0;
    const isDefending = state.activeSide !== defendSide; // Enemy turn = defending
    
    let newDefendedTurns = defendedTurns;
    if (isDefending) {
      newDefendedTurns++;
    }
    
    const completed = newDefendedTurns >= defendTurns;
    const progress = Math.min(newDefendedTurns / defendTurns, 1);
    
    return {
      status: completed ? 'completed' : 'active',
      progress,
      completed,
      failed: false,
      data: { defendedTurns: newDefendedTurns, requiredTurns: defendTurns, targetAlive: target.isAlive },
    };
  }
}

// =====================================================
// Assassinate Evaluator
// =====================================================

export class AssassinateEvaluator extends BaseEvaluator {
  getType(): ObjectiveType {
    return 'assassinate';
  }
  
  evaluate(objective: Objective, state: BattleState, objectiveState: ObjectiveState): ObjectiveEvaluation {
    const targetUnitId = objective.parameters.targetUnitId;
    const targetSide = objective.parameters.assassinateTargetSide || 'enemy';
    
    if (!targetUnitId) {
      return { status: 'failed', progress: 0, completed: false, failed: true, data: { reason: 'No target specified' } };
    }
    
    const target = state.units.get(targetUnitId);
    const dead = !target || !target.isAlive;
    const correctSide = target && target.side !== state.activeSide; // Enemy side for player
    
    // Also check if target side matches
    const sideMatches = target ? target.side === (targetSide === 'enemy' ? (state.activeSide === 'player' ? 'enemy' : 'player') : targetSide) : false;
    
    const completed = dead && sideMatches;
    const progress = dead ? 1 : 0;
    
    return {
      status: completed ? 'completed' : (dead && !sideMatches ? 'failed' : 'active'),
      progress,
      completed,
      failed: dead && !sideMatches,
      data: { targetAlive: !dead, targetSide: target?.side, requiredSide: targetSide },
    };
  }
}

// =====================================================
// Territory Control Evaluator
// =====================================================

export class TerritoryControlEvaluator extends BaseEvaluator {
  getType(): ObjectiveType {
    return 'territoryControl';
  }
  
  evaluate(objective: Objective, state: BattleState, objectiveState: ObjectiveState): ObjectiveEvaluation {
    const controlZone = objective.parameters.controlZone as ZoneDefinition;
    const controlTurns = objective.parameters.controlTurns || 3;
    const requiredSide = objective.parameters.requiredSide || 'player';
    
    if (!controlZone) {
      return { status: 'failed', progress: 0, completed: false, failed: true, data: { reason: 'No zone defined' } };
    }
    
    const unitsInZone = this.getUnitsInZone(state, controlZone);
    const playerUnits = unitsInZone.filter(u => u.side === 'player');
    const enemyUnits = unitsInZone.filter(u => u.side === 'enemy');
    
    // Control = having units in zone and enemy not having units
    const hasControl = requiredSide === 'player' 
      ? playerUnits.length > 0 && enemyUnits.length === 0
      : enemyUnits.length > 0 && playerUnits.length === 0;
    
    const controlledTurns = (objectiveState.data.controlledTurns as number || 0) + (hasControl ? 1 : 0);
    const lostControl = !hasControl;
    
    if (lostControl) {
      // Reset controlled turns
      return {
        status: 'active',
        progress: 0,
        completed: false,
        failed: false,
        data: { controlledTurns: 0, requiredTurns: controlTurns, hasControl: false, playerUnits: playerUnits.length, enemyUnits: enemyUnits.length },
      };
    }
    
    const completed = controlledTurns >= controlTurns;
    const progress = Math.min(controlledTurns / controlTurns, 1);
    
    return {
      status: completed ? 'completed' : 'active',
      progress,
      completed,
      failed: false,
      data: { controlledTurns, requiredTurns: controlTurns, hasControl, playerUnits: playerUnits.length, enemyUnits: enemyUnits.length },
    };
  }
}

// =====================================================
// Escape Evaluator
// =====================================================

export class EscapeEvaluator extends BaseEvaluator {
  getType(): ObjectiveType {
    return 'escape';
  }
  
  evaluate(objective: Objective, state: BattleState, objectiveState: ObjectiveState): ObjectiveEvaluation {
    const escapeSide = objective.parameters.escapeSide || 'player';
    const escapeEdge = objective.parameters.escapeEdge || 'top';
    
    const kingInfo = state.kings.get(escapeSide);
    if (!kingInfo) {
      return { status: 'failed', progress: 0, completed: false, failed: true, data: { reason: 'King not found' } };
    }
    
    const king = state.units.get(kingInfo.id);
    if (!king || !king.isAlive) {
      return { status: 'failed', progress: 0, completed: false, failed: true, data: { reason: 'King dead' } };
    }
    
    const boardSize = 8; // Assume standard board
    let escaped = false;
    let distance = 0;
    
    switch (escapeEdge) {
      case 'top':
        escaped = king.position.y === 0;
        distance = king.position.y;
        break;
      case 'bottom':
        escaped = king.position.y === boardSize - 1;
        distance = boardSize - 1 - king.position.y;
        break;
      case 'left':
        escaped = king.position.x === 0;
        distance = king.position.x;
        break;
      case 'right':
        escaped = king.position.x === boardSize - 1;
        distance = boardSize - 1 - king.position.x;
        break;
    }
    
    const maxDistance = boardSize;
    const progress = Math.max(0, 1 - distance / maxDistance);
    
    return {
      status: escaped ? 'completed' : 'active',
      progress,
      completed: escaped,
      failed: false,
      data: { kingPosition: king.position, escapeEdge, distance },
    };
  }
}

// =====================================================
// Evaluator Registry
// =====================================================

/** Get evaluator for objective type */
export function getEvaluator(type: ObjectiveType): ObjectiveEvaluator {
  switch (type) {
    case 'eliminateAll':
      return new EliminateAllEvaluator();
    case 'surviveTurns':
      return new SurviveTurnsEvaluator();
    case 'kingReachesSquare':
      return new KingReachesSquareEvaluator();
    case 'keepUnitsOutOfZone':
      return new KeepUnitsOutOfZoneEvaluator();
    case 'escort':
      return new EscortEvaluator();
    case 'defend':
      return new DefendEvaluator();
    case 'assassinate':
      return new AssassinateEvaluator();
    case 'territoryControl':
      return new TerritoryControlEvaluator();
    case 'escape':
      return new EscapeEvaluator();
    default:
      throw new Error(`Unknown objective type: ${type}`);
  }
}

/** Evaluate objective using registered evaluator */
export function evaluateObjective(objective: Objective, state: BattleState, objectiveState: ObjectiveState): ObjectiveEvaluation {
  const evaluator = getEvaluator(objective.type);
  return evaluator.evaluate(objective, state, objectiveState);
}