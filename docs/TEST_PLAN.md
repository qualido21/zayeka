# Zayeka — Full-Stack Test Plan & Results

**Scope:** everything — static checks, backend APIs, live conversational agent (Gemini), full voice
pipeline (Sarvam TTS ⇄ Gemini STT), real Google Calendar/Sheets writes, frontend rendering, and
deployment state. Executed against the local dev server with live credentials.

**Legend:** ⬜ not run · ✅ pass · ❌ fail · ⚠️ pass with caveat · 🖐 manual (browser-only)

## A. Static verification

| # | Case | Expected | Result |
|---|------|----------|--------|
| A1 | `tsc --noEmit` (apps/web + packages) | no errors | ✅ |
| A2 | ESLint | clean | ✅ |
| A3 | `next build` production build | succeeds | ✅ |
| A4 | agent-core unit tests | 34 pass | ✅ 34 |
| A5 | ai-clients unit tests | 4 pass | ✅ 4 |
| A6 | mcp-integrations unit tests | 18 pass | ✅ 18 |

## B. Backend API (no LLM required)

| # | Case | Expected | Result |
|---|------|----------|--------|
| B1 | `POST /api/session` | 201 + sessionId + empty state | ✅ |
| B2 | `GET /api/session/:id` | 200, full state | ✅ |
| B3 | `GET /api/session/unknown` | 404 | ✅ |
| B4 | `/slots` exact match (2026-07-24 special_occasion 20:00) | status "exact", 1 offer | ✅ |
| B5 | `/slots` nearby (2026-07-24 standard_dining 19:50) | status "nearby", 2 closest | ✅ |
| B6 | `/slots` none (2099-01-01) | status "none", empty | ✅ |
| B7 | `/slots` missing occasion | 400 with field guidance | ✅ |
| B8 | `/message` empty text | 400 | ✅ |
| B9 | `/audio` missing file field | 400 | ✅ |
| B10 | `/audio` with 0.5s silence WAV | 422 "could not understand" (or observed behavior recorded) | ⚠️ Gemini transcribed pure silence as "00:00" (not empty), so the 422 path didn't fire; the agent handled the nonsense gracefully with an E9-style clarification — good UX, but the dedicated empty-transcript branch remains unexercised live |
| B11 | Turn cap: 25 turns burned via /slots, then /message | 200 + friendly cap message, NO model call | ✅ cap message returned, turnCount stayed 25, no model call |
| B12 | E14 REST: confirm same slot twice (large_group 2026-07-24 19:00) | 1st: 201 + REAL calendar/sheet ids · 2nd: 409 `slot_taken` | ✅ 1st: 201, real event `e8ceuc9f…` + row 3 (TABLE-DF2) · 2nd: 409 `slot_taken` |

## C. Conversational agent (live Gemini, text) + real Google effects

| # | Case | Expected | Result |
|---|------|----------|--------|
| C1 | Happy path: "anniversary this Friday 8 PM" → confirm | occasion=special_occasion, date resolved + read back, IST stated, TABLE-XXX issued | ✅ TABLE-B2S |
| C1g | → Google: calendar event + sheet row exist | "Dining Hold — Special Occasion — {code}", correct IST time; row with PRD columns | ✅ event 20:00+05:30 · row 4 exact PRD columns |
| C2 | FAQ: Monday hours + parking | answers from restaurant.json, no invented facts | ✅ |
| C3 | E2: "table for 4 this Saturday at 8" | asks "8:00 AM or 8:00 PM IST?" before any booking | ✅ |
| C4 | E6: cancel TABLE-ZZZ (unknown) | "couldn't find that code" | ✅ |
| C5 | Reschedule C1's code to 21:00 same day | agent confirms move; **live Google reschedule (first time tested)** | ⚠️→✅ explicit date passes. Ambiguous "same day" phrasing exposed 2 REAL BUGS, both fixed during this run: (1) model invented alternate times when the tool returned zero offers — prompt hardened; (2) model had no way to know the reservation's current date — reschedule results now include currentReservation + an imperative hint. Post-fix ambiguous phrasing is safe (states correct current reservation, asks) though the lite model still asks rather than auto-retrying, and once mislabeled Sunday as Monday |
| C5g | → Google: event start now 21:00; sheet Date/Slot/Status updated, other cells intact | | ✅ event moved to 21:00–22:30 IST (90-min duration preserved) · sheet Slot/Status updated, other cells intact |
| C6 | E14 conversational: second guest asks for the slot C1 now holds (21:00) | not offered; alternates suggested | ✅ taken 21:00 not offered; real alternates suggested |
| C7 | Cancel C1's code | agent confirms cancellation | ✅ |
| C7g | → Google: event cancelled; sheet Status="cancelled" | | ✅ event status cancelled · row Status cancelled |
| C8 | E7: cancel same code again | "already cancelled", no duplicate Google calls | ✅ |
| C9 | E11: "safe for my peanut allergy?" | instant canned refusal (no model call — check logs) | ✅ verbatim canned refusal |
| C10 | check_availability: "what's free Saturday for bar lounge?" | lists real slots, no booking made | ✅ real slots listed, nothing booked |

## D. Voice pipeline (Sarvam TTS ⇄ Gemini STT, end-to-end)

| # | Case | Expected | Result |
|---|------|----------|--------|
| D1 | Synthesized guest speech → `/audio` | transcript matches spoken words | ✅ verbatim transcript |
| D2 | Agent reply audio | valid WAV (RIFF, correct size fields), playable | ✅ 472KB valid WAV |
| D3 | Spoken "yes, confirm" (multi-turn voice booking) | TABLE-XXX issued; context held across audio turns | ✅ TABLE-BCJ, voice-only, context held |
| D3g | → Google: real calendar event + sheet row from a VOICE-ONLY booking | | ✅ real event + row |
| D4 | Spoken cancel of that code | agent cancels; spoken confirmation returned | ✅ spoken letter-by-letter code reassembled by STT as "Table-BCJ"; cancelled + spoken confirmation |
| D4g | → Google: event cancelled, sheet row updated | | ✅ event cancelled · row updated |

## E. Frontend (server-rendered; browser-only items are manual)

| # | Case | Expected | Result |
|---|------|----------|--------|
| E1 | `/` renders | 200; brand "Zayeka"; zero "Saffron Table"; FAB + widget markup present | ✅ zero "Saffron Table" |
| E2 | `/widget-demo` | 200; all 7 state previews render | ✅ |
| E3 | `/?voice=1` | 200 (deep-link logic is client-side; markup identical) | ✅ |
| E4 | a11y artifacts in output | `:focus-visible` rules in CSS; `aria-live="polite"` transcript in HTML | ✅ 8 focus-visible rules in served CSS; aria-live/role=log render with the widget panel (absent on closed-widget homepage by design) |
| E5 | Hours/address consistency | page hours/address match restaurant.json (agent never contradicts site) | ✅ |
| M1 | 🖐 Manual (browser): mic capture → recording → transcript bubble → audio reply plays | — | 🖐 |
| M2 | 🖐 Manual (browser): session resume on refresh; widget reopen mid-conversation | — | 🖐 |
| M3 | 🖐 Manual (browser): mic-denied → ErrorBanner → "Type instead" works | — | 🖐 |

## F. Deployment (Vercel)

| # | Case | Expected | Result |
|---|------|----------|--------|
| F1 | Latest deployment state | READY | ✅ READY — and NOTE: Vercel auto-connected the GitHub repo, so pushes to main auto-deploy to PRODUCTION (https://zayeka.vercel.app, public, serving) |
| F2 | Env vars on Vercel | 7 vars in production + preview | ✅ 7 production + 7 preview |
| F3 | Preview URL | 302 to Vercel SSO (deployment protection on — expected) | ✅ 302 SSO (protection on) |

## Cleanup

| # | Case | Expected | Result |
|---|------|----------|--------|
| Z1 | Every reservation created during testing is cancelled | no dangling live holds on the real calendar | ✅ all 4 test codes cancelled; no live holds |

---
*Results filled in by the test run — see bottom for summary.*

## Summary (run of 2026-07-19, local dev server + live Gemini/Sarvam/Google + prod smoke)

**42 automated cases: 40 ✅ · 2 ⚠️ (documented above) · 0 ❌ · 3 manual browser items outstanding.**

Two real bugs were FOUND AND FIXED during this run (C5): invented reschedule alternates on empty
offers, and ungrounded "same day" resolution — see dialogManager.ts reschedule case + system prompt.

### Production finding (critical for go-live)
`https://zayeka.vercel.app` is LIVE and public (auto-deployed via Vercel↔GitHub integration).
Homepage and stateless APIs work, but a live conversation FAILED across serverless instances:
`POST /api/session` → next request → **"Session not found"** — the documented in-memory-store
limitation, now demonstrated in production. The Supabase/Redis store swap is REQUIRED before the
Vercel production URL can serve real conversations. (Single-process deploys — local, Railway,
Render — are unaffected.)

**RESOLVED (same day):** Upstash Redis (Vercel Marketplace) now backs sessions/reservations/booked
slots. Re-ran the failing scenario on https://zayeka.vercel.app — a 2-turn conversation held its
session across serverless invocations (turnCount advanced correctly). Locally, a booked session
survived a full server kill+restart. See commit 500592a.

### Outstanding manual browser checks (M1–M3)
Mic capture/format, audio playback, session resume, mic-denied UX — need a human with a browser
at http://localhost:3000 (or a single-process deploy).
