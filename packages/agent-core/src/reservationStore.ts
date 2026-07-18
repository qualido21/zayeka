import type { OccasionType, Reservation, ReservationStatus } from "./types";

const HOLD_DURATION_MS = 15 * 60 * 1000;

export interface CreateConfirmedReservationParams {
  code: string;
  occasion: OccasionType;
  date: string;
  time: string;
  calendarEventId: string;
}

export class ReservationStore {
  constructor(private reservations: Map<string, Reservation> = new Map()) {}

  has(code: string): boolean {
    return this.reservations.has(code);
  }

  get(code: string): Reservation | undefined {
    return this.reservations.get(code);
  }

  /** Only called once a Calendar hold has actually succeeded (PRD §10: Calendar is required
   *  before a code is ever issued) — there is deliberately no "create without a calendarEventId". */
  createConfirmed(params: CreateConfirmedReservationParams): Reservation {
    const now = Date.now();
    const reservation: Reservation = {
      code: params.code,
      occasion: params.occasion,
      date: params.date,
      time: params.time,
      timezone: "Asia/Kolkata",
      status: "tentative_hold",
      calendarEventId: params.calendarEventId,
      createdAt: now,
      expiresAt: now + HOLD_DURATION_MS,
    };
    this.reservations.set(params.code, reservation);
    return reservation;
  }

  setSheetRowId(code: string, sheetRowId: number): Reservation {
    const existing = this.reservations.get(code);
    if (!existing) {
      throw new Error(`ReservationStore: reservation ${code} not found`);
    }
    const updated: Reservation = { ...existing, sheetRowId };
    this.reservations.set(code, updated);
    return updated;
  }

  updateStatus(code: string, status: ReservationStatus): Reservation {
    const existing = this.reservations.get(code);
    if (!existing) {
      throw new Error(`ReservationStore: reservation ${code} not found`);
    }
    const updated: Reservation = { ...existing, status };
    this.reservations.set(code, updated);
    return updated;
  }

  reschedule(code: string, params: { date: string; time: string }): Reservation {
    const existing = this.reservations.get(code);
    if (!existing) {
      throw new Error(`ReservationStore: reservation ${code} not found`);
    }
    const updated: Reservation = { ...existing, date: params.date, time: params.time, status: "rescheduled" };
    this.reservations.set(code, updated);
    return updated;
  }
}

// Cached on globalThis so the in-memory store survives Next.js dev-server HMR reloads.
const globalForAgentCore = globalThis as unknown as { __agentCoreReservationStore?: ReservationStore };

export const reservationStore = globalForAgentCore.__agentCoreReservationStore ?? new ReservationStore();

if (process.env.NODE_ENV !== "production") {
  globalForAgentCore.__agentCoreReservationStore = reservationStore;
}
