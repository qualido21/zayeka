import {
  appendReservationLog as appendReservationLogReal,
  createCalendarHold as createCalendarHoldReal,
} from "@saffron-table/mcp-integrations";
import { codeGenerator } from "./codeGenerator";
import { logEvent } from "./logger";
import { mockInventoryService } from "./mockInventoryService";
import { reservationStore } from "./reservationStore";
import { OCCASION_LABELS, type OccasionType, type Reservation } from "./types";

const SHEET_APPEND_MAX_ATTEMPTS = 3;
const SHEET_APPEND_RETRY_DELAY_MS = 300;

export interface ConfirmBookingParams {
  occasion: OccasionType;
  date: string;
  time: string;
}

export type ConfirmBookingResult =
  | { ok: true; reservation: Reservation }
  | { ok: false; reason: "slot_taken"; error: string }
  | { ok: false; reason: "calendar_failed"; error: string };

export interface ConfirmBookingDeps {
  createCalendarHold: typeof createCalendarHoldReal;
  appendReservationLog: typeof appendReservationLogReal;
}

const defaultDeps: ConfirmBookingDeps = {
  createCalendarHold: createCalendarHoldReal,
  appendReservationLog: appendReservationLogReal,
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * PRD §10 MCP Failure Handling:
 * - Calendar fails -> do NOT issue a code; apologize and offer retry or an alternate channel.
 * - Calendar succeeds but Sheet fails -> retry Sheet 3x, log an alert, still return the code
 *   (the Calendar hold already exists).
 *
 * PRD §12 E14 ("slot taken between offer and confirm"): re-checks the exact requested slot right
 * before booking (the offer the guest saw could be stale by the time they confirm) and marks it
 * booked afterward, so the next getSlots() call correctly excludes it.
 *
 * `deps` defaults to the real @saffron-table/mcp-integrations client (itself mock/live-gated by
 * env vars) and is only overridden in tests, so this orchestration logic is testable without live
 * Google credentials.
 */
export async function confirmBooking(
  params: ConfirmBookingParams,
  deps: ConfirmBookingDeps = defaultDeps
): Promise<ConfirmBookingResult> {
  const stillAvailable = (await mockInventoryService.getSlots(params)).status === "exact";
  if (!stillAvailable) {
    logEvent("booking.slot_taken", { ...params });
    return {
      ok: false,
      reason: "slot_taken",
      error: "That slot was just taken by another guest — let me check what else is available.",
    };
  }

  const code = await codeGenerator.generate((candidate) => reservationStore.has(candidate));
  const occasionLabel = OCCASION_LABELS[params.occasion];

  let calendarEventId: string;
  try {
    const hold = await deps.createCalendarHold({
      code,
      occasion: params.occasion,
      occasionLabel,
      date: params.date,
      time: params.time,
    });
    calendarEventId = hold.eventId;
    logEvent("mcp.calendar_hold", { ok: true, code, mode: hold.mode });
  } catch (error) {
    logEvent("mcp.calendar_hold", { ok: false, code, error: String(error) });
    console.error(`[confirmBooking] Calendar hold failed for candidate code ${code}; no code issued.`, error);
    return {
      ok: false,
      reason: "calendar_failed",
      error:
        "We couldn't secure your table hold just now. Please try again in a moment, or let our staff know when you arrive.",
    };
  }

  await mockInventoryService.markBooked(params.date, params.occasion, params.time);

  let reservation = await reservationStore.createConfirmed({
    code,
    occasion: params.occasion,
    date: params.date,
    time: params.time,
    calendarEventId,
  });

  for (let attempt = 1; attempt <= SHEET_APPEND_MAX_ATTEMPTS; attempt++) {
    try {
      const logResult = await deps.appendReservationLog({
        code,
        date: params.date,
        occasionLabel,
        time: params.time,
        status: "confirmed",
      });
      reservation = await reservationStore.setSheetRowId(code, logResult.rowId);
      logEvent("mcp.sheet_append", { ok: true, code, rowId: logResult.rowId, mode: logResult.mode, attempt });
      break;
    } catch (error) {
      if (attempt === SHEET_APPEND_MAX_ATTEMPTS) {
        logEvent("mcp.sheet_append", { ok: false, code, attempts: SHEET_APPEND_MAX_ATTEMPTS, error: String(error) });
        console.error(
          `[confirmBooking] Sheet append failed after ${SHEET_APPEND_MAX_ATTEMPTS} attempts for ${code} — ` +
            "Calendar hold already exists, issuing the code anyway per PRD §10.",
          error
        );
      } else {
        await sleep(SHEET_APPEND_RETRY_DELAY_MS * attempt);
      }
    }
  }

  logEvent("booking.confirmed", {
    code,
    occasion: params.occasion,
    date: params.date,
    time: params.time,
    sheetLogged: reservation.sheetRowId !== undefined,
  });
  return { ok: true, reservation };
}
