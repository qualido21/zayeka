# Zayeka — Voice Reservation

Premium Indian fine-dining web app (brand: **Zayeka**, formerly the "Saffron Table" design-doc placeholder) with an embedded **voice/text reservation agent**. Privacy-first:
no phone, email, or names are ever collected — guests receive a `TABLE-XXX` code on confirmation,
which is the only identifier for cancel/reschedule. All times are IST (`Asia/Kolkata`).

## Architecture

```
 Browser
 ├── Marketing site (Next.js App Router, static)
 └── Reservation widget (FAB → panel; voice tap-to-talk + text chat)
        │  POST /api/session, /message, /audio, /slots, /confirm
        ▼
 Next.js Route Handlers (apps/web/app/api/session/**)
        ▼
 @saffron-table/agent-core ── DialogManager (Gemini tool-loop: classify_intent, set_slots,
        │                     offer_slots, confirm_booking, cancel_reservation,
        │                     reschedule_reservation) + guardrails + turn cap
        │                     SessionStore / ReservationStore / MockInventoryService (in-memory)
        ├── @saffron-table/ai-clients ──── Gemini 2.5 Flash Lite (LLM + one-shot STT)
        │                                  Sarvam Bulbul v3 (WebSocket TTS)
        └── @saffron-table/mcp-integrations ── Google Calendar (hold create/patch/delete)
                                               Google Sheets (reservation log append/update)
                                               → explicit MOCK mode without credentials
```

Monorepo via **npm workspaces**: `apps/web` (site + widget + API routes), `packages/agent-core`
(sessions, dialog, inventory, codes, booking orchestration), `packages/ai-clients` (Gemini, Sarvam),
`packages/mcp-integrations` (Google Calendar/Sheets).

## Quick start

Prerequisites: Node.js 20+, npm 10+.

```bash
npm install
cp .env.example .env.local   # then fill in keys — see table below
npm run dev                  # http://localhost:3000
```

Without any keys the site, widget UI, and the key-free API routes (`/api/session`, `/slots`,
`/confirm`) all work; Calendar/Sheets run in an explicit mock mode (warned once in the server log).
The conversational agent (`/message`, `/audio`) requires `GEMINI_API_KEY`; spoken replies also
require `SARVAM_API_KEY`.

| Variable | Needed for |
|----------|------------|
| `GEMINI_API_KEY` | Text dialog + speech-to-text (`/message`, `/audio`) |
| `GEMINI_MODEL` | Optional model override (default `gemini-3.1-flash-lite`; the PRD's original `gemini-2.5-flash-lite` is no longer available to new API projects) |
| `SARVAM_API_KEY` | Spoken agent replies (degrades to text-only if absent/failing) |
| `RESTAURANT_NAME` | Agent copy (defaults to "Zayeka") |
| `RESTAURANT_TIMEZONE` | `Asia/Kolkata` |
| `GOOGLE_CALENDAR_ID`, `GOOGLE_SHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_JSON` | Real Calendar holds + Sheet log — setup guide: [docs/MCP_SETUP.md](docs/MCP_SETUP.md) |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Dev server ([http://localhost:3000](http://localhost:3000); `/widget-demo` for the static UI-state gallery; `/?voice=1` deep-links into voice) |
| `npm run build` / `npm run start` | Production build / serve |
| `npm run lint` | ESLint |
| `npm test -w @saffron-table/agent-core` (also `-w @saffron-table/ai-clients`, `-w @saffron-table/mcp-integrations`) | Vitest suites |

## Runbook

- **Booking flow**: widget → session created → conversation (text or voice) → slot offer (tappable
  cards) → confirm → Calendar hold (required — no code without it) → Sheet log (3× retry, code still
  issued on failure) → `TABLE-XXX` confirmation card. Cancel/reschedule by code updates/removes both.
- **Restaurant config**: hours/location/parking FAQ in `packages/agent-core/data/restaurant.json`;
  slot inventory in `packages/agent-core/data/mock-inventory.json` (Phase 1 mock, date-keyed).
- **Observability**: one JSON line per event on stdout, prefixed `saffron.` — dialog turns (intent,
  slots, tool loops), tool calls, guardrail refusals, turn caps, MCP success/failure, bookings.
- **Cost guardrails**: 25-turn session cap (checked before any model call); medical-advice guardrail
  short-circuits without a model call; tool loop capped at 4 iterations per turn.
- **Storage**: sessions (24h TTL per the PRD retention rule), reservations, and booked-slot state
  live in **Upstash Redis** (REST transport, serverless-safe) when `KV_REST_API_URL` +
  `KV_REST_API_TOKEN` are set — provisioned via the Vercel Marketplace. Without those vars the app
  falls back to in-memory storage (fine for one long-lived process; a warning is logged in
  production). See [docs/EDGE_CASES.md](docs/EDGE_CASES.md) for edge-case coverage and deferrals.

## Documentation

| Doc | Contents |
|-----|----------|
| [ImplementationPlan.md](ImplementationPlan.md) | Sprint tracker + handover notes (start here) |
| [PRD.md](PRD.md) | Product requirements |
| [DESIGN.md](DESIGN.md) | Design tokens & component specs (tokens only — no arbitrary hex) |
| [docs/MCP_SETUP.md](docs/MCP_SETUP.md) | Google Calendar/Sheets credential setup |
| [docs/EDGE_CASES.md](docs/EDGE_CASES.md) | PRD §12 edge-case status |
| [docs/FEATURE_MATRIX.md](docs/FEATURE_MATRIX.md) | P0 feature → code map |
