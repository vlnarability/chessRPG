/**
 * Action Economy Manager
 * 
 * Manages action economy for turns, tracking:
 * - Actions taken per unit
 * - Active abilities used
 * - Action chains (Rally, etc.)
 * 
 * Key principles:
 * - One move per unit per side turn (configurable)
 * - Abilities don't count toward per-unit action limits
 * - One active ability per side turn globally
 * - Extra-action chains have configurable caps
 */

import {
  ActionRecord,
  Unit,
  ActionType
} from '../rules/types.js';

/**
 * Default action economy configuration
 */
export interface ActionEconomyConfig {
  /** Maximum actions per unit per side turn */
  defaultMaxPerUnit: number;
  /** Maximum actions per side turn total */
  defaultMaxActions: number;
  /** Maximum active abilities per side turn */
  maxActiveAbilities: number;
  /** Maximum extra actions per side turn */
  maxExtraActions: number;
  /** Maximum extra moves per side turn */
  maxExtraMoves: number;
  /** Rally grants extra actions */
  rallyGrantsActions: boolean;
}

/**
 * Default configuration values
 */
export const createDefaultConfig = (): ActionEconomyConfig => ({
  defaultMaxPerUnit: 1,
  defaultMaxActions: 1,
  maxActiveAbilities: 1,
  maxExtraActions: 2,
  maxExtraMoves: 0,
  rallyGrantsActions: false,
});

/**
 * Turn state for action tracking
 */
interface TurnState {
  /** Actions taken this turn */
  actions: ActionRecord[];
  /** Active abilities used */
  activeAbilityCount: number;
  /** Extra action chain depth */
  chainDepth: number;
  /** Maximum extra actions allowed in chain */
  maxExtraActions: number;
  /** Maximum extra moves allowed in chain */
  maxExtraMoves: number;
  /** Total actions this turn */
  totalActions: number;
  /** Actions per unit */
  actionCounts: Record<string, number>;
  /** End time timestamp */
  endTime: number;
  /** Maximum actions per turn */
  maxActions: number;
}

/**
 * Action Economy Manager
 */
export class ActionEconomyManager {
  private state: {
    config: ActionEconomyConfig;
    currentTurn: TurnState;
    activeSide: string;
    sideActions: Record<string, number>;
  };

  constructor(config: ActionEconomyConfig) {
    this.state = {
      config,
      currentTurn: {
        actions: [],
        activeAbilityCount: 0,
        chainDepth: 0,
        maxExtraActions: 0,
        maxExtraMoves: 0,
        totalActions: 0,
        actionCounts: {},
        endTime: 0,
        maxActions: config.defaultMaxActions,
      },
      activeSide: '',
      sideActions: {},
    };
  }

  /**
   * Start a new turn for the given side
   */
  public startTurn(side: string): void {
    const config = this.state.config;
    
    // Reset current turn state
    this.state.currentTurn = {
      actions: [],
      activeAbilityCount: 0,
      chainDepth: 0,
      maxExtraActions: config.maxExtraActions,
      maxExtraMoves: config.maxExtraMoves,
      totalActions: 0,
      actionCounts: {},
      endTime: Date.now(),
      maxActions: config.defaultMaxActions,
    };
    
    this.state.activeSide = side;
    this.state.sideActions[side] = 0;
  }

  /**
   * Record an action
   */
  public recordAction(action: ActionRecord, unit?: Unit): boolean {
    // Check if action is allowed
    if (!this.canTakeAction(action, unit, 0)) {
      return false;
    }
    
    // Add action to turn
    this.state.currentTurn.actions.push(action);
    
    // Update action counts (only count non-ability actions toward unit action count)
    if (unit) {
      // Only count non-ability actions toward per-unit limit
      if (action.type !== 'active-ability' && action.type !== 'triggered-ability') {
        this.state.currentTurn.actionCounts[unit.id] = (this.state.currentTurn.actionCounts[unit.id] || 0) + 1;
      }
      
      // Set unitId on action if not already set
      if (!action.unitId) {
        action.unitId = unit.id;
      }
    }
    
    // Update active ability count if needed
    if (action.type === 'ability' || action.type === 'active-ability' || action.type === 'triggered-ability') {
      this.state.currentTurn.activeAbilityCount++;
    }
    
    // Update total actions
    this.state.currentTurn.totalActions++;
    
    // Update side actions
    this.state.sideActions[this.state.activeSide]++;
    
    return true;
  }

  /**
   * Check if an action can be taken in the current turn state
   */
  private canTakeAction(
    action: ActionRecord,
    unit?: Unit,
    chainDepth: number = 0
  ): boolean {
    const { currentTurn } = this.state;
    const config = this.state.config;
    
    // Check chain depth limit
    // chainDepth is the current depth, we allow chainDepth <= maxExtraActions
    // So if chainDepth > maxExtraActions, we've exceeded the limit
    if (chainDepth > config.maxExtraActions) {
      return false;
    }
    
    // Check max actions per turn (abilities can bypass the limit because they don't count toward unit action limit)
    const nonAbilityActions = currentTurn.actions.filter(a => !(a.type === 'active-ability' || a.type === 'triggered-ability'));
    if (nonAbilityActions.length >= currentTurn.maxActions) {
      // If the action is an ability, allow it (abilities don't count toward action limits)
      if (action.type === 'ability' || action.type === 'active-ability' || action.type === 'triggered-ability') {
        // Allow ability
      } else {
        // Non-ability action, block it
        return false;
      }
    }
    
    // Check max actions per unit (abilities don't count toward this limit)
    if (unit) {
      const nonAbilityActions = currentTurn.actions.filter(a => {
        const actionUnitId = a.unitId || unit.id;
        return actionUnitId === unit.id && !(a.type === 'active-ability' || a.type === 'triggered-ability');
      });
      if (nonAbilityActions.length >= config.defaultMaxPerUnit) {
        // Unit has already used its action, but abilities don't count toward this limit
        if (action.type === 'ability' || action.type === 'active-ability' || action.type === 'triggered-ability') {
          // Allow ability
        } else {
          // Block non-ability action
          return false;
        }
      }
    }
    
    // Check max active abilities per side turn
    if (action.type === 'ability' || action.type === 'active-ability' || action.type === 'triggered-ability') {
      if (currentTurn.activeAbilityCount >= config.maxActiveAbilities) {
        return false;
      }
    }
    
    return true;
  }

  /**
   * Get statistics about the current turn
   */
  public getStats(): {
    totalActions: number;
    actionsPerUnit: Record<string, number>;
  } {
    return {
      totalActions: this.state.currentTurn.totalActions,
      actionsPerUnit: { ...this.state.currentTurn.actionCounts },
    };
  }

  /**
   * Grant extra actions to a unit (or global for the turn)
   */
  public grantExtraActions(count: number): void {
    // Increase maxActions by the given count
    this.state.currentTurn.maxActions += count;
  }

  /**
   * Grant extra actions to a specific unit
   */
  public grantExtraActionsToUnit(unitId: string, count: number): void {
    // This would be implemented for unit-specific extra actions
    // For now, just track it
  }

  /**
   * End the current turn
   */
  public endTurn(): void {
    // Create a fresh turn state (not just updating timestamp)
    const config = this.state.config;
    this.state.currentTurn = {
      actions: [],
      activeAbilityCount: 0,
      chainDepth: 0,
      maxExtraActions: config.maxExtraActions,
      maxExtraMoves: config.maxExtraMoves,
      totalActions: 0,
      actionCounts: {},
      endTime: Date.now(),
      maxActions: config.defaultMaxActions,
    };
    
    // Reset side actions
    this.state.sideActions[this.state.activeSide] = 0;
  }
}
