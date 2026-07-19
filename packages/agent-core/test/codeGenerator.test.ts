import { describe, expect, it } from "vitest";
import { CodeGenerator } from "../src/codeGenerator";

const CODE_FORMAT = /^TABLE-[A-Z][A-Z0-9]{2}$/;
const AMBIGUOUS_CHARS = /[O0I1L]/;

describe("CodeGenerator", () => {
  it("generates codes matching TABLE-{A-Z}[A-Z0-9]{2} and excluding ambiguous characters", async () => {
    const generator = new CodeGenerator();

    for (let i = 0; i < 200; i++) {
      const code = await generator.generate();
      expect(code).toMatch(CODE_FORMAT);
      expect(code.slice("TABLE-".length)).not.toMatch(AMBIGUOUS_CHARS);
    }
  });

  it("never returns a code already marked as taken", async () => {
    const generator = new CodeGenerator();
    const usedCodes = new Set<string>();

    for (let i = 0; i < 500; i++) {
      const code = await generator.generate((candidate) => usedCodes.has(candidate));
      expect(usedCodes.has(code)).toBe(false);
      usedCodes.add(code);
    }

    expect(usedCodes.size).toBe(500);
  });

  it("retries when a candidate collides before finding a free code", async () => {
    const generator = new CodeGenerator();
    let calls = 0;

    const code = await generator.generate((_candidate) => {
      calls += 1;
      return calls <= 3; // first 3 candidates are "taken"
    });

    expect(calls).toBe(4);
    expect(code).toMatch(CODE_FORMAT);
  });

  it("throws if no unique code can be found within the attempt limit", async () => {
    const generator = new CodeGenerator();

    await expect(generator.generate(() => true)).rejects.toThrow(/unable to generate a unique code/);
  });
});
