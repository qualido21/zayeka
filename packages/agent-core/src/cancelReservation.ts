import {
  deleteCalendarHold as deleteCalendarHoldReal,
  updateReservationLogFields as updateReservationLogFieldsReal,
} from "@saffron-table/mcp-integrations";
import { logEvent } from "./logger";
import { mockInventoryService } from "./mockInventoryService";
import { reservationStore } from "./reservationStore";
import type { Reservation } from "./types";

export type CancelReservationResult =
  | { ok: true; reservation: Reservation }
  | { ok: false; reason: "not_found" | "already_cancelled" };

export interface CancelReservationDeps {
  deleteCalendarHold: typeof deleteCalendarHoldReal;
  updateReservationLogFields: typeof updateReservationLogFieldsReal;
}

const defaultDeps: CancelReservationDeps = {
  deleteCalendarHold: deleteCalendarHoldReal,
  updateReservationLogFields: updateReservationLogFieldsReal,
};

/** E6: unknown code -> not_found. E7: already-cancelled code -> already_cancelled (not re-cancelled). */
export async function cancelReservation(
  rawCode: string,
  deps: CancelReservationDeps = defaultDeps
): Promise<CancelReservationResult> {
  const code = rawCode.trim().toUpperCase();
  const reservation = await reservationStore.get(code);

  if (!reservation) {
    return { ok: false, reason: "not_found" };
  }
  if (reservation.status === "cancelled") {
    return { ok: false, reason: "already_cancelled" };
  }

  if (reservation.calendarEventId) {
    await deps.deleteCalendarHold({ code, eventId: reservation.calendarEventId });
  }
  if (reservation.sheetRowId !== undefined) {
    await deps.updateReservationLogFields({ rowId: reservation.sheetRowId, status: "cancelled" });
  }

  const updated = await reservationStore.updateStatus(code, "cancelled");
  await mockInventoryService.markAvailable(reservation.date, reservation.occasion, reservation.time);
  logEvent("booking.cancelled", { code, date: reservation.date, time: reservation.time });
  return { ok: true, reservation: updated };
}
