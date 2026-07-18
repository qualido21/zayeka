import { describe, expect, it } from "vitest";
import { createCalendarHold, deleteCalendarHold, updateCalendarHold } from "../src/calendar";

// No GOOGLE_* env vars are set in this test environment, so these exercise the mock-mode path.
describe("createCalendarHold (mock mode)", () => {
  it("returns a deterministic mock event id derived from the code", async () => {
    const result = await createCalendarHold({
      code: "TABLE-A11",
      occasion: "special_occasion",
      occasionLabel: "Special Occasion",
      date: "2026-05-30",
      time: "20:00",
    });

    expect(result).toEqual({ eventId: "mock-cal-TABLE-A11", mode: "mock" });
  });

  it("is idempotent by code: a second call with the same code returns the identical cached result", async () => {
    const params = {
      code: "TABLE-B22",
      occasion: "large_group",
      occasionLabel: "Large Group 6+",
      date: "2026-05-30",
      time: "19:00",
    };

    const first = await createCalendarHold(params);
    const second = await createCalendarHold(params);

    expect(second).toBe(first); // same cached object reference, not just an equal value
  });

  it("issues distinct results for distinct codes", async () => {
    const a = await createCalendarHold({
      code: "TABLE-C33",
      occasion: "bar_lounge",
      occasionLabel: "Bar / Lounge",
      date: "2026-05-30",
      time: "18:00",
    });
    const b = await createCalendarHold({
      code: "TABLE-D44",
      occasion: "bar_lounge",
      occasionLabel: "Bar / Lounge",
      date: "2026-05-30",
      time: "18:00",
    });

    expect(a.eventId).not.toBe(b.eventId);
  });
});

describe("updateCalendarHold (mock mode)", () => {
  it("succeeds without throwing and reports mock mode", async () => {
    const result = await updateCalendarHold({
      eventId: "mock-cal-TABLE-Z99",
      code: "TABLE-Z99",
      occasion: "standard_dining",
      occasionLabel: "Standard Dining",
      date: "2026-06-01",
      time: "19:00",
    });

    expect(result).toEqual({ mode: "mock" });
  });
});

describe("deleteCalendarHold (mock mode)", () => {
  it("succeeds without throwing and reports mock mode", async () => {
    const result = await deleteCalendarHold({ code: "TABLE-Z99", eventId: "mock-cal-TABLE-Z99" });

    expect(result).toEqual({ mode: "mock" });
  });
});
