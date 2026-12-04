/**
 * Regression scenario runner.
 *
 * A scenario is a JSON file describing:
 * - An initial state (or reference to a fixture)
 * - A sequence of commands/actions to replay
 * - Expected outputs at each step
 *
 * The runner replays the scenario and compares results.
 * This format is expanded as game systems are built (Prompts 05+).
 */

import { readFileSync } from "node:fs";
import { z } from "zod";

/** Schema for a regression scenario file. */
const RegressionScenarioSchema = z.object({
  id: z.string().min(1),
  description: z.string(),
  tags: z.array(z.string()).default([]),
  seed: z.string().optional(),
  steps: z.array(
    z.object({
      action: z.string(),
      input: z.unknown().optional(),
      expectedOutput: z.unknown().optional(),
      expectedError: z.string().optional(),
    })
  ),
});

export type RegressionScenario = z.infer<typeof RegressionScenarioSchema>;

export interface StepResult {
  stepIndex: number;
  action: string;
  passed: boolean;
  error?: string;
}

export interface ScenarioResult {
  scenarioId: string;
  passed: boolean;
  stepResults: StepResult[];
  error?: string;
}

/** Load a regression scenario from a JSON file. */
export function loadScenario(filePath: string): RegressionScenario {
  const text = readFileSync(filePath, "utf-8");
  const raw = JSON.parse(text);
  const result = RegressionScenarioSchema.safeParse(raw);
  if (!result.success) {
    throw new Error(
      `Invalid regression scenario at "${filePath}": ${result.error.issues
        .map((i) => `${i.path.join(".")}: ${i.message}`)
        .join(", ")}`
    );
  }
  return result.data;
}

/**
 * Replay a scenario against a step handler.
 * The handler receives each step and returns the actual output.
 * Pass null as the handler to use a no-op (framework smoke test).
 */
export function replayScenario(
  scenario: RegressionScenario,
  stepHandler: ((action: string, input: unknown) => unknown) | null
): ScenarioResult {
  const stepResults: StepResult[] = [];

  for (let i = 0; i < scenario.steps.length; i++) {
    const step = scenario.steps[i];

    if (stepHandler === null) {
      // No-op: just record each step as pending
      stepResults.push({
        stepIndex: i,
        action: step.action,
        passed: true,
      });
      continue;
    }

    try {
      const actual = stepHandler(step.action, step.input);

      if (step.expectedOutput !== undefined) {
        const matches =
          JSON.stringify(actual) === JSON.stringify(step.expectedOutput);
        stepResults.push({
          stepIndex: i,
          action: step.action,
          passed: matches,
          error: matches
            ? undefined
            : `Expected ${JSON.stringify(step.expectedOutput)}, got ${JSON.stringify(actual)}`,
        });
      } else {
        stepResults.push({ stepIndex: i, action: step.action, passed: true });
      }
    } catch (err) {
      const errMsg = String(err);
      if (step.expectedError !== undefined && errMsg.includes(step.expectedError)) {
        stepResults.push({ stepIndex: i, action: step.action, passed: true });
      } else {
        stepResults.push({
          stepIndex: i,
          action: step.action,
          passed: false,
          error: `Unexpected error: ${errMsg}`,
        });
      }
    }
  }

  const passed = stepResults.every((r) => r.passed);
  return { scenarioId: scenario.id, passed, stepResults };
}
