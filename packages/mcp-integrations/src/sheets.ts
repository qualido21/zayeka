import "server-only";
import { getGoogleClients, getMcpConfig, warnMockModeOnce, type McpConfig } from "./googleClient";
import { nowInIstIso } from "./timezone";

export interface AppendReservationLogParams {
  code: string;
  date: string; // ISO date, YYYY-MM-DD
  occasionLabel: string;
  time: string; // 24-hour, HH:mm
  status: string; // "confirmed" | "cancelled" | "rescheduled"
}

export interface AppendReservationLogResult {
  rowId: number;
  mode: "live" | "mock";
}

export interface UpdateReservationLogFieldsParams {
  rowId: number;
  status: string; // "cancelled" | "rescheduled"
  date?: string; // ISO date, YYYY-MM-DD — only set when a reschedule changes the day
  time?: string; // 24-hour, HH:mm — only set when a reschedule changes the time
}

export interface SheetOpResult {
  mode: "live" | "mock";
}

// Column layout per PRD §10: Date(A) Occasion(B) Slot(C) Code(D) Status(E) Timestamp(F).
const SHEET_NAME = "Sheet1";
const SHEET_RANGE = `${SHEET_NAME}!A1`;
const COLUMN = { date: "A", slot: "C", status: "E" } as const;

// Idempotency by {code}, same rationale as calendar.ts.
const globalForMcp = globalThis as unknown as {
  __mcpSheetCache?: Map<string, AppendReservationLogResult>;
  __mcpMockRowCounter?: number;
};
const idempotencyCache = globalForMcp.__mcpSheetCache ?? new Map<string, AppendReservationLogResult>();
if (process.env.NODE_ENV !== "production") {
  globalForMcp.__mcpSheetCache = idempotencyCache;
}

export async function appendReservationLog(params: AppendReservationLogParams): Promise<AppendReservationLogResult> {
  const cached = idempotencyCache.get(params.code);
  if (cached) return cached;

  const config = getMcpConfig();
  const result = config ? await appendRealReservationLog(config, params) : appendMockReservationLog();
  idempotencyCache.set(params.code, result);
  return result;
}

function appendMockReservationLog(): AppendReservationLogResult {
  warnMockModeOnce();
  const nextRow = (globalForMcp.__mcpMockRowCounter ?? 0) + 1;
  globalForMcp.__mcpMockRowCounter = nextRow;
  return { rowId: nextRow, mode: "mock" };
}

async function appendRealReservationLog(
  config: McpConfig,
  params: AppendReservationLogParams
): Promise<AppendReservationLogResult> {
  const { sheets } = getGoogleClients(config);

  const res = await sheets.spreadsheets.values.append({
    spreadsheetId: config.sheetId,
    range: SHEET_RANGE,
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [[params.date, params.occasionLabel, `${params.time} IST`, params.code, params.status, nowInIstIso()]],
    },
  });

  const updatedRange = res.data.updates?.updatedRange;
  const rowMatch = updatedRange?.match(/!A(\d+):/);
  if (!rowMatch) {
    throw new Error("Google Sheets did not return a parsable updated range");
  }
  return { rowId: Number(rowMatch[1]), mode: "live" };
}

/** Updates the Status column (cancel), and optionally the Date/Slot columns (reschedule), on an
 *  already-appended row. Safe to repeat — no idempotency cache needed (unlike append/create). */
export async function updateReservationLogFields(params: UpdateReservationLogFieldsParams): Promise<SheetOpResult> {
  const config = getMcpConfig();
  if (!config) {
    warnMockModeOnce();
    return { mode: "mock" };
  }

  const { sheets } = getGoogleClients(config);
  const cellUpdates: Array<{ range: string; value: string }> = [{ range: COLUMN.status, value: params.status }];
  if (params.date) cellUpdates.push({ range: COLUMN.date, value: params.date });
  if (params.time) cellUpdates.push({ range: COLUMN.slot, value: `${params.time} IST` });

  for (const update of cellUpdates) {
    await sheets.spreadsheets.values.update({
      spreadsheetId: config.sheetId,
      range: `${SHEET_NAME}!${update.range}${params.rowId}`,
      valueInputOption: "USER_ENTERED",
      requestBody: { values: [[update.value]] },
    });
  }
  return { mode: "live" };
}
