import "server-only";
import { google } from "googleapis";

const SCOPES = ["https://www.googleapis.com/auth/calendar", "https://www.googleapis.com/auth/spreadsheets"];

export interface McpConfig {
  calendarId: string;
  sheetId: string;
  serviceAccountJson: string;
}

/** True once GOOGLE_CALENDAR_ID, GOOGLE_SHEET_ID, and GOOGLE_SERVICE_ACCOUNT_JSON are all set. */
export function getMcpConfig(): McpConfig | null {
  const calendarId = process.env.GOOGLE_CALENDAR_ID;
  const sheetId = process.env.GOOGLE_SHEET_ID;
  const serviceAccountJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;

  if (!calendarId || !sheetId || !serviceAccountJson) {
    return null;
  }
  return { calendarId, sheetId, serviceAccountJson };
}

let cachedClients: { calendar: ReturnType<typeof google.calendar>; sheets: ReturnType<typeof google.sheets> } | null =
  null;

export function getGoogleClients(config: McpConfig) {
  if (cachedClients) return cachedClients;

  const parsed = JSON.parse(config.serviceAccountJson) as { client_email: string; private_key: string };
  // Use googleapis' own re-exported auth class (google.auth.JWT), not the standalone
  // google-auth-library package directly — googleapis vendors its own copy internally, and a JWT
  // instance from the separate package fails structural typing against google.calendar()/sheets()'s
  // expected auth client types (private-field branding mismatch between the two copies).
  const auth = new google.auth.JWT({
    email: parsed.client_email,
    key: parsed.private_key,
    scopes: SCOPES,
  });

  cachedClients = {
    calendar: google.calendar({ version: "v3", auth }),
    sheets: google.sheets({ version: "v4", auth }),
  };
  return cachedClients;
}

let mockModeWarned = false;

/** Logs the "running against mocked MCP integrations" warning exactly once per process. */
export function warnMockModeOnce(): void {
  if (mockModeWarned) return;
  mockModeWarned = true;
  console.warn(
    "[mcp-integrations] GOOGLE_CALENDAR_ID / GOOGLE_SHEET_ID / GOOGLE_SERVICE_ACCOUNT_JSON not fully set — " +
      "running in MOCK mode. Calendar holds and Sheet rows are simulated in memory, not written to real " +
      "Google services. See docs/MCP_SETUP.md to configure real credentials."
  );
}
