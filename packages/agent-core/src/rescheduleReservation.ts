import {
  updateCalendarHold as updateCalendarHoldReal,
  updateReservationLogFields as updateReservationLogFieldsReal,
} from "@saffron-table/mcp-integrations";
import { logEvent } from "./logger";
import { mockInventoryService } from "./mockInventoryService";
import { reservationStore } from "./reservationStore";
import { OCCASION_LABELS, type Reservation, type SlotOffer } from "./types";

export interface RescheduleReservationParams {
  code: string;
  newDate: string;
  newTime: string;
}

export type RescheduleReservationResult =
  | { ok: true; reservation: Reservation }
  | { ok: false; reason: "not_found" | "already_cancelled" }
  | { ok: false; reason: "unavailable"; offers: SlotOffer[] };

export interface RescheduleReservationDeps {
  updateCalendarHold: typeof updateCalendarHoldReal;
  updateReservationLogFields: typeof updateReservationLogFieldsReal;
}

const defaultDeps: RescheduleReservationDeps = {
  updateCalendarHold: updateCalendarHoldReal,
  updateReservationLogFields: updateReservationLogFieldsReal,
};

/**
 * Single tool call handles both "check" and "confirm": if the requested new slot is available it
 * moves the reservation immediately; if not, it returns alternates for the model to relay — the
 * model calls this again once the guest picks one (mirrors offer_slots/confirm_booking's shape
 * without needing a second tool).
 */
export async function rescheduleReservation(
  params: RescheduleReservationParams,
  deps: RescheduleReservationDeps = defaultDeps
): Promise<RescheduleReservationResult> {
  const code = params.code.trim().toUpperCase();
  const reservation = await reservationStore.get(code);

  if (!reservation) {
    return { ok: false, reason: "not_found" };
  }
  if (reservation.status === "cancelled") {
    return { ok: false, reason: "already_cancelled" };
  }

  const availability = await mockInventoryService.getSlots({
    date: params.newDate,
    occasion: reservation.occasion,
    time: params.newTime,
  });
  if (availability.status !== "exact") {
    return { ok: false, reason: "unavailable", offers: availability.offers };
  }

  if (reservation.calendarEventId) {
    await deps.updateCalendarHold({
      eventId: reservation.calendarEventId,
      code,
      occasion: reservation.occasion,
      occasionLabel: OCCASION_LABELS[reservation.occasion],
      date: params.newDate,
      time: params.newTime,
    });
  }
  if (reservation.sheetRowId !== undefined) {
    await deps.updateReservationLogFields({
      rowId: reservation.sheetRowId,
      status: "rescheduled",
      date: params.newDate,
      time: params.newTime,
    });
  }

  await mockInventoryService.markAvailable(reservation.date, reservation.occasion, reservation.time);
  await mockInventoryService.markBooked(params.newDate, reservation.occasion, params.newTime);

  const updated = await reservationStore.reschedule(code, { date: params.newDate, time: params.newTime });
  logEvent("booking.rescheduled", {
    code,
    fromDate: reservation.date,
    fromTime: reservation.time,
    toDate: params.newDate,
    toTime: params.newTime,
  });
  return { ok: true, reservation: updated };
}
