import rawMockInventory from "../data/mock-inventory.json" with { type: "json" };
import { storage } from "./storage";
import type { InventoryByDate, OccasionType, SlotOffer, SlotQueryResult } from "./types";

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function slotKey(date: string, occasion: OccasionType, time: string): string {
  return `bookedslot:${date}|${occasion}|${time}`;
}

// Marker key so clearBookings() can enumerate without a KEYS scan: we track booked slot keys in a
// single JSON index entry. Contention on it is acceptable at pilot scale (booking volume is low).
const BOOKED_INDEX_KEY = "bookedslot:index";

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
 * Booked-slot tracking (PRD §12 E14) lives in KV storage so it is shared across serverless
 * instances — the static inventory JSON is never mutated; the KV entries are the only source of
 * "this slot is taken".
 */
export class MockInventoryService {
  constructor(private inventory: InventoryByDate = rawMockInventory as InventoryByDate) {}

  async getSlots(query: SlotQuery): Promise<SlotQueryResult> {
    const { date, occasion, time } = query;
    const candidates = this.inventory[date]?.[occasion] ?? [];
    const bookedFlags = await Promise.all(
      candidates.map((slotTime) => storage.exists(slotKey(date, occasion, slotTime)))
    );
    const available = candidates.filter((_, i) => !bookedFlags[i]);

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

  async findNearest(query: SlotQuery): Promise<SlotOffer[]> {
    return (await this.getSlots(query)).offers;
  }

  async isBooked(date: string, occasion: OccasionType, time: string): Promise<boolean> {
    return storage.exists(slotKey(date, occasion, time));
  }

  async markBooked(date: string, occasion: OccasionType, time: string): Promise<void> {
    const k = slotKey(date, occasion, time);
    await storage.set(k, "1");
    const index = await this.readIndex();
    if (!index.includes(k)) {
      await storage.set(BOOKED_INDEX_KEY, JSON.stringify([...index, k]));
    }
  }

  /** Frees a slot back up — called on cancel, and on reschedule for the old date/time. */
  async markAvailable(date: string, occasion: OccasionType, time: string): Promise<void> {
    const k = slotKey(date, occasion, time);
    await storage.del(k);
    const index = await this.readIndex();
    await storage.set(BOOKED_INDEX_KEY, JSON.stringify(index.filter((entry) => entry !== k)));
  }

  /** Releases every held slot. Exposed for test isolation; also a legitimate operational reset
   *  if the mock inventory data itself is ever reloaded. */
  async clearBookings(): Promise<void> {
    const index = await this.readIndex();
    await Promise.all(index.map((k) => storage.del(k)));
    await storage.del(BOOKED_INDEX_KEY);
  }

  private async readIndex(): Promise<string[]> {
    const raw = await storage.get(BOOKED_INDEX_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  }

  private toOffer(date: string, time: string, occasion: OccasionType, isExactMatch: boolean): SlotOffer {
    return { date, time, occasion, isExactMatch };
  }
}

export const mockInventoryService = new MockInventoryService();
