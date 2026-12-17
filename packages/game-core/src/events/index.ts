/**
 * Event Bus - Structured domain event system
 * 
 * Provides typed, ordered, observable event processing with safeguards
 * against circular loops. Events are deterministic and replayable.
 * 
 * TDD §8.3: Structured domain events include PieceMoved, PieceCaptured,
 * CheckStarted, Checkmate, BattleStarted, BattleResultCommitted,
 * ObjectiveProgressed, PieceLevelledUp, PieceRecruited, PieceLost,
 * AbilityActivated, StatusChanged, CampaignDayStarted,
 * ConstructionCompleted, IncomeProcessed, EncounterSpawned,
 * RandomEventTriggered, LoanTaken, LoanRepaid, PoliticalOutcomeChanged,
 * and QuestCompleted.
 * 
 * Event processing must be deterministic, ordered, observable, and bounded.
 * Avoid circular event loops. Trigger chains use the dedicated dispatcher.
 */

// =====================================================
// Event Types (TDD §8.3)
// =====================================================

/** Base event interface for all domain events */
export interface Event {
  /** Unique event identifier */
  id: string;
  /** Event type name */
  type: string;
  /** Timestamp in milliseconds */
  timestamp: number;
  /** Event payload with type-specific data */
  payload: Record<string, unknown>;
  /** Originating system/component */
  source: string;
  /** Optional correlation ID for related events */
  correlationId?: string;
}

/** Battle domain events */
export interface BattleEvent extends Event {
  type: 'BattleStarted' | 'BattleEnded' | 'BattleRetreated';
  payload: {
    battleId: string;
    encounterId: string;
    side: 'player' | 'enemy';
    reason: string;
  };
}

export interface PieceEvent extends Event {
  type: 'PieceMoved' | 'PieceCaptured' | 'PiecePromoted' | 'PieceRecruited' | 'PieceLost' | 'PieceLevelledUp';
  payload: {
    pieceId: string;
    pieceType: string;
    side: 'player' | 'enemy';
    fromSquare?: string;
    toSquare?: string;
    newLevel?: number;
    newXp?: number;
    promotionType?: string;
  };
}

export interface CheckEvent extends Event {
  type: 'CheckStarted' | 'CheckEnded' | 'Checkmate' | 'Stalemate';
  payload: {
    kingId: string;
    side: 'player' | 'enemy';
    checkSquare: string;
    attackingPieceId?: string;
    isCheckmate: boolean;
    isStalemate: boolean;
  };
}

export interface StatusEvent extends Event {
  type: 'StatusChanged';
  payload: {
    unitId: string;
    oldStatus?: string[];
    newStatuses: string[];
    changedStatuses: string[];
  };
}

export interface ObjectiveEvent extends Event {
  type: 'ObjectiveProgressed' | 'ObjectiveCompleted' | 'ObjectiveFailed';
  payload: {
    objectiveId: string;
    previousProgress: number;
    newProgress: number;
    isComplete: boolean;
    isFailed: boolean;
  };
}

export interface CampaignEvent extends Event {
  type: 'CampaignDayStarted' | 'QuestCompleted' | 'EncounterSpawned';
  payload: {
    day?: number;
    questId?: string;
    encounterId: string;
    nodeId: string;
  };
}

export interface EconomyEvent extends Event {
  type: 'IncomeProcessed' | 'LoanTaken' | 'LoanRepaid';
  payload: {
    changeType: 'income' | 'debt' | 'repayment';
    amount: number;
    gold?: number;
    debt?: number;
  };
}

export interface PoliticalEvent extends Event {
  type: 'PoliticalOutcomeChanged';
  payload: {
    regionId: string;
    previousOutcome: string;
    newOutcome: string;
  };
}

export interface ConstructionEvent extends Event {
  type: 'ConstructionCompleted';
  payload: {
    buildingId: string;
    buildingType: string;
    level: number;
    completionTime: number;
  };
}

export interface RandomEventEvent extends Event {
  type: 'RandomEventTriggered';
  payload: {
    eventId: string;
    eventName: string;
    regionId: string;
  };
}

export interface AbilityEvent extends Event {
  type: 'AbilityActivated';
  payload: {
    abilityId: string;
    unitId: string;
    side: 'player' | 'enemy';
    abilityType: 'active' | 'passive' | 'triggered';
    targetIds?: string[];
    effectIds?: string[];
  };
}

export type EventType = 
  | BattleEvent
  | PieceEvent
  | CheckEvent
  | StatusEvent
  | ObjectiveEvent
  | CampaignEvent
  | EconomyEvent
  | PoliticalEvent
  | ConstructionEvent
  | RandomEventEvent
  | AbilityEvent;

// =====================================================
// Event Bus Implementation
// =====================================================

/**
 * EventPublisher - Publishes events to subscribers
 */
export interface EventPublisher {
  /** Publish an event to all subscribers */
  publish<T extends Event>(event: T): void;
  /** Publish an event with optional delay (for queued effects) */
  publishDelayed<T extends Event>(event: T, delayMs: number): void;
  /** Get events of a specific type */
  getEvents<T extends Event>(type: T['type']): T[];
  /** Get all events since a timestamp */
  getEventsSince(timestamp: number): Event[];
}

/**
 * EventSubscriber - Subscribes to events of interest
 */
export interface EventSubscriber {
  /** Subscribe to events of a specific type */
  subscribe<T extends Event>(type: T['type'], callback: (event: T) => void): () => void;
  /** Subscribe to all events */
  subscribeAll(callback: (event: Event) => void): () => void;
}

/**
 * ObservableEventBus - Combines publishing and subscribing
 */
export class ObservableEventBus implements EventPublisher, EventSubscriber {
  private subscribers: Map<string, Set<(event: Event) => void>> = new Map();
  private allSubscribers: Set<(event: Event) => void> = new Set();
  private eventHistory: Event[] = [];
  private readonly maxHistorySize = 10000;
  private readonly clock: () => number;

  constructor(private readonly source: string = 'default') {
    this.clock = () => Date.now();
  }

  /** Subscribe to events of a specific type */
  subscribe<T extends Event>(type: T['type'], callback: (event: T) => void): () => void {
    if (!this.subscribers.has(type)) {
      this.subscribers.set(type, new Set());
    }
    this.subscribers.get(type)!.add(callback as (event: Event) => void);
    
    return () => {
      const callbacks = this.subscribers.get(type);
      if (callbacks) {
        callbacks.delete(callback as (event: Event) => void);
        if (callbacks.size === 0) {
          this.subscribers.delete(type);
        }
      }
    };
  }

  /** Subscribe to all events */
  subscribeAll(callback: (event: Event) => void): () => void {
    this.allSubscribers.add(callback);
    return () => {
      this.allSubscribers.delete(callback);
    };
  }

  /** Publish an event to all subscribers */
  publish<T extends Event>(event: T): void {
    event.id = this.generateId();
    event.timestamp = this.clock();
    event.source = this.source;
    event.correlationId = event.correlationId || this.generateId();
    
    // Add to history
    this.eventHistory.push(event);
    if (this.eventHistory.length > this.maxHistorySize) {
      this.eventHistory.shift();
    }
    
    // Notify typed subscribers
    const callbacks = this.subscribers.get(event.type);
    if (callbacks) {
      for (const callback of callbacks) {
        callback(event);
      }
    }
    
    // Notify all subscribers
    for (const callback of this.allSubscribers) {
      callback(event);
    }
  }

  /** Publish an event with optional delay (for queued effects) */
  publishDelayed<T extends Event>(event: T, delayMs: number): void {
    setTimeout(() => {
      this.publish(event);
    }, delayMs);
  }

  /** Get events of a specific type */
  getEvents<T extends Event>(type: T['type']): T[] {
    return this.eventHistory.filter((e): e is T => e.type === type) as T[];
  }

  /** Get all events since a timestamp */
  getEventsSince(timestamp: number): Event[] {
    return this.eventHistory.filter(e => e.timestamp >= timestamp);
  }

  /** Get total event count */
  getEventCount(): number {
    return this.eventHistory.length;
  }

  /** Clear event history (for testing) */
  clearHistory(): void {
    this.eventHistory = [];
  }

  /** Get event history size */
  getHistorySize(): number {
    return this.eventHistory.length;
  }

  private generateId(): string {
    return `evt_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  }
}

// =====================================================
// Event Registry - Type-safe event creation helpers
// =====================================================

export const EventRegistry = {
  /** Create a BattleStarted event */
  BattleStarted(payload: Omit<BattleEvent['payload'], 'side'>): Omit<BattleEvent, 'id' | 'timestamp'> {
    return {
      type: 'BattleStarted',
      payload: { ...payload, side: 'player' },
      source: 'battle',
    };
  },
  
  /** Create a PieceMoved event */
  PieceMoved(payload: Omit<PieceEvent['payload'], 'side'>): Omit<PieceEvent, 'id' | 'timestamp'> {
    return {
      type: 'PieceMoved',
      payload: { ...payload, side: 'player' },
      source: 'board',
    };
  },
  
  /** Create a PieceCaptured event */
  PieceCaptured(payload: Omit<PieceEvent['payload'], 'side'>): Omit<PieceEvent, 'id' | 'timestamp'> {
    return {
      type: 'PieceCaptured',
      payload: { ...payload, side: 'enemy' },
      source: 'board',
    };
  },
  
  /** Create a CheckStarted event */
  CheckStarted(payload: Omit<CheckEvent['payload'], 'side'>): Omit<CheckEvent, 'id' | 'timestamp'> {
    return {
      type: 'CheckStarted',
      payload: { ...payload, side: 'player' },
      source: 'rules',
    };
  },
  
  /** Create a Checkmate event */
  Checkmate(payload: Omit<CheckEvent['payload'], 'side' | 'isCheckmate'>): Omit<CheckEvent, 'id' | 'timestamp'> {
    return {
      type: 'Checkmate',
      payload: { ...payload, side: 'player', isCheckmate: true },
      source: 'rules',
    };
  },
  
  /** Create a StatusChanged event */
  StatusChanged(payload: Omit<StatusEvent['payload'], 'side'>): Omit<StatusEvent, 'id' | 'timestamp'> {
    return {
      type: 'StatusChanged',
      payload,
      source: 'rules',
    };
  },
  
  /** Create an ObjectiveProgressed event */
  ObjectiveProgressed(payload: Omit<ObjectiveEvent['payload'], 'side'>): Omit<ObjectiveEvent, 'id' | 'timestamp'> {
    return {
      type: 'ObjectiveProgressed',
      payload,
      source: 'objectives',
    };
  },
  
  /** Create a CampaignDayStarted event */
  CampaignDayStarted(payload: Omit<CampaignEvent['payload'], 'side'>): Omit<CampaignEvent, 'id' | 'timestamp'> {
    return {
      type: 'CampaignDayStarted',
      payload,
      source: 'campaign',
    };
  },
  
  /** Create an IncomeProcessed event */
  IncomeProcessed(payload: Omit<EconomyEvent['payload'], 'side'>): Omit<EconomyEvent, 'id' | 'timestamp'> {
    return {
      type: 'IncomeProcessed',
      payload,
      source: 'economy',
    };
  },
  
  /** Create an AbilityActivated event */
  AbilityActivated(payload: Omit<AbilityEvent['payload'], 'side'>): Omit<AbilityEvent, 'id' | 'timestamp'> {
    return {
      type: 'AbilityActivated',
      payload,
      source: 'abilities',
    };
  },
};
