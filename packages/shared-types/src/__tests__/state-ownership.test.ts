import { describe, it, expect } from "vitest";
import { assertDomainContext } from "../state-ownership.js";

describe("assertDomainContext", () => {
  it("does not throw when called from domain code (isPresentation=false)", () => {
    expect(() => assertDomainContext("domain-service", false)).not.toThrow();
  });

  it("throws when called from presentation code (isPresentation=true)", () => {
    expect(() => assertDomainContext("MyReactComponent", true)).toThrow(
      /Presentation code "MyReactComponent"/,
    );
  });
});
