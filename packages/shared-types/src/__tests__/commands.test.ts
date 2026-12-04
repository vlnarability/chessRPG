import { describe, it, expect } from "vitest";
import { ok, err, domainError, isOk, isErr } from "../commands.js";

describe("CommandResult helpers", () => {
  it("ok() creates a successful result", () => {
    const result = ok({ foo: 42 });
    expect(result.ok).toBe(true);
    expect(isOk(result)).toBe(true);
    expect(isErr(result)).toBe(false);
    if (isOk(result)) {
      expect(result.value.foo).toBe(42);
    }
  });

  it("err() creates a failed result with errors", () => {
    const result = err(domainError("INVALID_MOVE", "Destination is not reachable", "destination"));
    expect(result.ok).toBe(false);
    expect(isErr(result)).toBe(true);
    expect(isOk(result)).toBe(false);
    if (isErr(result)) {
      expect(result.errors[0].code).toBe("INVALID_MOVE");
      expect(result.errors[0].field).toBe("destination");
    }
  });

  it("domainError() without field omits the field property", () => {
    const e = domainError("GENERIC", "Something went wrong");
    expect(e.field).toBeUndefined();
  });

  it("err() can carry multiple errors", () => {
    const result = err(
      domainError("E1", "First error"),
      domainError("E2", "Second error"),
    );
    if (isErr(result)) {
      expect(result.errors).toHaveLength(2);
    }
  });
});
