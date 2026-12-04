import { describe, it, expect } from "vitest";
import { BALANCE_SIM_VERSION, runBalanceSim } from "./index.js";

describe("balance-sim stub", () => {
  it("exports a version string", () => {
    expect(typeof BALANCE_SIM_VERSION).toBe("string");
    expect(BALANCE_SIM_VERSION.length).toBeGreaterThan(0);
  });

  it("runBalanceSim returns a stub result", () => {
    const result = runBalanceSim({ seed: "test-42", iterations: 1 });
    expect(result.completed).toBe(true);
    expect(result.note).toContain("not yet implemented");
  });
});
