import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { validateContent } from "../validator.js";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeTempDir(): string {
  const dir = join(tmpdir(), `cv-test-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  mkdirSync(dir, { recursive: true });
  return dir;
}

function writeSchemaVersion(dir: string, data: unknown): void {
  writeFileSync(join(dir, "schema-version.json"), JSON.stringify(data), "utf-8");
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("validateContent", () => {
  let tempDir: string;

  beforeAll(() => {
    tempDir = makeTempDir();
  });

  afterAll(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it("passes when schema-version.json is valid", () => {
    writeSchemaVersion(tempDir, { schemaVersion: "1.0", contentVersion: "0.1.0" });
    const report = validateContent({ contentDir: tempDir });
    expect(report.passed).toBe(true);
    expect(report.errorCount).toBe(0);
  });

  it("fails when schema-version.json is missing", () => {
    const emptyDir = makeTempDir();
    const report = validateContent({ contentDir: emptyDir });
    expect(report.passed).toBe(false);
    expect(report.errorCount).toBeGreaterThan(0);
    const rule = report.issues.find((i) => i.rule === "schema-version-missing");
    expect(rule).toBeDefined();
    rmSync(emptyDir, { recursive: true, force: true });
  });

  it("fails when schemaVersion field has wrong format", () => {
    const badDir = makeTempDir();
    writeSchemaVersion(badDir, { schemaVersion: "v1.0", contentVersion: "0.1.0" });
    const report = validateContent({ contentDir: badDir });
    expect(report.passed).toBe(false);
    expect(report.issues.some((i) => i.rule === "schema-version-format")).toBe(true);
    rmSync(badDir, { recursive: true, force: true });
  });

  it("fails when schema version is incompatible (too new)", () => {
    const futureDir = makeTempDir();
    writeSchemaVersion(futureDir, { schemaVersion: "99.0", contentVersion: "0.1.0" });
    const report = validateContent({ contentDir: futureDir });
    expect(report.passed).toBe(false);
    expect(report.issues.some((i) => i.rule === "schema-version-compatibility")).toBe(true);
    rmSync(futureDir, { recursive: true, force: true });
  });

  it("fails when contentVersion is missing", () => {
    const badDir = makeTempDir();
    writeSchemaVersion(badDir, { schemaVersion: "1.0" });
    const report = validateContent({ contentDir: badDir });
    expect(report.passed).toBe(false);
    rmSync(badDir, { recursive: true, force: true });
  });
});
