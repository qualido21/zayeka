import { describe, expect, it } from "vitest";
import { getHoldDurationMinutes } from "../src/durations";

describe("getHoldDurationMinutes", () => {
  it("gives large_group a 120-minute hold", () => {
    expect(getHoldDurationMinutes("large_group")).toBe(120);
  });

  it("gives every other known occasion a 90-minute hold", () => {
    expect(getHoldDurationMinutes("standard_dining")).toBe(90);
    expect(getHoldDurationMinutes("outdoor_patio")).toBe(90);
    expect(getHoldDurationMinutes("special_occasion")).toBe(90);
    expect(getHoldDurationMinutes("bar_lounge")).toBe(90);
  });

  it("falls back to 90 minutes for an unrecognized occasion", () => {
    expect(getHoldDurationMinutes("unknown_occasion")).toBe(90);
  });
});
