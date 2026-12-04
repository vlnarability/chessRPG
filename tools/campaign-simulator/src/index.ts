/**
 * Campaign simulator (stub).
 *
 * Full implementation: Prompt 15 (content-validator & campaign path
 * simulator).  This stub exports the interface so it can be imported
 * and type-checked now.
 */

export interface SimulationOptions {
  /** Path to the content directory to simulate against. */
  contentDir: string;
  /** Maximum number of campaign paths to simulate. */
  maxPaths?: number;
  /** Fixed seed for deterministic simulation. */
  seed?: string;
}

export interface SimulationResult {
  readonly pathsSimulated: number;
  readonly softlocksFound: number;
  readonly inaccessibleContentFound: number;
  readonly passed: boolean;
  readonly notes: readonly string[];
}

/** Stub: returns a trivially passing result until Prompt 15. */
export function simulateCampaignPaths(opts: SimulationOptions): SimulationResult {
  return {
    pathsSimulated: 0,
    softlocksFound: 0,
    inaccessibleContentFound: 0,
    passed: true,
    notes: [
      `Simulation not yet implemented (Prompt 15). contentDir=${opts.contentDir}`,
    ],
  };
}
