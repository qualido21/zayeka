import "server-only";
import { getGoogleClients, getMcpConfig, warnMockModeOnce, type McpConfig } from "./googleClient";
import { getHoldDurationMinutes } from "./durations";
import { addMinutesToWallClock, toIstIso } from "./timezone";

export interface CalendarHoldFields {
  code: string;
  occasion: string; // raw enum value (e.g. "large_group"), used only for duration lookup
  occasionLabel: string; // human-readable (e.g. "Large Group 6+"), used in the event title/description
  date: string; // ISO date, YYYY-MM-DD
  time: string; // 24-hour, HH:mm
}

export type CreateCalendarHoldParams = CalendarHoldFields;

export interface UpdateCalendarHoldParams extends CalendarHoldFields {
  eventId: string;
}

export interface DeleteCalendarHoldParams {
  code: string;
  eventId: string;
}

export interface CalendarHoldResult {
  eventId: string;
  mode: "live" | "mock";
}

export interface CalendarOpResult {
  mode: "live" | "mock";
}

function buildEventRequestBody(params: CalendarHoldFields) {
  const durationMinutes = getHoldDurationMinutes(params.occasion);
  const end = addMinutesToWallClock(params.date, params.time, durationMinutes);
  return {
    summary: `Dining Hold — ${params.occasionLabel} — ${params.code}`,
    description: `Code: ${params.code} | Occasion: ${params.occasionLabel} | No PII`,
    start: { dateTime: toIstIso(params.date, params.time), timeZone: "Asia/Kolkata" },
    end: { dateTime: toIstIso(end.date, end.time), timeZone: "Asia/Kolkata" },
  };
}

/** True if a googleapis error looks like "the resource is already gone" (404/410) — treated as a
 *  successful no-op for delete, since the end state ("no hold exists") is what we actually want. */
function isAlreadyGoneError(error: unknown): boolean {
  const code = (error as { code?: number | string })?.code;
  return code === 404 || code === 410 || code === "404" || code === "410";
}

// Idempotency by {code} (PRD §10): a retried confirm for the same code must not create a second
// event. Cached on globalThis so it survives Next.js dev-server HMR reloads, matching the pattern
// used by agent-core's in-memory stores. (Update/delete are naturally safe to repeat and don't need
// this — setting/removing the same hold twice is harmless, unlike creating it twice.)
const globalForMcp = globalThis as unknown as { __mcpCalendarCache?: Map<string, CalendarHoldResult> };
const idempotencyCache = globalForMcp.__mcpCalendarCache ?? new Map<string, CalendarHoldResult>();
if (process.env.NODE_ENV !== "production") {
  globalForMcp.__mcpCalendarCache = idempotencyCache;
}

export async function createCalendarHold(params: CreateCalendarHoldParams): Promise<CalendarHoldResult> {
  const cached = idempotencyCache.get(params.code);
  if (cached) return cached;

  const config = getMcpConfig();
  const result = config ? await createRealCalendarHold(config, params) : createMockCalendarHold(params);
  idempotencyCache.set(params.code, result);
  return result;
}

function createMockCalendarHold(params: CreateCalendarHoldParams): CalendarHoldResult {
  warnMockModeOnce();
  return { eventId: `mock-cal-${params.code}`, mode: "mock" };
}

async function createRealCalendarHold(config: McpConfig, params: CreateCalendarHoldParams): Promise<CalendarHoldResult> {
  const { calendar } = getGoogleClients(config);

  const res = await calendar.events.insert({
    calendarId: config.calendarId,
    requestBody: buildEventRequestBody(params),
  });

  if (!res.data.id) {
    throw new Error("Google Calendar did not return an event id");
  }
  return { eventId: res.data.id, mode: "live" };
}

/** Moves an existing hold to a new date/time (reschedule_reservation). */
export async function updateCalendarHold(params: UpdateCalendarHoldParams): Promise<CalendarOpResult> {
  const config = getMcpConfig();
  if (!config) {
    warnMockModeOnce();
    return { mode: "mock" };
  }

  const { calendar } = getGoogleClients(config);
  await calendar.events.patch({
    calendarId: config.calendarId,
    eventId: params.eventId,
    requestBody: buildEventRequestBody(params),
  });
  return { mode: "live" };
}

/** Removes a hold (cancel_reservation). Idempotent: a hold that's already gone counts as success. */
export async function deleteCalendarHold(params: DeleteCalendarHoldParams): Promise<CalendarOpResult> {
  const config = getMcpConfig();
  if (!config) {
    warnMockModeOnce();
    return { mode: "mock" };
  }

  const { calendar } = getGoogleClients(config);
  try {
    await calendar.events.delete({ calendarId: config.calendarId, eventId: params.eventId });
  } catch (error) {
    if (!isAlreadyGoneError(error)) throw error;
  }
  return { mode: "live" };
}
