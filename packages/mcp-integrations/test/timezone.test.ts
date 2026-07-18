import { describe, expect, it } from "vitest";
import { addMinutesToWallClock, nowInIstIso, toIstIso } from "../src/timezone";

describe("toIstIso", () => {
  it("appends the fixed +05:30 offset with no Date math", () => {
    expect(toIstIso("2026-05-30", "20:00")).toBe("2026-05-30T20:00:00+05:30");
  });
});

describe("addMinutesToWallClock", () => {
  it("adds minutes within the same hour", () => {
    expect(addMinutesToWallClock("2026-05-30", "20:00", 15)).toEqual({ date: "2026-05-30", time: "20:15" });
  });

  it("rolls over to the next hour", () => {
    expect(addMinutesToWallClock("2026-05-30", "20:00", 90)).toEqual({ date: "2026-05-30", time: "21:30" });
  });

  it("rolls over to the next calendar day past midnight", () => {
    expect(addMinutesToWallClock("2026-05-30", "23:15", 90)).toEqual({ date: "2026-05-31", time: "00:45" });
  });

  it("is independent of the server's local timezone (pure UTC-based arithmetic)", () => {
    // Regression guard: an implementation using `new Date(year, month, day, ...)` (local time)
    // instead of Date.UTC would give a different answer depending on TZ env / server locale.
    const originalTz = process.env.TZ;
    process.env.TZ = "America/Los_Angeles";
    try {
      expect(addMinutesToWallClock("2026-05-30", "23:15", 90)).toEqual({ date: "2026-05-31", time: "00:45" });
    } finally {
      process.env.TZ = originalTz;
    }
  });
});

describe("nowInIstIso", () => {
  it("matches the YYYY-MM-DDTHH:mm:ss+05:30 shape", () => {
    expect(nowInIstIso()).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+05:30$/);
  });
});
