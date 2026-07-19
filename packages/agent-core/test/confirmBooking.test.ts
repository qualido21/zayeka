import { beforeEach, describe, expect, it, vi } from "vitest";
import { confirmBooking, type ConfirmBookingDeps } from "../src/confirmBooking";
import { mockInventoryService } from "../src/mockInventoryService";
import { reservationStore } from "../src/reservationStore";

function makeDeps(overrides: Partial<ConfirmBookingDeps> = {}): ConfirmBookingDeps {
  return {
    createCalendarHold: vi.fn(async ({ code }) => ({ eventId: `evt-${code}`, mode: "live" as const })),
    appendReservationLog: vi.fn(async () => ({ rowId: 1, mode: "live" as const })),
    ...overrides,
  };
}

// confirmBooking now marks slots as booked in the shared singleton (E14) — reset between tests so
// each case sees a fresh inventory.
beforeEach(() => mockInventoryService.clearBookings());

describe("confirmBooking", () => {
  it("issues a code when Calendar and Sheet both succeed, persisting calendarEventId and sheetRowId", async () => {
    const deps = makeDeps();

    const result = await confirmBooking({ occasion: "special_occasion", date: "2026-05-30", time: "20:00" }, deps);

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("expected ok result");
    expect(result.reservation.code).toMatch(/^TABLE-[A-Z][A-Z0-9]{2}$/);
    expect(result.reservation.calendarEventId).toBe(`evt-${result.reservation.code}`);
    expect(result.reservation.sheetRowId).toBe(1);
    expect(await reservationStore.get(result.reservation.code)).toEqual(result.reservation);
  });

  it("does NOT issue a code when the Calendar hold fails", async () => {
    const deps = makeDeps({
      createCalendarHold: vi.fn(async () => {
        throw new Error("Calendar API unavailable");
      }),
    });

    const result = await confirmBooking({ occasion: "large_group", date: "2026-05-30", time: "19:00" }, deps);

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("expected failure result");
    expect(result.error).toMatch(/couldn't secure your table hold/i);
    expect(deps.appendReservationLog).not.toHaveBeenCalled();
  });

  it("retries the Sheet append up to 3 times and succeeds if a later attempt works", async () => {
    let calls = 0;
    const deps = makeDeps({
      appendReservationLog: vi.fn(async () => {
        calls += 1;
        if (calls < 3) throw new Error("Sheets API transient error");
        return { rowId: 42, mode: "live" as const };
      }),
    });

    const result = await confirmBooking({ occasion: "bar_lounge", date: "2026-05-30", time: "18:00" }, deps);

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("expected ok result");
    expect(calls).toBe(3);
    expect(result.reservation.sheetRowId).toBe(42);
  }, 10_000);

  it("still issues the code if the Sheet append fails all 3 attempts (Calendar hold already exists)", async () => {
    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const deps = makeDeps({
      appendReservationLog: vi.fn(async () => {
        throw new Error("Sheets API down");
      }),
    });

    const result = await confirmBooking({ occasion: "outdoor_patio", date: "2026-05-30", time: "19:30" }, deps);

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("expected ok result");
    expect(result.reservation.calendarEventId).toBe(`evt-${result.reservation.code}`);
    expect(result.reservation.sheetRowId).toBeUndefined();
    expect(deps.appendReservationLog).toHaveBeenCalledTimes(3);
    expect(consoleErrorSpy).toHaveBeenCalled();

    consoleErrorSpy.mockRestore();
  }, 10_000);

  it("E14: rejects with slot_taken when the same slot is confirmed twice, without calling Calendar", async () => {
    const first = await confirmBooking({ occasion: "special_occasion", date: "2026-05-30", time: "21:00" }, makeDeps());
    expect(first.ok).toBe(true);

    const deps = makeDeps();
    const second = await confirmBooking({ occasion: "special_occasion", date: "2026-05-30", time: "21:00" }, deps);

    expect(second.ok).toBe(false);
    if (second.ok) throw new Error("expected failure result");
    expect(second.reason).toBe("slot_taken");
    expect(deps.createCalendarHold).not.toHaveBeenCalled();
    expect(deps.appendReservationLog).not.toHaveBeenCalled();
  });

  it("E14: a booked slot disappears from subsequent getSlots offers", async () => {
    const before = await mockInventoryService.getSlots({ date: "2026-05-30", occasion: "large_group" });
    expect(before.offers.map((o) => o.time)).toEqual(["19:00", "20:00"]);

    const result = await confirmBooking({ occasion: "large_group", date: "2026-05-30", time: "19:00" }, makeDeps());
    expect(result.ok).toBe(true);

    const after = await mockInventoryService.getSlots({ date: "2026-05-30", occasion: "large_group" });
    expect(after.offers.map((o) => o.time)).toEqual(["20:00"]);
  });

  it("E14: a Calendar failure does NOT consume the slot (no phantom holds)", async () => {
    const deps = makeDeps({
      createCalendarHold: vi.fn(async () => {
        throw new Error("Calendar API unavailable");
      }),
    });

    const failed = await confirmBooking({ occasion: "bar_lounge", date: "2026-05-30", time: "22:00" }, deps);
    expect(failed.ok).toBe(false);

    // Slot must still be bookable after the failed attempt.
    const retry = await confirmBooking({ occasion: "bar_lounge", date: "2026-05-30", time: "22:00" }, makeDeps());
    expect(retry.ok).toBe(true);
  });
});
