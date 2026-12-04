/**
 * Structured logger and diagnostic-bundle type (TDD §17).
 *
 * All game systems log through this interface so that:
 *   - Debug output can be suppressed in release builds.
 *   - Diagnostic bundles can be collected for bug reports.
 *   - Tests can capture and assert log output.
 */

// ---------------------------------------------------------------------------
// Log levels
// ---------------------------------------------------------------------------

export type LogLevel = "debug" | "info" | "warn" | "error";

const LOG_LEVEL_RANK: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

// ---------------------------------------------------------------------------
// Log entry
// ---------------------------------------------------------------------------

export interface LogEntry {
  readonly level: LogLevel;
  readonly timestamp: string;
  readonly system: string;
  readonly message: string;
  readonly data?: Readonly<Record<string, unknown>>;
}

// ---------------------------------------------------------------------------
// Logger interface
// ---------------------------------------------------------------------------

export interface Logger {
  debug(message: string, data?: Record<string, unknown>): void;
  info(message: string, data?: Record<string, unknown>): void;
  warn(message: string, data?: Record<string, unknown>): void;
  error(message: string, data?: Record<string, unknown>): void;
}

// ---------------------------------------------------------------------------
// Diagnostic bundle (TDD §17)
// ---------------------------------------------------------------------------

/**
 * A snapshot bundle collected when a reproducible bug occurs.
 * Contains seeds, versions, config, and action history so the exact
 * scenario can be replayed headlessly.
 */
export interface DiagnosticBundle {
  readonly collectedAt: string;
  readonly gameVersion: string;
  readonly contentVersion: string;
  readonly schemaVersion: string;
  readonly campaignSeed?: string;
  readonly battleSeed?: string;
  readonly difficulty?: string;
  readonly actionHistory: readonly unknown[];
  readonly recentLogs: readonly LogEntry[];
  readonly extraState?: Readonly<Record<string, unknown>>;
}

// ---------------------------------------------------------------------------
// In-memory logger implementation
// ---------------------------------------------------------------------------

/** Logger implementation that stores entries in memory (useful for tests). */
export class InMemoryLogger implements Logger {
  private readonly entries: LogEntry[] = [];
  private minLevel: LogLevel;

  constructor(
    private readonly system: string,
    minLevel: LogLevel = "debug",
  ) {
    this.minLevel = minLevel;
  }

  private shouldLog(level: LogLevel): boolean {
    return LOG_LEVEL_RANK[level] >= LOG_LEVEL_RANK[this.minLevel];
  }

  private append(level: LogLevel, message: string, data?: Record<string, unknown>): void {
    if (!this.shouldLog(level)) return;
    this.entries.push({
      level,
      timestamp: new Date().toISOString(),
      system: this.system,
      message,
      ...(data !== undefined ? { data } : {}),
    });
  }

  debug(message: string, data?: Record<string, unknown>): void {
    this.append("debug", message, data);
  }
  info(message: string, data?: Record<string, unknown>): void {
    this.append("info", message, data);
  }
  warn(message: string, data?: Record<string, unknown>): void {
    this.append("warn", message, data);
  }
  error(message: string, data?: Record<string, unknown>): void {
    this.append("error", message, data);
  }

  getEntries(): readonly LogEntry[] {
    return this.entries;
  }

  getEntriesByLevel(level: LogLevel): readonly LogEntry[] {
    return this.entries.filter((e) => e.level === level);
  }

  clear(): void {
    this.entries.length = 0;
  }
}

// ---------------------------------------------------------------------------
// Console logger implementation (used in CLI tools and dev builds)
// ---------------------------------------------------------------------------

/** Logger implementation that writes to the Node.js console. */
export class ConsoleLogger implements Logger {
  constructor(
    private readonly system: string,
    private readonly minLevel: LogLevel = "info",
  ) {}

  private shouldLog(level: LogLevel): boolean {
    return LOG_LEVEL_RANK[level] >= LOG_LEVEL_RANK[this.minLevel];
  }

  private format(level: LogLevel, message: string, data?: Record<string, unknown>): string {
    const ts = new Date().toISOString();
    const base = `[${ts}] [${level.toUpperCase()}] [${this.system}] ${message}`;
    return data !== undefined ? `${base} ${JSON.stringify(data)}` : base;
  }

  debug(message: string, data?: Record<string, unknown>): void {
    if (this.shouldLog("debug")) console.debug(this.format("debug", message, data));
  }
  info(message: string, data?: Record<string, unknown>): void {
    if (this.shouldLog("info")) console.info(this.format("info", message, data));
  }
  warn(message: string, data?: Record<string, unknown>): void {
    if (this.shouldLog("warn")) console.warn(this.format("warn", message, data));
  }
  error(message: string, data?: Record<string, unknown>): void {
    if (this.shouldLog("error")) console.error(this.format("error", message, data));
  }
}

// ---------------------------------------------------------------------------
// No-op logger (for production / test isolation)
// ---------------------------------------------------------------------------

/** Logger that discards all output. */
export const noopLogger: Logger = {
  debug: () => undefined,
  info: () => undefined,
  warn: () => undefined,
  error: () => undefined,
};
