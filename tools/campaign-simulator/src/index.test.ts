import { describe, it, expect } from "vitest";
import { simulateCampaignPaths } from "./index.js";

describe("simulateCampaignPaths (stub)", () => {
  it("returns a passing result for any input", () => {
    const result = simulateCampaignPaths({
      contentDir: "/tmp/test-content",
      seed: "test-seed-42",
    });
    expect(result.passed).toBe(true);
    expect(result.pathsSimulated).toBe(0);
    expect(result.notes.length).toBeGreaterThan(0);
    expect(result.notes[0]).toContain("not yet implemented");
  });
});
