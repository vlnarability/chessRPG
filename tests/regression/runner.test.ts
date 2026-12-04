/**
 * Regression scenario runner.
 *
 * Discovers all *.regression.json files in this directory, replays
 * each scenario, and asserts the expected outcomes.
 *
 * At Prompt 03 there are no game-logic scenarios yet; the runner
 * itself is smoke-tested and the fixture schema is validated.
 *
 * Full scenario replay (command dispatch + state comparison) is wired
 * in later prompts as domain logic is added.
 */

import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

// ---------------------------------------------------------------------------
// Load all .regression.json files
// ---------------------------------------------------------------------------

interface RegressionScenario {
  scenarioId: string;
  schemaVersion: string;
  bugRef: string;
  description: string;
  seed: string;
  setup?: unknown;
  steps: Array<{ type: string; payload?: unknown }>;
  assertions: Array<{ check: string; expected: unknown; description?: string }>;
}

function loadScenarios(): RegressionScenario[] {
  const files = readdirSync(__dirname).filter((f) => f.endsWith(".regression.json"));
  return files.map((f) => {
    const raw = readFileSync(join(__dirname, f), "utf-8");
    return JSON.parse(raw) as RegressionScenario;
  });
}

// ---------------------------------------------------------------------------
// Runner
// ---------------------------------------------------------------------------

describe("Regression scenarios", () => {
  it("regression runner loads without errors", () => {
    // Runner itself is healthy if this test runs.
    expect(true).toBe(true);
  });

  const scenarios = loadScenarios();

  if (scenarios.length === 0) {
    it("(no regression scenarios registered yet – will grow as bugs are fixed)", () => {
      expect(true).toBe(true);
    });
  }

  for (const scenario of scenarios) {
    it(`[${scenario.scenarioId}] ${scenario.description}`, () => {
      // Validate required fields
      expect(scenario.scenarioId).toBeTruthy();
      expect(scenario.schemaVersion).toMatch(/^\d+\.\d+$/);
      expect(scenario.bugRef).toBeTruthy();
      expect(Array.isArray(scenario.steps)).toBe(true);
      expect(Array.isArray(scenario.assertions)).toBe(true);

      // Full replay logic is added when domain commands exist (Prompt 05+).
      // For now, verify the schema is well-formed.
      for (const assertion of scenario.assertions) {
        expect(typeof assertion.check).toBe("string");
        expect(assertion.expected).not.toBeUndefined();
      }
    });
  }
});
