/**
 * Rule resolution engine per TDD §7.2
 * 
 * Resolution precedence:
 * 1. Absolute invariants (King safety - cannot be overridden)
 * 2. Explicit immunity/negation
 * 3. Explicit ability overrides
 * 4. Status restrictions
 * 5. Environment restrictions
 * 6. Ordinary chess legality
 */

import {
  Rule,
  RuleCondition,
  RuleEffect,
  RuleFlags,
  RuleBypass,
  RuleStacking,
  RulePredicate,
  BattleState,
  ResolvedPermissions,
  RuleResolverOptions,
  RuleEvaluationResult,
  RuleCategory,
  Status,
  Unit,
} from './types';

/**
 * Resolve action permissions based on rules
 */
export function resolvePermissions(
  rules: Rule[],
  actionType: 'move' | 'attack' | 'ability' | 'extra' | 'extra-move',
  options?: RuleResolverOptions
): ResolvedPermissions {
  const state = options?.state || createDefaultState();
  const results: ResolvedPermissions = {
    move: true,
    attack: true,
    ability: true,
    extraAction: true,
    extraMove: true,
    restrictions: [],
  };
  
  // Apply rules in precedence order
  const precedenceOrder = [
    'invariants',
    'immunity',
    'negate',
    'override',
    'ability',
    'status',
    'environment',
    'ordinary',
  ];
  
  for (const category of precedenceOrder) {
    const categoryRules = rules.filter(r => r.category === getCategory(category));
    
    for (const rule of categoryRules) {
      if (!matchesCondition(rule.condition, state)) {
        continue;
      }
      
      if (applyRule(rule, actionType, state, results)) {
        continue;
      }
    }
  }
  
  return results;
}

/**
 * Check if action is legal considering all rules
 */
export function isActionLegal(
  action: 'move' | 'attack' | 'ability' | 'extra' | 'extra-move',
  rules: Rule[],
  unitId?: string,
  state?: BattleState
): boolean {
  const permissions = resolvePermissions(rules, action, { state, unitId });
  return permissions[action] === true;
}

/**
 * Evaluate a single rule
 */
function applyRule(
  rule: Rule,
  actionType: string,
  state: BattleState,
  results: ResolvedPermissions
): boolean {
  const effect = rule.effect;
  const flags = effect?.flags || {};
  
  // Check if rule can be bypassed
  if (isBypassed(rule, state)) {
    return false;
  }
  
  // King safety is absolute - no exceptions
  if (rule.category === 'immunity') {
    results.move = false;
    results.attack = false;
    results.ability = false;
    results.extraAction = false;
    results.extraMove = false;
    return true;
  }
  
  // Apply effect based on category
  switch (rule.category) {
    case 'restrictive':
      results.move = false;
      results.attack = false;
      results.ability = false;
      results.extraAction = false;
      results.extraMove = false;
      break;
      
    case 'override':
      results.move = false;
      results.attack = false;
      results.ability = false;
      results.extraAction = false;
      results.extraMove = false;
      break;
      
    case 'negate':
      results.move = false;
      results.attack = false;
      results.ability = false;
      results.extraAction = false;
      results.extraMove = false;
      break;
      
    case 'additive':
      // Add permissions (implementation depends on specific rule)
      break;
      
    case 'immunity':
      // Absolute protection
      results.move = false;
      results.attack = false;
      results.ability = false;
      results.extraAction = false;
      results.extraMove = false;
      break;
  }
  
  return true;
}

/**
 * Check if rule is bypassed
 */
function isBypassed(rule: Rule, state: BattleState): boolean {
  if (!rule.bypasses || rule.bypasses.length === 0) {
    return false;
  }
  
  for (const bypass of rule.bypasses) {
    switch (bypass.type) {
      case 'status':
        // Check if any bypassed status is active
        const hasStatus = state.activeStatuses.some(s => bypass.statusIds.includes(s.id));
        if (hasStatus) return true;
        break;
        
      case 'restriction':
        // Check if bypassed restriction exists
        if (state.restrictions?.includes(bypass.restrictionId)) return true;
        break;
        
      case 'rule':
        // Check if bypassed rules are active
        const activeRule = state.activeRules?.some(r => bypass.ruleIds.includes(r.id));
        if (activeRule) return true;
        break;
    }
  }
  
  return false;
}

/**
 * Check if rule condition matches state
 */
function matchesCondition(condition: RuleCondition, state: BattleState): boolean {
  // Check unconditional first (but still allow side/unit checks)
  if (condition.unconditional) {
    // Unconditional means the rule applies, but still check side/unit matches
    if (condition.side && condition.side !== state.activeSide) {
      return false;
    }
    if (condition.unitId && !state.units.find(u => u.id === condition.unitId)) {
      return false;
    }
    return true;
  }
  
  // Check unit-specific conditions
  if (condition.unitId && !state.units.find(u => u.id === condition.unitId)) {
    return false;
  }
  
  if (condition.side && condition.side !== state.activeSide) {
    return false;
  }
  
  if (condition.actionType && !matchesActionType(condition.actionType)) {
    return false;
  }
  
  // Check predicates
  if (condition.predicates) {
    for (const predicate of condition.predicates) {
      switch (predicate.type) {
        case 'has-status':
          if (!state.activeStatuses.some(s => predicate.statusIds.includes(s.id))) {
            return false;
          }
          break;
          
        case 'no-status':
          if (state.activeStatuses.some(s => predicate.statusIds.includes(s.id))) {
            return false;
          }
          break;
          
        case 'unit-has-action':
          const unit = state.units.find(u => u.id === predicate.unitId);
          if (!unit || unit.actionCount < predicate.actionCount) {
            return false;
          }
          break;
          
        case 'side-has-action':
          const sideActions = state.units
            .filter(u => u.side === state.activeSide)
            .reduce((sum, u) => sum + (u.actionCount || 0), 0);
          if (sideActions < predicate.actionCount) {
            return false;
          }
          break;
          
        case 'custom':
          if (!predicate.fn(state)) {
            return false;
          }
          break;
      }
    }
  }
  
  return true;
}

/**
 * Check if action type matches
 */
function matchesActionType(actionType: string): boolean {
  const actionTypes: Record<string, string> = {
    'move': 'move',
    'attack': 'attack',
    'ability': 'ability',
    'extra': 'extra-action',
    'extra-move': 'extra-move',
  };
  
  return actionTypes[actionType] === actionType;
}

/**
 * Get category from precedence order
 */
function getCategory(category: string): RuleCategory {
  switch (category) {
    case 'invariants':
      return 'immunity';
    case 'immunity':
      return 'immunity';
    case 'negate':
      return 'negate';
    case 'override':
      return 'override';
    case 'ability':
      return 'restrictive';
    case 'status':
      return 'restrictive';
    case 'environment':
      return 'restrictive';
    case 'ordinary':
      return 'additive';
    default:
      return 'additive';
  }
}

/**
 * Create default battle state
 */
function createDefaultState(): BattleState {
  return {
    turn: 1,
    activeSide: 'light',
    units: [],
    board: { squares: {} },
    availableActions: [],
    activeStatuses: [],
    actionCounts: {},
    totalActions: 0,
  };
}

/**
 * Resolve action chain with caps
 */
export function resolveActionChain(
  action: Action,
  rules: Rule[],
  state: BattleState,
  maxChain: number = 3,
  maxPerUnit: number = 1
): { success: boolean; remainingActions: number; chainLength: number } {
  const chainLength = 0;
  const remainingActions = Infinity;
  
  // Check per-unit cap
  const unit = state.units.find(u => u.id === action.unitId);
  if (unit && (unit.actionCount || 0) >= maxPerUnit) {
    return { success: false, remainingActions: 0, chainLength: 0 };
  }
  
  // Check total cap
  if (state.totalActions >= maxChain) {
    return { success: false, remainingActions: 0, chainLength: 0 };
  }
  
  // Action is valid
  return { success: true, remainingActions: maxChain - state.totalActions, chainLength: 1 };
}

/**
 * Apply status effects
 */
export function applyStatusEffects(
  statuses: Status[],
  unitId: string,
  state: BattleState
): void {
  // Apply statuses based on their type
  for (const status of statuses) {
    if (status.targetUnitId !== unitId) {
      continue;
    }
    
    switch (status.type) {
      case 'Stun':
        // Unit cannot take actions
        break;
        
      case 'Disarmed':
        // Unit cannot attack
        break;
        
      case 'Silenced':
        // Unit cannot use abilities
        break;
        
      case 'Empowered':
        // Unit gains extra actions
        break;
    }
  }
}
