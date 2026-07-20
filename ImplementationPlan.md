# Implementation Plan — Saffron Table Voice Reservation

**Version:** 1.0  
**Date:** May 26, 2026  
**Audience:** Claude Code (sequential sessions)  
**Companion docs:** `PRD.md`, `DESIGN.md`, `DESIGN_PROMPTS.md`, `designs/` (UI exports)

---

## How to Use This Document

This plan is executed across **10 sequential Claude Code sessions** (Sprint 1 → Sprint 10). Each session must:

1. **Read** the [Progress Tracker](#progress-tracker) and [Handover Notes](#handover-notes-from-last-sprint) before starting.
2. **Execute only** the current sprint scope — do not jump ahead.
3. **Update this file at session end** using the [Sprint Completion Checklist](#sprint-completion-checklist-mandatory) so the next session has an accurate handover.

**Do not** load `PRD.md` in full unless the sprint explicitly requires it — use sprint scope and handover notes first to preserve context.

---

## Progress Tracker

| Sprint | Name | Status | Completed (UTC) | Session notes |
|--------|------|--------|-------------------|---------------|
| 1 | Repo scaffold & design tokens | `COMPLETE` | 2026-06-03T19:38:36Z | npm workspaces monorepo; Next.js 15 + Tailwind v4 at `apps/web`; DESIGN.md §8 tokens in `globals.css`; Google Fonts via `next/font`; placeholder homepage verified at localhost:3000; `npm run build` passes |
| 2 | Marketing site shell | `COMPLETE` | 2026-06-03T19:43:51Z | Static homepage with 6 marketing components + ReserveSection placeholder; responsive mobile/desktop; design tokens only; no designs/ image assets — SVG hero placeholder used |
| 3 | Reservation widget UI (static states) | `COMPLETE` | 2026-06-03T20:09:28Z | 12 widget components under reservation-widget/; WidgetContext + FAB/panel; desktop 400×560 + mobile bottom sheet; CTAs open widget; dev state switcher + /widget-demo grid |
| 4 | Agent API core & mock inventory | `COMPLETE` | 2026-07-18T00:00:00Z | `packages/agent-core` (npm workspace `@saffron-table/agent-core`): types, MockInventoryService (exact/nearby/none slot-offer logic), CodeGenerator (`TABLE-{A-Z}[A-Z0-9]{2}`, ambiguous chars excluded), in-memory SessionStore + ReservationStore (globalThis-cached to survive dev HMR); 4 Next.js Route Handlers under `apps/web/app/api/session`; `next.config.ts` transpilePackages wired; 10 vitest unit tests passing (inventory exact/nearby/none/no-time cases, code format/uniqueness/retry/exhaustion); `npm run build` and manual curl E2E pass |
| 5 | LLM dialog & `book_new` (text) | `COMPLETE` | 2026-07-18T01:00:00Z | `packages/ai-clients` (new workspace `@saffron-table/ai-clients`): thin server-only wrapper around `@google/genai`, model `gemini-2.5-flash-lite`; `packages/agent-core/src/dialogManager.ts`: system prompt (IST, no-PII, 5 occasions, today's date), 4 tool declarations (classify_intent, set_slots, offer_slots, confirm_booking), tool-call loop (max 4) wired to Sprint 4's MockInventoryService/ReservationStore/SessionStore; medical-advice regex guard short-circuits before any Gemini call; `SessionState` extended with `history: Content[]` for multi-turn context; `POST /api/session/:id/message` route; 14 vitest tests total (4 new DialogManager tests with a stubbed model, covering guardrail short-circuit, full book_new happy path incl. real TABLE-XXX code generation, check_availability without confirm, and tool-loop cap); `npm run build`/`lint`/`tsc --noEmit` all clean; live curl verified 404/400/guardrail paths and the no-API-key failure mode (clean 500, no crash) — full live LLM E2E needs a real `GEMINI_API_KEY`, which isn't available in this environment |
| 6 | Voice pipeline (STT + TTS) | `COMPLETE` | 2026-07-18T02:00:00Z | `packages/ai-clients/src/gemini.ts` gained `transcribeAudio()` (one-shot multimodal STT); new `packages/ai-clients/src/sarvam.ts` — real WebSocket client for Sarvam Bulbul v3 (`wss://api.sarvam.ai/text-to-speech/ws`), protocol verified against live-fetched Sarvam docs, with a `mergeWavChunks()` utility (3 unit tests) to combine multi-chunk synthesis into one playable WAV; `POST /api/session/:id/audio` wires audio blob → Gemini STT → Sprint 5 DialogManager → Sarvam TTS (degrades to text-only if TTS fails); new `apps/web/lib/hooks/useMicrophone.ts` (tap-to-talk MediaRecorder capture, permission-error classification) and `useAudioPlayback.ts` (Web Audio API decode+play); minimal real wiring into `ReservationPanel`/`VoiceListening`/`MicPermissionModal` (mic button now does a real record → upload → transcript → audio-playback round trip, isolated from the Sprint 3 static demo grid so `/widget-demo` is unaffected); 17 vitest tests total (14 prior + 3 new); build/lint/typecheck clean; curl-verified 404/400 paths and the no-API-key graceful-500 failure mode for the audio route |
| 7 | Widget ↔ API integration & confirmation UX | `COMPLETE` | 2026-07-18T03:00:00Z | New `apps/web/lib/hooks/useReservationSession.ts` centralizes all real session/conversation state (sessionId, messages, tappable slot offers, confirmation data, loading/error, mic+playback) and is instantiated once in `WidgetContext` (not per-panel) so it survives widget close/reopen; `openWidget()` now creates a session eagerly and re-derives uiState from any resumed confirmation/offer state instead of blindly resetting to "welcome"; text mode is fully wired (Enter-to-send, loading disable, real bubbles); tapping a real `SlotOfferCards` entry sends a synthesized confirmation message through the same DialogManager text pipeline; `ConfirmationCard` renders real code/occasion/date-time; `packages/agent-core` gained `SessionState.lastOffer` (persisted by `offer_slots`, cleared by `confirm_booking`) so the widget can render real tappable slots instead of free text; sessionStorage-based 30-min session resume verifies the session still exists server-side before restoring; `/widget-demo`'s static grid is isolated from all of this via an explicit `mode="demo"` prop (never reads live context state); 14 agent-core tests (3 new lastOffer assertions) + 3 ai-clients tests, all passing; build/lint/typecheck clean; curl-verified session creation/GET/404 and confirmed no SSR crash from the WidgetContext refactor on both `/` and `/widget-demo` |
| 8 | Google Calendar & Sheets (MCP) | `COMPLETE` | 2026-07-18T04:00:00Z | New `packages/mcp-integrations` (`@saffron-table/mcp-integrations`): `createCalendarHold`/`appendReservationLog` via `googleapis`, both idempotent by `{code}` and gated to an explicit, warned MOCK mode when `GOOGLE_CALENDAR_ID`/`GOOGLE_SHEET_ID`/`GOOGLE_SERVICE_ACCOUNT_JSON` aren't all set; new `packages/agent-core/src/confirmBooking.ts` orchestrates Calendar-required-for-code-issuance + Sheet-retry-3x per PRD §10, dependency-injectable for testing; `reservationStore.create()` replaced with `createConfirmed()`/`setSheetRowId()` (code is no longer issued without a calendar hold); both the DialogManager `confirm_booking` tool and the raw Sprint 4 `/confirm` REST route now go through this single orchestration — no bypass path exists; `docs/MCP_SETUP.md` written; caught and fixed a real type bug where `google-auth-library`'s `JWT` class doesn't structurally match `googleapis`' internally-vendored auth types (fixed by using `google.auth.JWT`); 35 tests total (18 agent-core incl. 4 new confirmBooking tests, 3 ai-clients, 14 new mcp-integrations); build/lint/typecheck clean; curl-verified a full real E2E confirm (mock Calendar event id + Sheet row id both present in the response) since the raw `/confirm` route needs no Gemini key |
| 9 | Lifecycle intents & guardrails | `COMPLETE` | 2026-07-18T05:00:00Z | New `packages/agent-core/src/cancelReservation.ts` and `rescheduleReservation.ts` orchestrations (same injectable-deps pattern as confirmBooking), wired as `cancel_reservation`/`reschedule_reservation` DialogManager tools; `mcp-integrations` gained `updateCalendarHold`/`deleteCalendarHold` (calendar.events.patch/delete, verified against installed googleapis .d.ts) and `updateReservationLogFields` (targeted per-column Sheets values.update, not a full-row overwrite); reschedule_reservation is a single tool that either moves the reservation or returns alternates for the model to relay (E4/E14), matching offer_slots/confirm_booking's shape without a second tool; E6 (unknown code)/E7 (already-cancelled) handled explicitly with distinct `reason` values in both orchestrations and covered by dedicated tests; E10 (intent switch mid-flow) clears stale `lastOffer` when classify_intent's intent actually changes; general_inquiry answers hours/location/parking directly from a new `packages/agent-core/data/restaurant.json` config folded into the system prompt (no tool round-trip needed for a small bounded FAQ); medical/nutritional refusal (E11) was already complete from Sprint 5, reviewed and left unchanged; 51 tests total (30 agent-core incl. 12 new cancel/reschedule/FAQ tests, 3 ai-clients, 18 mcp-integrations incl. 4 new update/delete tests); build/lint/typecheck clean; curl-regression-verified confirm still works end-to-end post-refactor (cancel/reschedule themselves are only reachable via the Gemini-gated /message route, so live E2E needs a real key — see handover) |
| 10 | Edge cases, polish & launch readiness | `COMPLETE` | 2026-07-18T15:00:00Z | E14 implemented for real (booked-slot tracking in MockInventoryService: confirm re-checks availability and returns `slot_taken`/409, cancel/reschedule release slots, Calendar failure doesn't consume the slot); E1-E3, E5, E8, E9, E15 handled via expanded system-prompt guidance (documented per-case in new `docs/EDGE_CASES.md` with honest Prompt-vs-Implemented labels); 25-turn session cap checked BEFORE any Gemini call with friendly message (live-verified via curl by burning 25 turns through /slots — no key needed); structured JSON-line logging (`saffron.*` events: dialog.turn/tool_call/guardrail_refusal/turn_capped, mcp.calendar_hold/sheet_append, booking.confirmed/cancelled/rescheduled/slot_taken) live-verified in dev log; `?voice=1` deep link opens widget + mic modal (getUserMedia needs the gesture); a11y: global `:focus-visible` rings per DESIGN.md §2 (Saffron Gold light / Amber Pulse on Espresso) + `role="log"` `aria-live="polite"` transcript (keyboard send existed since Sprint 7); production README with architecture/runbook; new `docs/FEATURE_MATRIX.md` (P0 IDs → code); 55 tests total (34+3+18), build/lint/typecheck clean; E14 double-confirm → 409 and slot-removal-from-offers live-verified via curl |

**Status values:** `NOT_STARTED` | `IN_PROGRESS` | `BLOCKED` | `COMPLETE`

---

## Handover Notes from Last Sprint

*(Updated at the end of every session. If empty, this is the first session.)*

```
Last completed sprint: 10 — Edge cases, polish & launch readiness (FINAL SPRINT)

PROJECT READY FOR PILOT — all 10 sprints COMPLETE. Runbook summary below; the single remaining
gate before real guests is live-key verification (see "Pre-pilot checklist").

Branch: (no git repo initialized at root)

Key paths created/changed this sprint:
  - packages/agent-core/src/mockInventoryService.ts — E14: bookedSlots Set (globalThis-cached);
    getSlots() excludes booked slots; markBooked/markAvailable/isBooked/clearBookings added
  - packages/agent-core/src/confirmBooking.ts — re-checks availability at confirm time; failure
    results now carry reason: "slot_taken" | "calendar_failed"; marks the slot booked only AFTER the
    Calendar hold succeeds (a Calendar failure doesn't consume the slot — unit-tested)
  - packages/agent-core/src/cancelReservation.ts / rescheduleReservation.ts — release the old slot
    (and book the new one on reschedule)
  - packages/agent-core/src/dialogManager.ts — MAX_TURNS_PER_SESSION=25 + TURN_CAP_MESSAGE checked
    BEFORE any Gemini call (the cap reply itself doesn't consume a turn); system prompt expanded for
    E1 (resolved-date readback), E2 (AM/PM disambiguation), E3 (large-group clarification), E5
    (don't re-offer rejected alternates), E8 (don't repeat/record volunteered PII), E9 ("I didn't
    catch that"), E15 (closed-day guidance next to the FAQ hours); confirm_booking tool description
    distinguishes slot_taken (re-offer immediately) from calendar_failed (apologize/retry)
  - packages/agent-core/src/logger.ts (new) — logEvent(): one JSON line per event, "saffron." prefix;
    wired into dialog turns (intent/slots/toolLoops), tool calls, guardrail refusals, turn caps,
    mcp.calendar_hold / mcp.sheet_append (ok + mode + attempt), booking.confirmed/cancelled/
    rescheduled/slot_taken
  - apps/web/app/api/session/[id]/confirm/route.ts — 409 + reason:"slot_taken" vs 502 calendar_failed
  - apps/web/components/reservation-widget/WidgetContext.tsx — ?voice=1 deep link: opens widget +
    mic permission modal on load (getUserMedia requires a user gesture, so the modal's Allow button
    IS the gesture — auto-recording on page load is a browser impossibility, not a gap)
  - apps/web/app/globals.css — global :focus-visible rings per DESIGN.md §2 (2px Saffron Gold,
    offset 2px; Amber Pulse inside .bg-espresso surfaces)
  - apps/web/components/reservation-widget/ChatTranscript.tsx — role="log" aria-live="polite"
  - README.md — rewritten production-ready: architecture diagram, quick start, env table, runbook
  - docs/EDGE_CASES.md (new) — every PRD §12 E/T case labeled Implemented / Prompt / Partial /
    Deferred, with the honest caveat that Prompt-labeled cases need live conversational QA
  - docs/FEATURE_MATRIX.md (new) — every P0 ID (F-W*, F-V*, F-P2, NFRs) → exact code paths
  - Tests: +4 E14 tests, +1 turn-cap test; test files that book slots now clearBookings() in
    beforeEach (the shared singleton holds real state now); Sprint 9 cancel-test dates moved onto
    real inventory slots (confirm now availability-checks, so off-inventory dates would fail setup)

Install/run:
  - npm install && npm run dev    (build: npm run build; lint: npm run lint)
  - Tests: npx vitest run in packages/agent-core (34), packages/ai-clients (3),
           packages/mcp-integrations (18) — 55 total, all passing

Live-verified this session via curl (no API keys needed for any of these):
  - E14: confirm 2026-05-30 21:00 special_occasion -> 201 TABLE-XXX; same slot from a second
    session -> 409 {"reason":"slot_taken"}; the slot no longer appears in /slots offers
  - Turn cap: 25 /slots calls (each increments turnCount), then /message -> HTTP 200 with
    TURN_CAP_MESSAGE and NO Gemini call (this is also incidental proof the cap fires pre-model)
  - Structured logs in dev server output: saffron.booking.confirmed, saffron.booking.slot_taken,
    saffron.dialog.turn_capped, saffron.mcp.calendar_hold, saffron.mcp.sheet_append
  - /?voice=1 renders 200

Runbook summary (full version in README.md):
  - Flow: widget -> session -> conversation -> tappable slot offer -> confirm -> Calendar hold
    (required for code) -> Sheet log (3x retry) -> TABLE-XXX card; cancel/reschedule by code
  - Config: packages/agent-core/data/restaurant.json (FAQ) + mock-inventory.json (slots)
  - Observability: grep "saffron\." on stdout — JSON lines
  - Guardrails: 25-turn cap, pre-model medical refusal, 4-iteration tool loop, no-PII data model

Env var names (unchanged): GEMINI_API_KEY, SARVAM_API_KEY, RESTAURANT_NAME, RESTAURANT_TIMEZONE,
GOOGLE_CALENDAR_ID, GOOGLE_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_JSON

Pre-pilot checklist (the environment-limitation caveats from Sprints 5-9, consolidated — none of
these are code gaps; all need credentials/hardware this environment never had):
  1. ✅ DONE (2026-07-18, live GEMINI_API_KEY via curl): full text happy path (anniversary ->
     special_occasion, "this Friday" -> 2026-07-24 resolved AND read back, IST stated, exact slot
     offered, confirmed with TABLE-DBP + 15-min hold copy); FAQ (Monday-closed hours + parking,
     answered from restaurant.json, no tool call); cross-session cancel with a lowercase code;
     E6 (unknown code -> "couldn't find"); E7 (already-cancelled -> said plainly); rebook + live
     reschedule (TABLE-UDX 19:00 -> 20:00, Calendar+Sheet update events logged); E2 ("at 8" ->
     "8:00 AM or 8:00 PM IST?", and it even disambiguated which Saturday); E11 guardrail (instant
     canned refusal, no model call); E14 live (another guest asking for TABLE-UDX's 20:00 slot was
     offered 19:00/21:00 instead — and 19:00 was correctly AVAILABLE again after the reschedule
     released it). All structured log event types observed. TWO FIXES MADE DURING THIS PASS:
     (a) gemini-2.5-flash-lite returns 404 "no longer available to new users" on new API projects —
     default model is now gemini-3.1-flash-lite, overridable via new optional GEMINI_MODEL env var;
     (b) mock-inventory.json only had 2026-05-30/31 (past dates) — added 2026-07-24/25/26 so
     relative dates resolve to bookable days; a real pilot needs real rolling inventory dates.
     Remaining from item 1: only browser-side UI verification (moved to item 5).
  2. ✅ MOSTLY DONE (2026-07-18, live SARVAM_API_KEY, curl-level): full voice pipeline verified by
     synthesizing a spoken guest request via Sarvam REST and feeding it to /audio — Gemini STT
     transcribed it verbatim, and a complete VOICE-ONLY booking succeeded across two spoken turns
     (offer + spoken "yes" -> TABLE-HE3, confirmation read back as a valid 758KB WAV; samples saved
     to /tmp/agent-reply-*.wav, playable with afplay). REAL BUG FOUND AND FIXED: the live Sarvam WS
     API streams ONE WAV split across chunks (bare 44-byte header first, raw PCM after) — NOT the
     documented one-complete-WAV-per-chunk shape; mergeWavChunks() now handles both (regression
     test added), and the /audio route's previously-silent TTS catch now logs tts.failed/
     tts.synthesized (the bug was invisible precisely because the catch swallowed it).
     STILL PENDING (needs a real browser): mic capture — whether the browser records audio/ogg or
     audio/webm and whether Gemini transcribes that format (webm isn't on Gemini's documented list;
     audio/wav is now PROVEN to transcribe perfectly, so a server-side transcode would be a safe
     fallback if webm misbehaves).
  3. ✅ DONE (2026-07-19, real service account `zayeka-table-mcp@gen-lang-client-0468285575`):
     live confirm created a REAL Calendar event ("Dining Hold — Special Occasion — TABLE-KJD",
     2026-07-24T20:00+05:30 on info.qualido21@gmail.com, verified via events.get) and a REAL Sheet
     row (row 2, exact PRD column layout, verified via values.get); a conversational cancel through
     the live Gemini agent then deleted the event (status: cancelled) and updated ONLY the Status
     column of the row (other columns untouched — the targeted per-column update works). All three
     Google env vars are set locally AND on Vercel (production + preview). DOC FIX during setup:
     `GOOGLE_CALENDAR_ID=primary` is wrong for service accounts (it resolves to the SA's own
     invisible calendar) — MCP_SETUP.md now says to use the owning account's Gmail address.
     Not yet exercised live: reschedule against real Google (unit-tested; same updateCalendarHold/
     updateReservationLogFields paths the verified cancel used).
  4. Edit packages/agent-core/data/restaurant.json — hours/address/parking are fictional placeholders.
  5. Browser pass on the widget UI: session resume on refresh, reopen-mid-conversation, focus rings,
     screen-reader transcript announcements.

Deferred beyond pilot (documented in docs/EDGE_CASES.md): E13 Hindi/Hinglish (P1); T4 Calendar
rate-limit backoff; T7 optimistic locking; Redis-backed stores (everything is in-memory,
single-process); streaming/VAD voice (tap-to-talk is the deliberate Phase 1 scope); pre-existing
moderate postcss advisory transitive via Next.js.

POST-PLAN ADDENDUM (2026-07-19): persistent storage swap COMPLETE. Sessions (24h TTL per PRD
retention), reservations, and booked-slot state now live in Upstash Redis (REST transport,
provisioned via Vercel Marketplace as "upstash-kv-coquelicot-lantern", env vars auto-injected;
in-memory fallback preserved for env-less local/test runs). All stores are async now; tool calls
in the DialogManager loop run SEQUENTIALLY (Promise.all caused concurrent read-modify-write
clobbering on KV — caught by unit tests during migration). Verified locally: a booked session
survived a full server kill+restart. This removes the "in-memory only" limitation that broke
conversations on Vercel production. Remaining known gaps: mcp-integrations idempotency caches are
still per-instance in-memory (low risk — codes are generated fresh per attempt), and there is no
cross-instance lock on confirm (two simultaneous confirms of the same slot on different instances
could race — acceptable at pilot scale, fix with SET NX before real volume).

POST-PLAN ADDENDUM (2026-07-19): hands-free voice UX overhaul COMPLETE. Replaced manual
tap-to-start/tap-to-stop with automatic VAD-based turn-taking (apps/web/lib/hooks/
useVoiceConversation.ts — RMS-threshold calibration, silence-end detection, no-speech timeout);
TTS synthesis split out of /api/session/:id/audio into a separate /api/session/:id/tts route so
text renders immediately and speech fetches in parallel; Gemini thinkingBudget:0 + shorter-reply
prompting for latency; live waveform UI + autoscrolling transcript; content-driven (not
uiState-driven) rendering so slot cards/confirmation persist through a live voice conversation.

POST-PLAN ADDENDUM (2026-07-20): realism + rebooking + voice-sync pass COMPLETE.
  - Menu: packages/agent-core/data/restaurant.json gained menuHighlights (smallPlates/mains/
    breads/desserts/note); restaurantConfig.ts's formatRestaurantFaqForPrompt() includes it in the
    system prompt with guidance to mention only 2-3 highlights aloud, not read the whole list; new
    apps/web/components/marketing/MenuSection.tsx added to the homepage between ValueProps and
    OccasionsSection (ValueProps's id moved from "menu" to "experience" to free up the #menu anchor
    for the new section; nav/footer/hero #menu links all repointed correctly).
  - Realistic address: restaurant.json + every marketing surface (Hero, HoursLocation, SiteFooter,
    layout.tsx metadata) moved from Mumbai/Marine Drive to Delhi (12 Lodhi Road, near Lodhi
    Gardens/Khan Market) — grepped for stale "Mumbai"/"Marine Drive" post-change, none found.
  - Fresh-booking-after-confirmation bug FIXED: dialogManager.ts's classify_intent tool now detects
    a new book_new/check_availability intent arriving while session.slots.code is already set, and
    clears occasion/date/time/code (the reservation itself is untouched — only the in-session slot
    state resets) so a second booking in the same chat session isn't blocked by the earlier
    confirmation. New unit test added (packages/agent-core/test/dialogManager.test.ts) covering
    confirm -> rebook -> new code. Client-side "Book another table" button added to
    ConfirmationCard (wired via useReservationSession's new resetSession()) for a full local reset
    when not mid-voice-call.
  - Voice latency/sync: useVoiceConversation.ts now splits the agent's reply into sentence-sized
    chunks (splitIntoSpeakableChunks), fires TTS synthesis for every chunk in PARALLEL, then plays
    them back strictly in order — speech starts as soon as the first sentence's audio is ready
    instead of waiting on the full reply's synthesis.
  - Verified: 34 agent-core + 4 ai-clients + 18 mcp-integrations tests passing (incl. the new
    rebooking test); `npm run build` clean; committed (6a79efe) and pushed to qualido21/zayeka main
    (auto-deployed to Vercel production). Live curl verification against production
    (https://zayeka.vercel.app): menu content and Delhi address both render on the homepage; a
    live Gemini conversation asked about the menu and got a 2-3-highlight spoken-style answer from
    restaurant.json; a live confirm -> rebook -> confirm sequence produced TWO DISTINCT codes
    (TABLE-UWQ then TABLE-MJM) with no blocking, proving the fresh-booking fix works end-to-end in
    production, not just in unit tests.
  - Not independently re-measured: actual wall-clock latency improvement from chunked TTS (no
    before/after timing comparison was captured) and true text/audio "sync" beyond a reduced gap
    (there's no word-level or sentence-highlight sync between displayed text and audio playback —
    only a shorter delay before speech starts). Revisit if the user reports it's still not enough.

Next sprint should start with: N/A — plan complete. Next session should work from the pre-pilot
checklist above, not a sprint section.
```

---

## Sprint Completion Checklist (Mandatory)

At the **end of every session**, Claude Code must update this file:

1. Set current sprint **Status** to `COMPLETE` (or `BLOCKED` with reason) in [Progress Tracker](#progress-tracker).
2. Fill **Completed (UTC)** timestamp.
3. Add 3–8 bullet **Session notes** (what was built, test commands, caveats).
4. Replace [Handover Notes](#handover-notes-from-last-sprint) block with:
   - Last completed sprint number and name
   - Git branch name (if applicable)
   - Exact paths for new/changed modules
   - How to run dev server and any tests
   - Env vars required (names only, not secret values)
   - Known blockers or deferred items
   - Explicit **"Next sprint should start with:"** one-liner
5. Do **not** remove or rewrite future sprint definitions — only update progress sections.

---

## Architecture Target (Reference)

```
voice-agent/
├── designs/                 # UI exports from Stitch / Claude Design (source of truth for layout)
├── docs/                    # Optional extra docs
├── PRD.md
├── DESIGN.md
├── DESIGN_PROMPTS.md
├── ImplementationPlan.md    # THIS FILE — update each sprint
├── STARTING_PROMPTS.md
├── apps/
│   └── web/                 # Next.js 15 App Router — marketing site + widget
└── packages/
    ├── agent-core/          # Session, intents, inventory, code gen, guardrails
    ├── ai-clients/          # Gemini STT/LLM, Sarvam TTS wrappers
    └── mcp-integrations/  # Calendar + Sheets (Sprint 8+)
```

**Stack (from PRD):** Next.js web app · Gemini 2.5 Flash Lite (STT + LLM) · Sarvam Bulbul v3 streaming TTS · Google Calendar + Sheets via MCP · IST timezone · No PII.

---

## Sprint 1 — Repo Scaffold & Design Tokens

**Goal:** Runnable monorepo with Next.js app, shared design tokens from `DESIGN.md`, and `.env.example` — no agent logic yet.

### In scope

- Initialize `pnpm` or `npm` workspaces (or single Next.js app if simpler — document choice in handover)
- `apps/web` with Next.js 15, TypeScript, Tailwind CSS v4 or v3
- Copy CSS variables from `DESIGN.md` §8 into `apps/web/app/globals.css`
- Google Fonts: Cormorant Garamond, DM Sans, DM Mono
- Root `README.md` with install/run instructions
- `.env.example` with placeholders: `GEMINI_API_KEY`, `SARVAM_API_KEY`, `GOOGLE_*`, `RESTAURANT_NAME`, `RESTAURANT_TIMEZONE=Asia/Kolkata`
- `.gitignore` for `node_modules`, `.env`, `.next`
- Empty `designs/README.md` noting screens are reference assets for Sprints 2–3

### Out of scope

- Marketing pages, widget, API routes, AI integrations

### Acceptance criteria

- [x] `pnpm install` / `npm install` succeeds
- [x] `pnpm dev` serves a placeholder page using Warm Ivory background and Cormorant headline
- [x] Design tokens visible in DevTools (`--color-saffron-gold`, etc.)

### Key files to create

- `apps/web/app/layout.tsx`, `page.tsx`, `globals.css`
- `package.json` (root + web)
- `README.md`, `.env.example`

### PRD alignment

- Foundation for F-W1–F-W6 (UI only later)

---

## Sprint 2 — Marketing Site Shell

**Goal:** Static marketing homepage matching `designs/` and `DESIGN.md` — no voice agent backend.

### In scope

- Implement homepage sections per `DESIGN.md` §5 and assets in `designs/`:
  - Sticky nav (logo, links, "Reserve a Table" CTA — button scrolls/opens placeholder `#reserve`)
  - Hero (image from `designs/` or placeholder with Espresso overlay)
  - Value props (3 cards)
  - Occasions gallery (5 types)
  - Hours & location band
  - Espresso footer
- Responsive: mobile + desktop breakpoints per `DESIGN.md`
- Extract reusable components: `SiteNav`, `Hero`, `ValueProps`, `OccasionsSection`, `HoursLocation`, `SiteFooter`
- Use only design tokens — no arbitrary hex

### Out of scope

- Functional voice widget (Sprint 3)
- API routes

### Acceptance criteria

- [x] Homepage matches design system colors and fonts
- [x] Mobile layout usable at 390px; no horizontal scroll
- [x] "Reserve a Table" / "Reserve by Voice" visible (can anchor to `#reserve` empty section)

### Dependencies

- Sprint 1 complete

### PRD alignment

- Marketing site shell (Architecture § Web Application Components)

---

## Sprint 3 — Reservation Widget UI (Static States)

**Goal:** All widget UI states as React components with local state only — no API, no mic.

### In scope

- Components under `apps/web/components/reservation-widget/`:
  - `ReservationFab` (collapsed)
  - `ReservationPanel` (shell: Espresso header, body, footer)
  - `ChatTranscript`, `ChatBubble` (agent/user/system variants per `DESIGN.md`)
  - `VoiceListening`, `VoiceWaveform` (CSS animation)
  - `OccasionChips` (5 occasions, selectable)
  - `SlotOfferCards` (primary + 2 alternates — mock props)
  - `ConfirmationCard` (TABLE-B99 sample)
  - `PrivacyBadge`, `ErrorBanner`, `MicPermissionModal` (static)
- Story-like demo page **or** homepage `#reserve` section toggling states via dev-only controls
- Mobile: bottom sheet behavior (CSS); desktop: 400×560 panel
- Wire "Reserve" CTAs from Sprint 2 to open widget

### Out of scope

- Real microphone, WebSocket, Gemini, Sarvam
- Text input sending to backend

### Acceptance criteria

- [x] Can visually demo: welcome, listening, speaking, slot offer, confirmation, error, text mode (static input)
- [x] Widget uses DM Sans / Cormorant / DM Mono per spec
- [x] Touch targets ≥ 44px on mobile

### Dependencies

- Sprint 2 complete

### PRD alignment

- F-W1 (shell), F-W3 (transcript UI), F-W4 (confirmation card UI), F-W6 (error UI)

---

## Sprint 4 — Agent API Core & Mock Inventory

**Goal:** Server-side session management, types, mock inventory, reservation code generator — testable via API routes without LLM.

### In scope

- `packages/agent-core/` (or `apps/web/lib/agent/` if monolith — document in handover):
  - Types: `OccasionType`, `Intent`, `SessionState`, `Reservation`, `SlotOffer`
  - `MockInventoryService` — load JSON per PRD §9 mock schema; `getSlots(date, occasion)`, `findNearest()`
  - `CodeGenerator` — `TABLE-{A-Z}[A-Z0-9]{2}` with in-memory collision check
  - `SessionStore` — in-memory Map for dev (interface ready for Redis later)
  - `ReservationStore` — in-memory by code
- Next.js Route Handlers:
  - `POST /api/session` — create session, return `sessionId`
  - `GET /api/session/:id` — return state
  - `POST /api/session/:id/slots` — body `{ date, time?, occasion }` → slot offers
  - `POST /api/session/:id/confirm` — mock confirm: generate code, save reservation (no MCP yet)
- Unit tests for inventory + code generator

### Out of scope

- Gemini, Sarvam, MCP
- Intent classification

### Acceptance criteria

- [x] curl/API client can create session, query slots, confirm and receive `TABLE-XXX`
- [x] Tests pass for slot-offer logic (exact match, 2 alternates, overflow empty)

### Dependencies

- Sprint 1 complete (Sprint 3 parallelizable but 4 does not require 3)

### PRD alignment

- F-V4 (inventory), F-V6 (code), Session persistence prep (F-W5)

---

## Sprint 5 — LLM Dialog & `book_new` (Text Only)

**Goal:** Gemini 2.5 Flash Lite powers multi-turn text dialog for `book_new` and `check_availability` through existing session/slot APIs.

### In scope

- `packages/ai-clients/gemini.ts` — server-only SDK, `generateContent` for text
- `DialogManager` in agent-core:
  - System prompt: restaurant name, IST, occasion enum, privacy (no PII), policies
  - Structured tool/function definitions: `classify_intent`, `set_slots`, `offer_slots`, `confirm_booking`
  - State machine for `book_new`: greet → occasion → date/time → offer → confirm
- `POST /api/session/:id/message` — body `{ text }` → agent reply + updated state
- Guardrail stub: regex/keyword detect medical advice → canned refusal (full policy Sprint 9)
- `.env` usage for `GEMINI_API_KEY`

### Out of scope

- Voice STT/TTS (Sprint 6)
- MCP writes (Sprint 8)
- `cancel_reservation`, `reschedule_reservation` (Sprint 9)

### Acceptance criteria

- [x] Text-only happy path: book anniversary Friday 8pm → slot offer → confirm → code in JSON response (verified via stubbed-model unit test; live E2E needs a real `GEMINI_API_KEY`)
- [x] Agent messages mention IST on confirmation
- [x] `check_availability` returns slots without confirming

### Dependencies

- Sprint 4 complete

### PRD alignment

- F-V1–F-V5 (text), F-V12, F-V14 (stub)

---

## Sprint 6 — Voice Pipeline (STT + TTS)

**Goal:** Browser mic capture → Gemini STT → existing dialog → Sarvam TTS streaming back to client.

### In scope

- Client hooks: `useMicrophone`, `useAudioPlayback` (Web Audio API)
- Chunked recording (e.g. 2–3s segments or end-of-speech via simple VAD/silence detection)
- `POST /api/session/:id/audio` — accepts audio blob → Gemini multimodal transcription → pipe into `DialogManager` → return `{ transcript, agentText, audioStreamUrl? }`
- Sarvam WebSocket TTS wrapper in `packages/ai-clients/sarvam.ts` — stream PCM/MP3 to client
- Alternative: server streams Sarvam audio as chunked HTTP response
- Widget: mic button triggers listen state; agent reply plays audio + shows text
- Env: `SARVAM_API_KEY`

### Out of scope

- Widget full booking UX polish (Sprint 7)
- MCP

### Acceptance criteria

- [x] User can speak a booking request and hear agent audio response (implemented end-to-end; not exercised live against real Gemini/Sarvam APIs — no keys available in this environment, see handover)
- [x] Transcript appears in UI for user and agent turns
- [x] Graceful error if mic denied (message to use text — full UX Sprint 7)

### Dependencies

- Sprint 5 complete

### PRD alignment

- PRD § AI Pipeline STT/TTS

---

## Sprint 7 — Widget ↔ API Integration & Confirmation UX

**Goal:** Production wiring of widget to session APIs; text chat; live confirmation card; session resume.

### In scope

- Replace static widget state with real session: open panel → `POST /api/session`
- Text mode: send message, append bubbles, loading indicator
- Voice mode: integrate Sprint 6 pipeline end-to-end
- On confirm: show `ConfirmationCard` with real code, occasion, date, time IST, 15-min hold copy
- Session resume: `sessionId` in `sessionStorage`, restore within 30 min
- Error states: network failure, retry, "Type instead" switch
- Connect slot offer UI to API when agent presents choices (tap slot → send confirmation message)

### Out of scope

- Calendar/Sheets MCP (Sprint 8)
- Cancel/reschedule flows (Sprint 9)

### Acceptance criteria

- [x] E2E text booking from homepage CTA to confirmation card (wired end-to-end; not exercised live against a real Gemini API — no key available here, see handover)
- [x] E2E voice booking works for happy path (wired end-to-end via Sprint 6 pipeline; same live-key/browser caveat)
- [x] Refresh page within 30 min resumes conversation (sessionStorage restore + server-side existence check implemented; not exercised in a real browser — see handover)
- [x] PRD F-W1–F-W6 satisfied for booking path (implementation-complete; live UX not visually verified in a browser)

### Dependencies

- Sprints 3, 5, 6 complete

### PRD alignment

- F-W1–F-W6, F-V5, F-V9 (copy only until MCP)

---

## Sprint 8 — Google Calendar & Sheets (MCP)

**Goal:** On confirm, create Calendar hold and append Daily Reservation Log row via MCP.

### In scope

- `packages/mcp-integrations/`:
  - `createCalendarHold({ code, occasion, date, time })` — title `Dining Hold — {Occasion} — {Code}`, timezone `Asia/Kolkata`
  - `appendReservationLog({ date, occasion, slot, code, status })` — Sheet columns per PRD §10
  - Idempotency by `code` on retry
- Integrate into confirm path: Calendar **required** for code issuance; Sheet retry 3× then still return code with warning log (PRD §10)
- Store `calendarEventId`, `sheetRowId` on reservation
- `.env.example` additions for MCP / Google OAuth or service account paths
- `docs/MCP_SETUP.md` — setup steps for restaurant managers

### Out of scope

- Cancel/reschedule MCP updates (Sprint 9)

### Acceptance criteria

- [x] Confirm creates real Calendar event (mock mode is what's actually active here — no real Google
      credentials in this environment; explicit in handover, curl-verified end-to-end in mock mode)
- [x] Sheet row appended with correct columns (mock mode; column order verified by code review + unit test, not a real Sheet)
- [x] Failed calendar does not issue code to user (unit-tested via dependency injection, since mock mode itself never fails)

### Dependencies

- Sprint 7 complete

### PRD alignment

- F-V7, F-V8

---

## Sprint 9 — Lifecycle Intents & Guardrails

**Goal:** `cancel_reservation`, `reschedule_reservation`, `general_inquiry`; MCP updates on cancel/reschedule; medical advice refusal.

### In scope

- Extend `DialogManager` for:
  - `cancel_reservation` — validate code → cancel calendar → sheet status `cancelled`
  - `reschedule_reservation` — validate code → offer new slots → update calendar + sheet
  - `general_inquiry` — static FAQ from config (hours, location, parking)
- FAQ config: `apps/web/config/restaurant.json` or env-driven
- Full medical/nutritional advice refusal (PRD §11, E11)
- Overflow: no slots → offer another day (E4, F-V13)
- Invalid code handling (E6, E7)
- Widget: support cancel/reschedule via text/voice without new UI screens (transcript-only)

### Out of scope

- Hindi/Hinglish (P1), analytics dashboard (P1)

### Acceptance criteria

- [x] Cancel by code removes/marks calendar and sheet (deleteCalendarHold + updateReservationLogFields; mock mode here, unit-tested with injected deps to verify both are called with the right args)
- [x] Reschedule updates date/time in stores and MCP (updateCalendarHold + updateReservationLogFields; same test approach)
- [x] FAQ answers for hours/location (system-prompt-injected from restaurant.json; unit-tested that the prompt actually contains it — not a live conversational test, see handover)
- [x] Allergy question gets refusal + staff redirect (unchanged from Sprint 5, already covered by existing tests)

### Dependencies

- Sprint 8 complete

### PRD alignment

- F-V10, F-V11, F-V12–F-V14, E4–E7, E11

---

## Sprint 10 — Edge Cases, Polish & Launch Readiness

**Goal:** Harden edge cases, accessibility, README, smoke tests, final QA — production-ready pilot.

### In scope

- Edge cases from PRD §12: E1–E3 (date/time ambiguity), E8–E10, E14–E15 — prompt + handler logic
- `?voice=1` deep link opens widget (F-P2)
- Accessibility pass: focus rings, aria labels on widget, keyboard send in text mode
- Turn cap (25) per session with friendly message
- Structured logging for intent/slot/MCP success
- `README.md` complete: architecture diagram, env table, runbook
- Minimal smoke test script or `pnpm test` coverage summary
- Final design QA against `designs/` and `DESIGN.md`

### Out of scope

- Multi-tenant SaaS, RMS integration, Gemini Live upgrade (P2)

### Acceptance criteria

- [x] Edge case checklist in PRD §12 addressed or documented as deferred (docs/EDGE_CASES.md — every E and T case labeled Implemented / Prompt / Partial / Deferred)
- [x] README allows new developer to run full stack in < 15 min (npm install + cp .env.example + npm run dev; key-free surfaces work immediately, key-gated surfaces documented)
- [x] All P0 PRD features traced in a feature matrix in `README.md` or `docs/FEATURE_MATRIX.md` (docs/FEATURE_MATRIX.md, linked from README)

### Dependencies

- Sprints 1–9 complete

### PRD alignment

- Launch readiness (PRD Phase 1 exit criteria)

---

## Feature Matrix (P0 Traceability)

| ID | Feature | Sprint |
|----|---------|--------|
| F-W1 | Voice chat widget | 3, 6, 7 |
| F-W2 | Text chat fallback | 7 |
| F-W3 | Live transcript | 3, 7 |
| F-W4 | Confirmation card | 3, 7 |
| F-W5 | Session persistence | 4, 7 |
| F-W6 | Error states | 3, 7, 10 |
| F-V1 | Greeting | 5 |
| F-V2 | Occasion capture | 5, 7 |
| F-V3 | Date/time + IST | 5, 10 |
| F-V4 | Slot offering | 4, 5, 7 |
| F-V5 | Confirmation readback | 5, 7 |
| F-V6 | Code generation | 4 |
| F-V7 | Calendar hold | 8 |
| F-V8 | Sheet append | 8 |
| F-V9 | 15-minute hold message | 7 |
| F-V10 | Cancel by code | 9 |
| F-V11 | Reschedule | 9 |
| F-V12 | Check availability | 5, 9 |
| F-V13 | Overflow | 9, 10 |
| F-V14 | Medical refusal | 5 (stub), 9 (full) |

---

## Environment Variables (Cumulative)

| Variable | Sprint introduced | Required |
|----------|-------------------|----------|
| `GEMINI_API_KEY` | 5 | Yes (text/voice agent) |
| `SARVAM_API_KEY` | 6 | Yes (voice output) |
| `RESTAURANT_NAME` | 5 | Yes |
| `RESTAURANT_TIMEZONE` | 4 | Yes (`Asia/Kolkata`) |
| `GOOGLE_CALENDAR_ID` | 8 | Yes for MCP |
| `GOOGLE_SHEET_ID` | 8 | Yes for MCP |
| `GOOGLE_SERVICE_ACCOUNT_JSON` or OAuth | 8 | Yes for MCP |

---

## Risk Register (Cross-Sprint)

| Risk | Mitigation sprint |
|------|-------------------|
| Gemini STT latency | 6, 10 — chunked audio + text fallback |
| No MCP credentials in dev | 8 — document mock mode; handover must state behavior |
| `designs/` assets missing | 2, 3 — use DESIGN.md placeholders; note in handover |
| Context window bloat | Every session — scope discipline + update handover only |

---

*End of Implementation Plan. Update Progress Tracker and Handover Notes after each sprint.*
