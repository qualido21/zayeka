import { storage } from "./storage";
import type { OccasionType, Reservation, ReservationStatus } from "./types";

const HOLD_DURATION_MS = 15 * 60 * 1000;

export interface CreateConfirmedReservationParams {
  code: string;
  occasion: OccasionType;
  date: string;
  time: string;
  calendarEventId: string;
}

function key(code: string): string {
  return `reservation:${code}`;
}

export class ReservationStore {
  async has(code: string): Promise<boolean> {
    return storage.exists(key(code));
  }

  async get(code: string): Promise<Reservation | undefined> {
    const raw = await storage.get(key(code));
    return raw ? (JSON.parse(raw) as Reservation) : undefined;
  }

  /** Only called once a Calendar hold has actually succeeded (PRD §10: Calendar is required
   *  before a code is ever issued) — there is deliberately no "create without a calendarEventId". */
  async createConfirmed(params: CreateConfirmedReservationParams): Promise<Reservation> {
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
    await storage.set(key(params.code), JSON.stringify(reservation));
    return reservation;
  }

  private async patch(code: string, changes: Partial<Reservation>): Promise<Reservation> {
    const existing = await this.get(code);
    if (!existing) {
      throw new Error(`ReservationStore: reservation ${code} not found`);
    }
    const updated: Reservation = { ...existing, ...changes };
    await storage.set(key(code), JSON.stringify(updated));
    return updated;
  }

  async setSheetRowId(code: string, sheetRowId: number): Promise<Reservation> {
    return this.patch(code, { sheetRowId });
  }

  async updateStatus(code: string, status: ReservationStatus): Promise<Reservation> {
    return this.patch(code, { status });
  }

  async reschedule(code: string, params: { date: string; time: string }): Promise<Reservation> {
    return this.patch(code, { date: params.date, time: params.time, status: "rescheduled" });
  }
}

export const reservationStore = new ReservationStore();
