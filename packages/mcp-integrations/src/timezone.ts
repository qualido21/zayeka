// IST (Asia/Kolkata) has a fixed +05:30 offset with no DST, so these helpers do plain wall-clock
// calendar arithmetic using Date.UTC/UTC getters only — never the local Date constructor/getters,
// which would silently depend on whatever timezone the Node process happens to run in.

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

/** "2026-05-30", "20:00" -> "2026-05-30T20:00:00+05:30" (no Date math — IST offset is fixed). */
export function toIstIso(date: string, time: string): string {
  return `${date}T${time}:00+05:30`;
}

/** Adds minutes to a date/time pair using pure UTC-based wall-clock arithmetic, handling
 *  hour/day/month rollover correctly regardless of the server's local timezone. */
export function addMinutesToWallClock(date: string, time: string, minutesToAdd: number): { date: string; time: string } {
  const [year, month, day] = date.split("-").map(Number);
  const [hours, minutes] = time.split(":").map(Number);
  const base = Date.UTC(year, month - 1, day, hours, minutes, 0);
  const shifted = new Date(base + minutesToAdd * 60_000);
  return {
    date: `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}`,
    time: `${pad(shifted.getUTCHours())}:${pad(shifted.getUTCMinutes())}`,
  };
}

/** The current instant expressed as an IST wall-clock ISO timestamp, e.g. "2026-05-26T14:32:00+05:30". */
export function nowInIstIso(): string {
  const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
  const shifted = new Date(Date.now() + IST_OFFSET_MS);
  const isoDate = `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}`;
  const isoTime = `${pad(shifted.getUTCHours())}:${pad(shifted.getUTCMinutes())}:${pad(shifted.getUTCSeconds())}`;
  return `${isoDate}T${isoTime}+05:30`;
}
