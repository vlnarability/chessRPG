import { describe, it, expect } from "vitest";
import { InMemoryLogger, noopLogger } from "../logger.js";

describe("InMemoryLogger", () => {
  it("captures log entries in order", () => {
    const logger = new InMemoryLogger("test-system");
    logger.debug("debug msg");
    logger.info("info msg");
    logger.warn("warn msg");
    logger.error("error msg");

    const entries = logger.getEntries();
    expect(entries).toHaveLength(4);
    expect(entries[0].level).toBe("debug");
    expect(entries[1].level).toBe("info");
    expect(entries[2].level).toBe("warn");
    expect(entries[3].level).toBe("error");
  });

  it("stores the system name on each entry", () => {
    const logger = new InMemoryLogger("my-system");
    logger.info("hello");
    expect(logger.getEntries()[0].system).toBe("my-system");
  });

  it("stores extra data on entries", () => {
    const logger = new InMemoryLogger("sys");
    logger.warn("problem", { code: 42, source: "board" });
    const entry = logger.getEntries()[0];
    expect(entry.data).toEqual({ code: 42, source: "board" });
  });

  it("filters entries by level", () => {
    const logger = new InMemoryLogger("sys");
    logger.info("a");
    logger.error("b");
    logger.info("c");

    expect(logger.getEntriesByLevel("info")).toHaveLength(2);
    expect(logger.getEntriesByLevel("error")).toHaveLength(1);
    expect(logger.getEntriesByLevel("debug")).toHaveLength(0);
  });

  it("respects minLevel setting", () => {
    const logger = new InMemoryLogger("sys", "warn");
    logger.debug("discarded");
    logger.info("also discarded");
    logger.warn("kept");

    expect(logger.getEntries()).toHaveLength(1);
    expect(logger.getEntries()[0].level).toBe("warn");
  });

  it("clear() empties the entry buffer", () => {
    const logger = new InMemoryLogger("sys");
    logger.info("a");
    logger.info("b");
    logger.clear();
    expect(logger.getEntries()).toHaveLength(0);
  });
});

describe("noopLogger", () => {
  it("does not throw on any call", () => {
    expect(() => {
      noopLogger.debug("d");
      noopLogger.info("i");
      noopLogger.warn("w");
      noopLogger.error("e");
    }).not.toThrow();
  });
});
