import { describe, expect, it } from "vitest";
import { MockInventoryService } from "../src/mockInventoryService";
import type { InventoryByDate } from "../src/types";

const TEST_INVENTORY: InventoryByDate = {
  "2026-05-30": {
    standard_dining: ["18:00", "18:30", "19:00", "20:00", "20:30", "21:00"],
    large_group: ["19:00", "20:00"],
    special_occasion: ["19:00", "20:00", "21:00"],
  },
  "2026-05-31": {
    standard_dining: ["18:00", "21:00"],
    special_occasion: ["19:30"],
  },
};

describe("MockInventoryService", () => {
  const service = new MockInventoryService(TEST_INVENTORY);

  it("returns an exact match when the requested time is available", async () => {
    const result = await service.getSlots({ date: "2026-05-30", occasion: "special_occasion", time: "20:00" });

    expect(result.status).toBe("exact");
    expect(result.offers).toEqual([{ date: "2026-05-30", time: "20:00", occasion: "special_occasion", isExactMatch: true }]);
  });

  it("offers up to 2 nearest alternates by time distance when there is no exact match", async () => {
    // standard_dining on 2026-05-30: 18:00, 18:30, 19:00, 20:00, 20:30, 21:00
    // requested 19:50 -> distances: 18:00=110, 18:30=80, 19:00=50, 20:00=10, 20:30=40, 21:00=70
    const result = await service.getSlots({ date: "2026-05-30", occasion: "standard_dining", time: "19:50" });

    expect(result.status).toBe("nearby");
    expect(result.offers.map((offer) => offer.time)).toEqual(["20:00", "20:30"]);
    expect(result.offers.every((offer) => offer.isExactMatch === false)).toBe(true);
  });

  it("returns none when the date has no slots for the occasion", async () => {
    const result = await service.getSlots({ date: "2026-05-31", occasion: "large_group", time: "19:00" });

    expect(result).toEqual({ status: "none", offers: [] });
  });

  it("returns none when the date is not in inventory at all", async () => {
    const result = await service.getSlots({ date: "2099-01-01", occasion: "standard_dining", time: "19:00" });

    expect(result).toEqual({ status: "none", offers: [] });
  });

  it("returns all available slots as exact matches when no time is requested (check_availability)", async () => {
    const result = await service.getSlots({ date: "2026-05-30", occasion: "large_group" });

    expect(result.status).toBe("exact");
    expect(result.offers.map((offer) => offer.time)).toEqual(["19:00", "20:00"]);
  });

  it("findNearest returns the same offers as getSlots", async () => {
    const query = { date: "2026-05-30", occasion: "special_occasion" as const, time: "20:00" };
    expect(await service.findNearest(query)).toEqual((await service.getSlots(query)).offers);
  });
});
