import type { Content } from "@saffron-table/ai-clients";

export type OccasionType =
  | "standard_dining"
  | "large_group"
  | "outdoor_patio"
  | "special_occasion"
  | "bar_lounge";

export const OCCASION_TYPES: OccasionType[] = [
  "standard_dining",
  "large_group",
  "outdoor_patio",
  "special_occasion",
  "bar_lounge",
];

export const OCCASION_LABELS: Record<OccasionType, string> = {
  standard_dining: "Standard Dining",
  large_group: "Large Group 6+",
  outdoor_patio: "Outdoor / Patio",
  special_occasion: "Special Occasion",
  bar_lounge: "Bar / Lounge",
};

export type Intent =
  | "book_new"
  | "check_availability"
  | "reschedule_reservation"
  | "cancel_reservation"
  | "general_inquiry";

export type ReservationStatus = "tentative_hold" | "cancelled" | "rescheduled";

export interface Reservation {
  code: string;
  occasion: OccasionType;
  date: string; // ISO date, e.g. "2026-05-30"
  time: string; // "HH:mm"
  timezone: "Asia/Kolkata";
  status: ReservationStatus;
  calendarEventId?: string;
  sheetRowId?: number;
  createdAt: number; // epoch ms
  expiresAt: number; // epoch ms — +15 min hold messaging (informational)
}

export interface SessionSlots {
  occasion?: OccasionType;
  date?: string;
  time?: string;
  code?: string;
}

export interface SessionState {
  sessionId: string;
  intent?: Intent;
  slots: SessionSlots;
  turnCount: number;
  lastAgentMessage?: string;
  /** Most recent offer_slots result, so the widget can render real tappable slot cards. */
  lastOffer?: SlotQueryResult;
  /** Raw Gemini conversation history (user/model turns, including function call/response parts). */
  history: Content[];
  createdAt: number;
  updatedAt: number;
}

export interface SlotOffer {
  date: string;
  time: string;
  occasion: OccasionType;
  isExactMatch: boolean;
}

export type SlotQueryStatus = "exact" | "nearby" | "none";

export interface SlotQueryResult {
  status: SlotQueryStatus;
  offers: SlotOffer[];
}

export type InventoryByDate = Record<string, Partial<Record<OccasionType, string[]>>>;
