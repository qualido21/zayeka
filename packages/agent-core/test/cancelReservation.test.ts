import { beforeEach, describe, expect, it, vi } from "vitest";
import { confirmBooking, type ConfirmBookingDeps } from "../src/confirmBooking";
import { cancelReservation, type CancelReservationDeps } from "../src/cancelReservation";
import { mockInventoryService } from "../src/mockInventoryService";

// confirmBooking marks slots booked in the shared singleton (E14) — reset between tests.
beforeEach(() => mockInventoryService.clearBookings());

function makeConfirmDeps(): ConfirmBookingDeps {
  return {
    createCalendarHold: vi.fn(async ({ code }) => ({ eventId: `evt-${code}`, mode: "live" as const })),
    appendReservationLog: vi.fn(async () => ({ rowId: 7, mode: "live" as const })),
  };
}

function makeCancelDeps(overrides: Partial<CancelReservationDeps> = {}): CancelReservationDeps {
  return {
    deleteCalendarHold: vi.fn(async () => ({ mode: "live" as const })),
    updateReservationLogFields: vi.fn(async () => ({ mode: "live" as const })),
    ...overrides,
  };
}

describe("cancelReservation", () => {
  it("E6: returns not_found for an unknown code without touching any MCP client", async () => {
    const deps = makeCancelDeps();

    const result = await cancelReservation("TABLE-NOPE", deps);

    expect(result).toEqual({ ok: false, reason: "not_found" });
    expect(deps.deleteCalendarHold).not.toHaveBeenCalled();
    expect(deps.updateReservationLogFields).not.toHaveBeenCalled();
  });

  it("cancels a real reservation: deletes the Calendar hold and marks the Sheet row cancelled", async () => {
    const confirmed = await confirmBooking(
      { occasion: "special_occasion", date: "2026-05-30", time: "20:00" },
      makeConfirmDeps()
    );
    if (!confirmed.ok) throw new Error("setup: expected confirmBooking to succeed");

    const cancelDeps = makeCancelDeps();
    const result = await cancelReservation(confirmed.reservation.code, cancelDeps);

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("expected ok result");
    expect(result.reservation.status).toBe("cancelled");
    expect(cancelDeps.deleteCalendarHold).toHaveBeenCalledWith({
      code: confirmed.reservation.code,
      eventId: confirmed.reservation.calendarEventId,
    });
    expect(cancelDeps.updateReservationLogFields).toHaveBeenCalledWith({
      rowId: confirmed.reservation.sheetRowId,
      status: "cancelled",
    });
    // The cancelled slot is released back to inventory (E14 bookkeeping).
    expect(await mockInventoryService.isBooked("2026-05-30", "special_occasion", "20:00")).toBe(false);
  });

  it("is case/whitespace insensitive on the code", async () => {
    const confirmed = await confirmBooking(
      { occasion: "bar_lounge", date: "2026-05-30", time: "18:00" },
      makeConfirmDeps()
    );
    if (!confirmed.ok) throw new Error("setup: expected confirmBooking to succeed");

    const result = await cancelReservation(`  ${confirmed.reservation.code.toLowerCase()}  `, makeCancelDeps());

    expect(result.ok).toBe(true);
  });

  it("E7: cancelling an already-cancelled reservation returns already_cancelled, not a duplicate MCP call", async () => {
    const confirmed = await confirmBooking(
      { occasion: "outdoor_patio", date: "2026-05-30", time: "19:30" },
      makeConfirmDeps()
    );
    if (!confirmed.ok) throw new Error("setup: expected confirmBooking to succeed");

    const deps = makeCancelDeps();
    const first = await cancelReservation(confirmed.reservation.code, deps);
    expect(first.ok).toBe(true);

    const second = await cancelReservation(confirmed.reservation.code, deps);
    expect(second).toEqual({ ok: false, reason: "already_cancelled" });
    // Only the first cancel actually touched Calendar/Sheets.
    expect(deps.deleteCalendarHold).toHaveBeenCalledTimes(1);
    expect(deps.updateReservationLogFields).toHaveBeenCalledTimes(1);
  });
});
