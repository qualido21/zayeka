// PRD §10: "slot time ± default duration (e.g., 90 min standard, 120 min large group)"
// Deliberately typed as `string`, not agent-core's OccasionType: mcp-integrations must stay a leaf
// package (agent-core depends on it for the confirm-booking orchestration, so the reverse
// dependency would be circular). Unrecognized occasion values fall back to the 90-minute default.
const DURATION_MINUTES_BY_OCCASION: Record<string, number> = {
  standard_dining: 90,
  large_group: 120,
  outdoor_patio: 90,
  special_occasion: 90,
  bar_lounge: 90,
};

export function getHoldDurationMinutes(occasion: string): number {
  return DURATION_MINUTES_BY_OCCASION[occasion] ?? 90;
}
