/**
 * Status model
 * 
 * Statuses: Stun, Disarmed, Silenced, Empowered
 * Each status has: duration, stacking behavior, cancellation rules
 * No HP/damage model - statuses are purely mechanical
 */

import { StatusType, Unit } from './types.js';

/**
 * Status configuration
 */
export interface StatusConfig {
  /** Status type */
  type: StatusType;
  
  /** Base duration in turns */
  baseDuration: number;
  
  /** Can be stacked with same status? */
  stackable: boolean;
  
  /** Can be cancelled? */
  cancellable: boolean;
  
  /** Description */
  description: string;
  
  /** Effects on actions */
  actionEffects: StatusActionEffects;
  
  /** Immunities granted */
  immunities?: string[];
}

/**
 * Status effects on actions
 */
export interface StatusActionEffects {
  /** Can unit take actions? */
  canTakeActions: boolean;
  
  /** Can unit attack? */
  canAttack: boolean;
  
  /** Can unit use abilities? */
  canUseAbilities: boolean;
  
  /** Can unit move? */
  canMove: boolean;
  
  /** Other effects */
  extraEffects: Record<string, boolean>;
}

/**
 * Status record
 */
export interface StatusRecord {
  /** Unique identifier */
  id: string;
  
  /** Status type */
  type: StatusType;
  
  /** Target unit ID */
  targetUnitId: string;
  
  /** Source of the status */
  source: string;
  
  /** Duration in turns */
  duration: number;
  
  /** Remaining duration */
  remainingDuration: number;
  
  /** When applied */
  appliedAt: number;
  
  /** When expires */
  expiresAt: number;
  
  /** Stacks count (if stackable) */
  stackCount?: number;
  
  /** Custom effects */
  customEffects?: Record<string, any>;
}

/**
 * Status effects
 */
export interface StatusEffects {
  Stun: StatusConfig;
  Disarmed: StatusConfig;
  Silenced: StatusConfig;
  Empowered: StatusConfig;
}

/**
 * Status manager
 */
export class StatusManager {
  private statusEffects: StatusEffects;
  private activeStatuses: Map<string, StatusRecord> = new Map();
  
  constructor() {
    this.statusEffects = {
      Stun: {
        type: 'Stun',
        baseDuration: 1,
        stackable: false,
        cancellable: true,
        description: 'Unit cannot take actions',
        actionEffects: {
          canTakeActions: false,
          canAttack: false,
          canUseAbilities: false,
          canMove: false,
          extraEffects: {},
        },
      },
      Disarmed: {
        type: 'Disarmed',
        baseDuration: 1,
        stackable: false,
        cancellable: true,
        description: 'Unit cannot attack',
        actionEffects: {
          canTakeActions: true,
          canAttack: false,
          canUseAbilities: true,
          canMove: true,
          extraEffects: {},
        },
      },
      Silenced: {
        type: 'Silenced',
        baseDuration: 1,
        stackable: false,
        cancellable: true,
        description: 'Unit cannot use abilities',
        actionEffects: {
          canTakeActions: true,
          canAttack: true,
          canUseAbilities: false,
          canMove: true,
          extraEffects: {},
        },
      },
      Empowered: {
        type: 'Empowered',
        baseDuration: 1,
        stackable: true,
        cancellable: true,
        description: 'Unit gains extra actions',
        actionEffects: {
          canTakeActions: true,
          canAttack: true,
          canUseAbilities: true,
          canMove: true,
          extraEffects: {},
        },
      },
    };
  }
  
  /**
   * Apply a status to a unit
   */
  public applyStatus(
    type: StatusType,
    targetUnitId: string,
    duration: number = 1,
    source: string = 'unknown'
  ): void {
    const config = this.statusEffects[type];
    
    // Check if already has this status (same type on same unit)
    let existing: StatusRecord | undefined;
    for (const [id, status] of this.activeStatuses.entries()) {
      if (status.targetUnitId === targetUnitId && status.type === type) {
        existing = status;
        break;
      }
    }
    
    if (existing && existing.type === type) {
      if (config.stackable) {
        // Stack the status
        existing.stackCount = (existing.stackCount || 1) + 1;
        existing.duration = Math.max(existing.duration, duration);
        existing.remainingDuration = existing.duration;
      } else {
        // Replace existing status - delete old entry and create new one
        this.activeStatuses.delete(existing.id);
        const statusId = `${targetUnitId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        this.activeStatuses.set(statusId, {
          id: statusId,
          type,
          targetUnitId,
          source,
          duration,
          remainingDuration: duration,
          appliedAt: Date.now(),
          expiresAt: Date.now() + duration * 1000,
        });
      }
    } else {
      // Apply new status - use unique key to allow multiple different statuses per unit
      const statusId = `${targetUnitId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      this.activeStatuses.set(statusId, {
        id: statusId,
        type,
        targetUnitId,
        source,
        duration,
        remainingDuration: duration,
        appliedAt: Date.now(),
        expiresAt: Date.now() + duration * 1000,
      });
    }
  }
  
  /**
   * Remove a status from a unit
   */
  public removeStatus(targetUnitId: string, type?: StatusType): boolean {
    // Find and remove the status
    let found = false;
    for (const [id, status] of this.activeStatuses.entries()) {
      if (status.targetUnitId === targetUnitId) {
        if (!type || status.type === type) {
          this.activeStatuses.delete(id);
          found = true;
          break;
        }
      }
    }
    return found;
  }
  
  /**
   * Check if unit has a status
   */
  public hasStatus(targetUnitId: string, type: StatusType): boolean {
    // Search through all active statuses for a match
    for (const status of this.activeStatuses.values()) {
      if (status.targetUnitId === targetUnitId && status.type === type) {
        return true;
      }
    }
    return false;
  }
  
  /**
   * Check if unit can perform an action based on statuses
   */
  public canPerformAction(
    targetUnitId: string,
    action: 'move' | 'attack' | 'ability'
  ): boolean {
    // Find any status on this unit
    let status: StatusRecord | undefined = undefined;
    for (const s of this.activeStatuses.values()) {
      if (s.targetUnitId === targetUnitId) {
        status = s;
        break;
      }
    }
    
    if (!status) {
      return true;
    }
    
    const config = this.statusEffects[status.type];
    const effects = config.actionEffects;
    
    switch (action) {
      case 'move':
        return effects.canMove;
      case 'attack':
        return effects.canAttack;
      case 'ability':
        return effects.canUseAbilities;
      default:
        return effects.canTakeActions;
    }
  }
  
  /**
   * Get all active statuses for a unit
   */
  public getStatuses(targetUnitId: string): StatusRecord[] {
    return Array.from(this.activeStatuses.values()).filter(
      s => s.targetUnitId === targetUnitId
    );
  }
  
  /**
   * Get all active statuses
   */
  public getAllStatuses(): StatusRecord[] {
    return Array.from(this.activeStatuses.values());
  }
  
  /**
   * Remove expired statuses
   */
  public cleanupExpired(currentTime: number = Date.now()): void {
    const expiredIds = Array.from(this.activeStatuses.keys()).filter(id => {
      const status = this.activeStatuses.get(id);
      if (!status) return false;
      return status.remainingDuration <= 0;
    });
    
    for (const id of expiredIds) {
      this.activeStatuses.delete(id);
    }
  }
  
  /**
   * Decrease duration of all statuses on a unit
   */
  public decreaseDuration(targetUnitId: string): void {
    // Decrease duration for all statuses on this unit
    for (const [id, status] of this.activeStatuses.entries()) {
      if (status.targetUnitId === targetUnitId && status.remainingDuration > 0) {
        status.remainingDuration--;
      }
    }
  }
  
  /**
   * Cancellation of a status
   */
  public cancelStatus(targetUnitId: string, type: StatusType): boolean {
    const config = this.statusEffects[type];
    
    if (!config.cancellable) {
      return false;
    }
    
    // Find and remove the matching status
    for (const [id, status] of this.activeStatuses.entries()) {
      if (status.targetUnitId === targetUnitId && status.type === type) {
        this.activeStatuses.delete(id);
        return true;
      }
    }
    
    return false;
  }
  
  /**
   * Get status configuration
   */
  public getConfig(type: StatusType): StatusConfig | undefined {
    return this.statusEffects[type];
  }
  
  /**
   * Get active status count for a unit
   */
  public getActiveStatusCount(targetUnitId: string): number {
    return this.getStatuses(targetUnitId).length;
  }
}

/**
 * Create default status manager
 */
export function createDefaultStatusManager(): StatusManager {
  return new StatusManager();
}
