import rawMockInventory from "../data/mock-inventory.json" with { type: "json" };
import type { InventoryByDate, OccasionType, SlotOffer, SlotQueryResult } from "./types";

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function slotKey(date: string, occasion: OccasionType, time: string): string {
  return `${date}|${occasion}|${time}`;
}

export interface SlotQuery {
  date: string;
  occasion: OccasionType;
  time?: string;
}

/**
 * Implements PRD §9 Slot-Offer Logic:
 * 1. Query mock inventory for occasion-compatible slots on preferred_date
 * 2. IF exact match available -> offer exact slot
 * 3. ELSE IF nearby slots exist -> offer up to 2 closest by time distance
 * 4. ELSE -> none (caller offers another day)
 *
 * Also tracks confirmed bookings (PRD §12 E14: "slot taken between offer and confirm") so a slot
 * that's already been booked by someone else no longer shows up as available — the mock inventory
 * JSON itself is static and never decremented, this Set is the only source of "is this taken".
 */
export class MockInventoryService {
  private bookedSlots = new Set<string>();

  constructor(private inventory: InventoryByDate = rawMockInventory as InventoryByDate) {}

  getSlots(query: SlotQuery): SlotQueryResult {
    const { date, occasion, time } = query;
    const available = (this.inventory[date]?.[occasion] ?? []).filter(
      (slotTime) => !this.bookedSlots.has(slotKey(date, occasion, slotTime))
    );

    if (!time) {
      if (available.length === 0) {
        return { status: "none", offers: [] };
      }
      return {
        status: "exact",
        offers: available.map((slotTime) => this.toOffer(date, slotTime, occasion, true)),
      };
    }

    if (available.includes(time)) {
      return {
        status: "exact",
        offers: [this.toOffer(date, time, occasion, true)],
      };
    }

    if (available.length === 0) {
      return { status: "none", offers: [] };
    }

    const targetMinutes = toMinutes(time);
    const nearest = [...available]
      .sort((a, b) => Math.abs(toMinutes(a) - targetMinutes) - Math.abs(toMinutes(b) - targetMinutes))
      .slice(0, 2)
      .map((slotTime) => this.toOffer(date, slotTime, occasion, false));

    return { status: "nearby", offers: nearest };
  }

  findNearest(query: SlotQuery): SlotOffer[] {
    return this.getSlots(query).offers;
  }

  isBooked(date: string, occasion: OccasionType, time: string): boolean {
    return this.bookedSlots.has(slotKey(date, occasion, time));
  }

  markBooked(date: string, occasion: OccasionType, time: string): void {
    this.bookedSlots.add(slotKey(date, occasion, time));
  }

  /** Frees a slot back up — called on cancel, and on reschedule for the old date/time. */
  markAvailable(date: string, occasion: OccasionType, time: string): void {
    this.bookedSlots.delete(slotKey(date, occasion, time));
  }

  /** Releases every held slot. Exposed for test isolation against the shared singleton below;
   *  also a legitimate operational reset if the mock inventory data itself is ever reloaded. */
  clearBookings(): void {
    this.bookedSlots.clear();
  }

  private toOffer(date: string, time: string, occasion: OccasionType, isExactMatch: boolean): SlotOffer {
    return { date, time, occasion, isExactMatch };
  }
}

// Cached on globalThis so booked-slot state survives Next.js dev-server HMR reloads, matching the
// pattern used by sessionStore/reservationStore — this instance now holds real mutable state
// (bookedSlots), unlike before, when it was purely a stateless reader of static inventory data.
const globalForAgentCore = globalThis as unknown as { __agentCoreMockInventoryService?: MockInventoryService };

export const mockInventoryService = globalForAgentCore.__agentCoreMockInventoryService ?? new MockInventoryService();

if (process.env.NODE_ENV !== "production") {
  globalForAgentCore.__agentCoreMockInventoryService = mockInventoryService;
}
