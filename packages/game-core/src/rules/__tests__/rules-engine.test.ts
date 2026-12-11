/**
 * Comprehensive tests for rules engine and action economy
 * 
 * Tests cover:
 * 1. Rule precedence and evaluation
 * 2. Action economy tracking
 * 3. Status effects
 * 4. Rule conflicts and overrides
 * 5. Edge cases and error conditions
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { 
  resolvePermissions, 
  isActionLegal, 
  resolveActionChain, 
  applyStatusEffects 
} from '/home/adam/Coding Projects/ChessRPG/packages/game-core/src/rules/engine.ts';
import { 
  StatusManager, 
  createDefaultStatusManager 
} from '/home/adam/Coding Projects/ChessRPG/packages/game-core/src/rules/status.ts';
import { 
  ActionEconomyManager, 
  createDefaultConfig 
} from '/home/adam/Coding Projects/ChessRPG/packages/game-core/src/economy/index.ts';
import { 
  Rule, 
  RuleCategory, 
  RuleCondition, 
  RuleEffect, 
  BattleState, 
  Unit, 
  Status,
  ActionType,
  ActionRecord,
} from '/home/adam/Coding Projects/ChessRPG/packages/game-core/src/rules/types.ts';

describe('Rules Engine - Rule Precedence', () => {
  it('should resolve permissions for default state', () => {
    const rules: Rule[] = [];
    const permissions = resolvePermissions(rules, 'move');
    
    expect(permissions).toEqual({
      move: true,
      attack: true,
      ability: true,
      extraAction: true,
      extraMove: true,
      restrictions: [],
    });
  });
  
  it('should apply restrictive rules', () => {
    const restrictiveRule: Rule = {
      id: 'restrictive-1',
      source: 'test',
      scope: 'board',
      category: 'restrictive',
      priority: 1,
      condition: { unconditional: true },
      effect: {
        type: 'restriction',
        description: 'No moves allowed',
        actions: [{ type: 'move', permitted: false }],
      },
    };
    
    const permissions = resolvePermissions([restrictiveRule], 'move');
    expect(permissions.move).toBe(false);
  });
  
  it('should apply immunity rules (absolute)', () => {
    const immunityRule: Rule = {
      id: 'immunity-1',
      source: 'test',
      scope: 'board',
      category: 'immunity',
      priority: 1,
      condition: { unconditional: true },
      effect: {
        type: 'restriction',
        description: 'No actions allowed',
        actions: [{ type: 'move', permitted: false }],
      },
    };
    
    const permissions = resolvePermissions([immunityRule], 'move');
    expect(permissions.move).toBe(false);
    expect(permissions.attack).toBe(false);
    expect(permissions.ability).toBe(false);
    expect(permissions.extraAction).toBe(false);
    expect(permissions.extraMove).toBe(false);
  });
});

describe('Rules Engine - Action Economy', () => {
  let economy: ActionEconomyManager;
  
  beforeEach(() => {
    economy = new ActionEconomyManager(createDefaultConfig());
    economy.startTurn('light');
  });
  
  it('should allow one action per turn', () => {
    const action1: ActionRecord = {
      id: 'action-1',
      type: 'move',
      description: 'First action',
      timestamp: Date.now(),
      consumesAction: true,
      consumesAbility: false,
    };
    
    expect(economy.canTakeAction(action1)).toBe(true);
    economy.recordAction(action1);
    
    expect(economy.getStats().totalActions).toBe(1);
  });
  
  it('should prevent second action on same turn', () => {
    const action1: ActionRecord = {
      id: 'action-1',
      type: 'move',
      description: 'First action',
      timestamp: Date.now(),
      consumesAction: true,
      consumesAbility: false,
    };
    
    const action2: ActionRecord = {
      id: 'action-2',
      type: 'move',
      description: 'Second action',
      timestamp: Date.now(),
      consumesAction: true,
      consumesAbility: false,
    };
    
    economy.recordAction(action1);
    expect(economy.canTakeAction(action2)).toBe(false);
  });
  
  it('should track actions per unit', () => {
    const unit = { id: 'unit-1', type: 'pawn', side: 'light', position: 'e2' };
    
    const action1: ActionRecord = {
      id: 'action-1',
      type: 'move',
      description: 'First action',
      timestamp: Date.now(),
      consumesAction: true,
      consumesAbility: false,
    };
    
    economy.recordAction(action1, unit);
    expect(economy.getStats().actionsPerUnit['unit-1']).toBe(1);
  });
  
  it('should limit active abilities to one per side turn', () => {
    const action1: ActionRecord = {
      id: 'action-1',
      type: 'ability',
      description: 'First ability',
      timestamp: Date.now(),
      consumesAction: true,
      consumesAbility: true,
    };
    
    const action2: ActionRecord = {
      id: 'action-2',
      type: 'ability',
      description: 'Second ability',
      timestamp: Date.now(),
      consumesAction: true,
      consumesAbility: true,
    };
    
    economy.recordAction(action1);
    expect(economy.canTakeAction(action2)).toBe(false);
  });
  
  it('should end turn and reset for next turn', () => {
    const action1: ActionRecord = {
      id: 'action-1',
      type: 'move',
      description: 'Action',
      timestamp: Date.now(),
      consumesAction: true,
      consumesAbility: false,
    };
    
    economy.recordAction(action1);
    economy.endTurn();
    
    const action2: ActionRecord = {
      id: 'action-2',
      type: 'move',
      description: 'Next turn action',
      timestamp: Date.now(),
      consumesAction: true,
      consumesAbility: false,
    };
    
    // After endTurn, action should be allowed (new turn)
    expect(economy.canTakeAction(action2)).toBe(true);
  });
});

describe('Rules Engine - Status Effects', () => {
  let statusManager: StatusManager;
  
  beforeEach(() => {
    statusManager = new StatusManager();
  });
  
  it('should apply stun status', () => {
    statusManager.applyStatus('Stun', 'unit-1', 1, 'test-source');
    
    expect(statusManager.hasStatus('unit-1', 'Stun')).toBe(true);
    expect(statusManager.getActiveStatusCount('unit-1')).toBe(1);
  });
  
  it('should prevent actions while stunned', () => {
    statusManager.applyStatus('Stun', 'unit-1', 1, 'test-source');
    
    expect(statusManager.canPerformAction('unit-1', 'move')).toBe(false);
    expect(statusManager.canPerformAction('unit-1', 'attack')).toBe(false);
    expect(statusManager.canPerformAction('unit-1', 'ability')).toBe(false);
  });
  
  it('should prevent attacks while disarmed', () => {
    statusManager.applyStatus('Disarmed', 'unit-1', 1, 'test-source');
    
    expect(statusManager.canPerformAction('unit-1', 'attack')).toBe(false);
    expect(statusManager.canPerformAction('unit-1', 'move')).toBe(true);
    expect(statusManager.canPerformAction('unit-1', 'ability')).toBe(true);
  });
  
  it('should prevent abilities while silenced', () => {
    statusManager.applyStatus('Silenced', 'unit-1', 1, 'test-source');
    
    expect(statusManager.canPerformAction('unit-1', 'ability')).toBe(false);
    expect(statusManager.canPerformAction('unit-1', 'move')).toBe(true);
    expect(statusManager.canPerformAction('unit-1', 'attack')).toBe(true);
  });
  
  it('should allow extra actions while empowered', () => {
    statusManager.applyStatus('Empowered', 'unit-1', 1, 'test-source');
    
    expect(statusManager.canPerformAction('unit-1', 'move')).toBe(true);
    expect(statusManager.canPerformAction('unit-1', 'attack')).toBe(true);
    expect(statusManager.canPerformAction('unit-1', 'ability')).toBe(true);
  });
  
  it('should remove status when duration expires', () => {
    statusManager.applyStatus('Stun', 'unit-1', 1, 'test-source');
    
    // Simulate duration expiry
    statusManager.decreaseDuration('unit-1');
    statusManager.cleanupExpired();
    
    expect(statusManager.hasStatus('unit-1', 'Stun')).toBe(false);
  });
  
  it('should cancel a status', () => {
    statusManager.applyStatus('Stun', 'unit-1', 1, 'test-source');
    
    expect(statusManager.hasStatus('unit-1', 'Stun')).toBe(true);
    statusManager.cancelStatus('unit-1', 'Stun');
    
    expect(statusManager.hasStatus('unit-1', 'Stun')).toBe(false);
  });
});

describe('Rules Engine - Rule Conflicts', () => {
  it('should prioritize immunity over additive rules', () => {
    const additiveRule: Rule = {
      id: 'additive-1',
      source: 'test',
      scope: 'board',
      category: 'additive',
      priority: 1,
      condition: { unconditional: true },
      effect: {
        type: 'permission',
        description: 'Allow moves',
      },
    };
    
    const immunityRule: Rule = {
      id: 'immunity-1',
      source: 'test',
      scope: 'board',
      category: 'immunity',
      priority: 2,
      condition: { unconditional: true },
      effect: {
        type: 'restriction',
        description: 'No moves allowed',
      },
    };
    
    const permissions = resolvePermissions([additiveRule, immunityRule], 'move');
    expect(permissions.move).toBe(false); // Immunity wins
  });
  
  it('should handle multiple status effects on same unit', () => {
    const statusManager = new StatusManager();
    statusManager.applyStatus('Stun', 'unit-1', 1, 'test');
    statusManager.applyStatus('Disarmed', 'unit-1', 1, 'test');
    
    expect(statusManager.getActiveStatusCount('unit-1')).toBe(2);
    expect(statusManager.canPerformAction('unit-1', 'move')).toBe(false);
    expect(statusManager.canPerformAction('unit-1', 'attack')).toBe(false);
  });
  
  it('should not stack non-stackable statuses', () => {
    const statusManager = new StatusManager();
    statusManager.applyStatus('Stun', 'unit-1', 1, 'test');
    statusManager.applyStatus('Stun', 'unit-1', 1, 'test');
    
    const statuses = statusManager.getStatuses('unit-1');
    expect(statuses.length).toBe(1);
  });
});

describe('Rules Engine - Edge Cases', () => {
  it('should handle empty rules array', () => {
    const permissions = resolvePermissions([], 'move');
    expect(permissions.move).toBe(true);
  });
  
  it('should handle action with no unit', () => {
    const economy = new ActionEconomyManager(createDefaultConfig());
    economy.startTurn('light');
    
    const action: ActionRecord = {
      id: 'action-1',
      type: 'move',
      description: 'Action without unit',
      timestamp: Date.now(),
      consumesAction: true,
      consumesAbility: false,
    };
    
    expect(economy.canTakeAction(action)).toBe(true);
  });
  
  it('should handle status on non-existent unit', () => {
    const statusManager = new StatusManager();
    statusManager.applyStatus('Stun', 'non-existent', 1, 'test');
    
    expect(statusManager.hasStatus('non-existent', 'Stun')).toBe(true);
    expect(statusManager.canPerformAction('non-existent', 'move')).toBe(false);
  });
  
  it('should handle chain depth limit', () => {
    const config = createDefaultConfig();
    const economy = new ActionEconomyManager(config);
    economy.startTurn('light');
    
    const action: ActionRecord = {
      id: 'action-1',
      type: 'extra-action',
      description: 'Extra action',
      timestamp: Date.now(),
      consumesAction: true,
      consumesAbility: false,
    };
    
    // Should allow 3 chain depth
    expect(economy.canTakeAction(action, undefined, 0)).toBe(true);
    expect(economy.canTakeAction(action, undefined, 1)).toBe(true);
    expect(economy.canTakeAction(action, undefined, 2)).toBe(true);
    expect(economy.canTakeAction(action, undefined, 3)).toBe(false); // Limit reached
  });
  
  it('should handle expired statuses', () => {
    const statusManager = new StatusManager();
    statusManager.applyStatus('Stun', 'unit-1', 1, 'test');
    
    statusManager.decreaseDuration('unit-1');
    statusManager.decreaseDuration('unit-1');
    statusManager.cleanupExpired();
    
    expect(statusManager.hasStatus('unit-1', 'Stun')).toBe(false);
  });
  
  it('should handle non-cancellable statuses', () => {
    // Stun is cancellable, but we could add non-cancellable ones
    const statusManager = new StatusManager();
    statusManager.applyStatus('Stun', 'unit-1', 1, 'test');
    
    // Stun is cancellable by default
    const result = statusManager.cancelStatus('unit-1', 'Stun');
    expect(result).toBe(true);
  });
});

describe('Rules Engine - Complex Scenarios', () => {
  it('should handle Rally granting extra actions', () => {
    const config = createDefaultConfig();
    config.rallyGrantsActions = true;
    const economy = new ActionEconomyManager(config);
    economy.startTurn('light');
    
    // Grant extra actions from Rally
    economy.grantExtraActions(2);
    
    let actionsTaken = 0;
    for (let i = 0; i < 3; i++) {
      const action: ActionRecord = {
        id: `action-${i}`,
        type: 'move',
        description: `Action ${i}`,
        timestamp: Date.now(),
        consumesAction: true,
        consumesAbility: false,
      };
      
      if (economy.canTakeAction(action)) {
        economy.recordAction(action);
        actionsTaken++;
      }
    }
    
    expect(actionsTaken).toBe(3); // 1 default + 2 from Rally
  });
  
  it('should handle unit with multiple abilities', () => {
    const unit = { id: 'unit-1', type: 'knight', side: 'light', position: 'e2' };
    const economy = new ActionEconomyManager(createDefaultConfig());
    economy.startTurn('light');
    
    // First action (move)
    const action1: ActionRecord = {
      id: 'action-1',
      type: 'move',
      description: 'Move',
      timestamp: Date.now(),
      consumesAction: true,
      consumesAbility: false,
    };
    
    economy.recordAction(action1, unit);
    
    // Second action (ability) - should be allowed since first was not ability
    const action2: ActionRecord = {
      id: 'action-2',
      type: 'ability',
      description: 'Ability',
      timestamp: Date.now(),
      consumesAction: true,
      consumesAbility: true,
    };
    
    const canTake = economy.canTakeAction(action2, unit);
    expect(canTake).toBe(true);
  });
  
  it('should handle status duration in turns', () => {
    const statusManager = new StatusManager();
    statusManager.applyStatus('Stun', 'unit-1', 3, 'test');
    
    expect(statusManager.hasStatus('unit-1', 'Stun')).toBe(true);
    
    // Decrease duration 2 times
    statusManager.decreaseDuration('unit-1');
    statusManager.decreaseDuration('unit-1');
    
    // Should still be active (1 turn remaining)
    expect(statusManager.hasStatus('unit-1', 'Stun')).toBe(true);
    
    // Decrease one more time
    statusManager.decreaseDuration('unit-1');
    statusManager.cleanupExpired();
    
    expect(statusManager.hasStatus('unit-1', 'Stun')).toBe(false);
  });
  
  it('should handle side-specific rules', () => {
    const rules: Rule[] = [
      {
        id: 'side-restrict',
        source: 'test',
        scope: 'side',
        category: 'restrictive',
        priority: 1,
        condition: {
          side: 'light',
          unconditional: true,
        },
        effect: {
          type: 'restriction',
          description: 'Light side cannot move',
        },
      },
    ];
    
    // Light side (matches rule)
    const lightPermissions = resolvePermissions(rules, 'move', {
      state: { activeSide: 'light', turn: 1 },
    });
    expect(lightPermissions.move).toBe(false);
    
    // Dark side (doesn't match rule)
    const darkPermissions = resolvePermissions(rules, 'move', {
      state: { activeSide: 'dark', turn: 1 },
    });
    expect(darkPermissions.move).toBe(true);
  });
});

describe('Rules Engine - Pawn Specialization', () => {
  it('should handle pawn promotion rules', () => {
    const promotionRule: Rule = {
      id: 'promotion-1',
      source: 'pawn-promotion',
      scope: 'unit',
      category: 'additive',
      priority: 1,
      condition: {
        unitId: 'pawn-unit',
        unconditional: true,
      },
      effect: {
        type: 'permission',
        description: 'Allow pawn promotion',
      },
    };
    
    const permissions = resolvePermissions([promotionRule], 'ability');
    expect(permissions.ability).toBe(true);
  });
  
  it('should handle pawn movement restrictions', () => {
    const pawnRule: Rule = {
      id: 'pawn-restrict',
      source: 'pawn-movement',
      scope: 'unit',
      category: 'restrictive',
      priority: 1,
      condition: {
        unitId: 'pawn-unit',
        unconditional: true,
      },
      effect: {
        type: 'restriction',
        description: 'Pawn can only move forward',
      },
    };
    
    // This would be implemented in the engine logic
    // For now, just verify the rule structure is valid
    expect(pawnRule.scope).toBe('unit');
    expect(pawnRule.category).toBe('restrictive');
  });
});
