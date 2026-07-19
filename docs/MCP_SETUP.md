# MCP Setup — Google Calendar & Sheets

Saffron Table's reservation agent creates a **Google Calendar hold** and appends a row to a
**Google Sheets "Daily Reservation Log"** every time a booking is confirmed. This document covers
setup for a restaurant manager or developer configuring real Google integrations.

## Current status in this environment

No Google credentials are configured here, so the app runs in **MOCK mode**: confirming a booking
still works end-to-end (a code is issued, the conversation completes normally), but no real Calendar
event or Sheet row is created. Instead:

- `createCalendarHold` returns a fake event id shaped like `mock-cal-TABLE-XXX`.
- `appendReservationLog` returns an incrementing in-memory row number.
- The first call to either logs a one-time console warning: `[mcp-integrations] ... running in MOCK mode`.

This is intentional (not a bug) — see PRD §10 / `ImplementationPlan.md` Sprint 8 for the requirement
that missing credentials must degrade to an explicit, documented mock rather than fail silently or
crash. **The real Google API code paths (`googleapis` Calendar `events.insert`, Sheets
`values.append`) have not been exercised against a real Google account in this environment.** Whoever
configures real credentials should do one real confirm-booking pass and check both the Calendar and
the Sheet before trusting this in production.

## Configuring real credentials

### 1. Create a Google Cloud service account

1. In the [Google Cloud Console](https://console.cloud.google.com/), create or select a project.
2. Enable the **Google Calendar API** and **Google Sheets API** for that project.
3. Go to **IAM & Admin → Service Accounts → Create Service Account**. Any name is fine (e.g.
   `saffron-table-mcp`). No project-level roles are needed — access is granted per-resource in
   steps 3–4 below.
4. Open the new service account → **Keys → Add Key → Create new key → JSON**. Download the file.

### 2. Share the Calendar and Sheet with the service account

The service account has no access to anything by default — it must be explicitly invited, the same
way you'd share a Calendar or Sheet with a colleague:

- **Calendar**: open Google Calendar → the target calendar's settings → **Share with specific
  people** → add the service account's email (the `client_email` field in the downloaded JSON,
  looks like `saffron-table-mcp@your-project.iam.gserviceaccount.com`) → grant **"Make changes to
  events"**.
- **Sheet**: open the target Google Sheet → **Share** → add the same service account email →
  grant **Editor**.

### 3. Set environment variables

In `.env` (not committed — see `.env.example` for the placeholder names):

```
GOOGLE_CALENDAR_ID=<owner-gmail-address-or-calendar-id>
GOOGLE_SHEET_ID=<the-spreadsheet-id-from-its-url>
GOOGLE_SERVICE_ACCOUNT_JSON='{"client_email":"...","private_key":"...", ...}'
```

> Do **not** use `primary` for `GOOGLE_CALENDAR_ID` with a service account — that resolves to the
> service account's *own* calendar, which no human can see. Use the owning account's Gmail address
> (the primary calendar's ID) or a secondary calendar's ID from its settings page.

`GOOGLE_SERVICE_ACCOUNT_JSON` is the **entire contents** of the downloaded JSON key file, as a
single-line string (keep the `\n` sequences inside `private_key` literally — most `.env` loaders
handle this fine inside single quotes).

The Sheet must have a first tab (any name) with these columns, in this order, starting at row 1:

| Date | Occasion | Slot | Code | Status | Timestamp |
|------|----------|------|------|--------|-----------|

New rows are appended starting at `Sheet1!A1` (adjust `SHEET_RANGE` in
`packages/mcp-integrations/src/sheets.ts` if your first tab isn't literally named `Sheet1`).

### 4. Restart the app

`getMcpConfig()` reads these three env vars on every call — as soon as all three are set and the
process restarts, `createCalendarHold`/`appendReservationLog` switch from mock to live automatically.
No code changes are needed.

## Behavior reference (PRD §10)

| Scenario | Behavior |
|----------|----------|
| Calendar hold succeeds, Sheet append succeeds | Code issued; reservation has both `calendarEventId` and `sheetRowId`. |
| Calendar hold succeeds, Sheet append fails (all 3 retries) | Code **is still issued** (the Calendar hold already exists) — `sheetRowId` stays unset, and a `console.error` "alert" is logged. |
| Calendar hold fails | **No code is issued.** The agent apologizes and offers to retry or suggests the guest contact staff directly. |
| Same reservation code retried | Idempotent — `createCalendarHold`/`appendReservationLog` return the previously-created result instead of creating a duplicate event/row. |

Event title format: `Dining Hold — {Occasion Label} — {Code}`. Duration: 90 minutes by default, 120
minutes for `large_group`. All times are `Asia/Kolkata` (IST) with no DST, computed independently of
the server process's own local timezone.

## Out of scope this sprint

Cancelling or rescheduling a reservation does not yet update or remove the Calendar event / Sheet
row — that's Sprint 9 (`Lifecycle Intents & Guardrails`).
