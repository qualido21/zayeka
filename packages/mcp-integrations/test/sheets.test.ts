import { describe, expect, it } from "vitest";
import { appendReservationLog, updateReservationLogFields } from "../src/sheets";

// No GOOGLE_* env vars are set in this test environment, so these exercise the mock-mode path.
describe("appendReservationLog (mock mode)", () => {
  it("assigns an incrementing mock row id", async () => {
    const first = await appendReservationLog({
      code: "TABLE-E55",
      date: "2026-05-30",
      occasionLabel: "Standard Dining",
      time: "18:30",
      status: "confirmed",
    });
    const second = await appendReservationLog({
      code: "TABLE-F66",
      date: "2026-05-30",
      occasionLabel: "Standard Dining",
      time: "19:00",
      status: "confirmed",
    });

    expect(second.rowId).toBeGreaterThan(first.rowId);
    expect(first.mode).toBe("mock");
  });

  it("is idempotent by code: a retry with the same code returns the same cached row", async () => {
    const params = {
      code: "TABLE-G77",
      date: "2026-05-30",
      occasionLabel: "Outdoor / Patio",
      time: "19:30",
      status: "confirmed",
    };

    const first = await appendReservationLog(params);
    const second = await appendReservationLog(params);

    expect(second).toBe(first);
  });
});

describe("updateReservationLogFields (mock mode)", () => {
  it("succeeds for a status-only update (cancel)", async () => {
    const result = await updateReservationLogFields({ rowId: 1, status: "cancelled" });
    expect(result).toEqual({ mode: "mock" });
  });

  it("succeeds for a status+date+time update (reschedule)", async () => {
    const result = await updateReservationLogFields({
      rowId: 2,
      status: "rescheduled",
      date: "2026-06-05",
      time: "20:30",
    });
    expect(result).toEqual({ mode: "mock" });
  });
});
