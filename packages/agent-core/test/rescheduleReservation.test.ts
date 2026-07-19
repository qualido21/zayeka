import { beforeEach, describe, expect, it, vi } from "vitest";
import { confirmBooking, type ConfirmBookingDeps } from "../src/confirmBooking";
import { cancelReservation } from "../src/cancelReservation";
import { mockInventoryService } from "../src/mockInventoryService";
import { rescheduleReservation, type RescheduleReservationDeps } from "../src/rescheduleReservation";

// confirmBooking marks slots booked in the shared singleton (E14) — reset between tests.
beforeEach(() => mockInventoryService.clearBookings());

function makeConfirmDeps(): ConfirmBookingDeps {
  return {
    createCalendarHold: vi.fn(async ({ code }) => ({ eventId: `evt-${code}`, mode: "live" as const })),
    appendReservationLog: vi.fn(async () => ({ rowId: 9, mode: "live" as const })),
  };
}

function makeRescheduleDeps(overrides: Partial<RescheduleReservationDeps> = {}): RescheduleReservationDeps {
  return {
    updateCalendarHold: vi.fn(async () => ({ mode: "live" as const })),
    updateReservationLogFields: vi.fn(async () => ({ mode: "live" as const })),
    ...overrides,
  };
}

describe("rescheduleReservation", () => {
  it("E6: returns not_found for an unknown code", async () => {
    const result = await rescheduleReservation(
      { code: "TABLE-NOPE", newDate: "2026-05-30", newTime: "20:00" },
      makeRescheduleDeps()
    );
    expect(result).toEqual({ ok: false, reason: "not_found" });
  });

  it("moves a real reservation to an available exact slot, updating Calendar and Sheet", async () => {
    const confirmed = await confirmBooking(
      { occasion: "special_occasion", date: "2026-05-30", time: "19:00" },
      makeConfirmDeps()
    );
    if (!confirmed.ok) throw new Error("setup: expected confirmBooking to succeed");

    const deps = makeRescheduleDeps();
    // 2026-05-30 special_occasion has an exact slot at 20:00 in the Sprint 4 mock inventory.
    const result = await rescheduleReservation(
      { code: confirmed.reservation.code, newDate: "2026-05-30", newTime: "20:00" },
      deps
    );

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("expected ok result");
    expect(result.reservation.date).toBe("2026-05-30");
    expect(result.reservation.time).toBe("20:00");
    expect(result.reservation.status).toBe("rescheduled");
    expect(deps.updateCalendarHold).toHaveBeenCalledWith(
      expect.objectContaining({ eventId: confirmed.reservation.calendarEventId, date: "2026-05-30", time: "20:00" })
    );
    expect(deps.updateReservationLogFields).toHaveBeenCalledWith({
      rowId: confirmed.reservation.sheetRowId,
      status: "rescheduled",
      date: "2026-05-30",
      time: "20:00",
    });
    // E14 bookkeeping: the old slot is released, the new one is held.
    expect(await mockInventoryService.isBooked("2026-05-30", "special_occasion", "19:00")).toBe(false);
    expect(await mockInventoryService.isBooked("2026-05-30", "special_occasion", "20:00")).toBe(true);
  });

  it("E4/E14-style: returns alternates instead of moving the reservation when the requested slot isn't free", async () => {
    const confirmed = await confirmBooking(
      { occasion: "standard_dining", date: "2026-05-30", time: "18:00" },
      makeConfirmDeps()
    );
    if (!confirmed.ok) throw new Error("setup: expected confirmBooking to succeed");

    const deps = makeRescheduleDeps();
    // 19:50 has no exact standard_dining slot on 2026-05-30 (per Sprint 4's mock inventory), only nearby ones.
    const result = await rescheduleReservation(
      { code: confirmed.reservation.code, newDate: "2026-05-30", newTime: "19:50" },
      deps
    );

    expect(result.ok).toBe(false);
    if (result.ok || result.reason !== "unavailable") throw new Error("expected an 'unavailable' result");
    expect(result.offers.length).toBeGreaterThan(0);
    expect(deps.updateCalendarHold).not.toHaveBeenCalled();
    expect(deps.updateReservationLogFields).not.toHaveBeenCalled();
  });

  it("E7: refuses to reschedule an already-cancelled reservation", async () => {
    const confirmed = await confirmBooking(
      { occasion: "large_group", date: "2026-05-30", time: "19:00" },
      makeConfirmDeps()
    );
    if (!confirmed.ok) throw new Error("setup: expected confirmBooking to succeed");

    await cancelReservation(confirmed.reservation.code, {
      deleteCalendarHold: vi.fn(async () => ({ mode: "live" as const })),
      updateReservationLogFields: vi.fn(async () => ({ mode: "live" as const })),
    });

    const result = await rescheduleReservation(
      { code: confirmed.reservation.code, newDate: "2026-05-30", newTime: "20:00" },
      makeRescheduleDeps()
    );
    expect(result).toEqual({ ok: false, reason: "already_cancelled" });
  });
});
