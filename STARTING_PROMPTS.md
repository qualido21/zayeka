# Starting Prompts — Claude Code Sessions

**10 sequential sessions.** Use **one prompt per session** — copy the entire sprint block into a **new** Claude Code chat.

**Before every session:** Ensure `ImplementationPlan.md` reflects the previous sprint’s handover (Progress Tracker + Handover Notes).

**After every session:** The agent must update `ImplementationPlan.md` per its Sprint Completion Checklist.

---

## Session 1 — Sprint 1: Repo Scaffold & Design Tokens

```
You are implementing Sprint 1 ONLY for the Saffron Table voice reservation project.

Read these files first (do not read PRD.md in full):
1. ImplementationPlan.md — Progress Tracker, Handover Notes, and "Sprint 1" section only
2. DESIGN.md — sections 2 (colors), 3 (typography), and 8 (CSS custom properties)

Task: Execute Sprint 1 exactly as scoped in ImplementationPlan.md.

Deliverables:
- Monorepo or single Next.js 15 app at apps/web (document structure in README)
- Tailwind + globals.css with all CSS variables from DESIGN.md
- Google Fonts: Cormorant Garamond, DM Sans, DM Mono
- Placeholder homepage proving tokens (Warm Ivory bg, Cormorant headline, Saffron Gold CTA)
- Root README.md, .env.example, .gitignore
- designs/README.md explaining UI assets will be used in Sprints 2–3

Out of scope: marketing sections, widget, APIs, AI.

When done, you MUST update ImplementationPlan.md:
- Sprint 1 → COMPLETE with UTC timestamp and session notes
- Replace Handover Notes with branch name, paths, install/run commands, env var names, and "Next sprint should start with: Sprint 2 — Marketing site shell"

Do not start Sprint 2 work.
```

---

## Session 2 — Sprint 2: Marketing Site Shell

```
You are implementing Sprint 2 ONLY for the Saffron Table voice reservation project.

Read these files first:
1. ImplementationPlan.md — Handover Notes + Progress Tracker + "Sprint 2" section only
2. DESIGN.md — sections 1, 4, 5 (layout, components, marketing structure)
3. List files in designs/ and use them as visual reference for layout, spacing, and imagery

Task: Execute Sprint 2 exactly as scoped in ImplementationPlan.md.

Deliverables:
- Full static marketing homepage: SiteNav, Hero, ValueProps (3 cards), OccasionsSection (5 types), HoursLocation, SiteFooter
- Responsive desktop + mobile per DESIGN.md breakpoints
- All colors/fonts from design tokens only — no arbitrary hex
- CTAs "Reserve a Table" / "Reserve by Voice" link to #reserve placeholder section

Out of scope: voice widget logic, API routes, backend.

When done, you MUST update ImplementationPlan.md:
- Sprint 2 → COMPLETE with notes listing component paths and any missing design assets
- Handover Notes for Sprint 3

Do not build the reservation widget (Sprint 3).
```

---

## Session 3 — Sprint 3: Reservation Widget UI (Static States)

```
You are implementing Sprint 3 ONLY for the Saffron Table voice reservation project.

Read these files first:
1. ImplementationPlan.md — Handover Notes + "Sprint 3" section only
2. DESIGN.md — sections 4 (components: chat bubbles, widget, confirmation card) and 5 (widget layout)
3. designs/ — widget-related screens (FAB, welcome, listening, confirmation, error, text mode)

Task: Execute Sprint 3 exactly as scoped in ImplementationPlan.md.

Deliverables under apps/web/components/reservation-widget/:
- ReservationFab, ReservationPanel, ChatTranscript, ChatBubble, VoiceListening, VoiceWaveform
- OccasionChips, SlotOfferCards, ConfirmationCard (sample TABLE-B99), PrivacyBadge, ErrorBanner, MicPermissionModal
- Wire homepage CTAs to open/close widget; desktop 400×560 panel, mobile bottom sheet
- Dev-only state switcher OR internal demo route to preview all UI states without API

Out of scope: microphone, WebSocket, Gemini, Sarvam, API calls.

When done, update ImplementationPlan.md for Sprint 3 COMPLETE with component file paths and how to preview states.

Do not implement backend (Sprint 4).
```

---

## Session 4 — Sprint 4: Agent API Core & Mock Inventory

```
You are implementing Sprint 4 ONLY for the Saffron Table voice reservation project.

Read these files first:
1. ImplementationPlan.md — Handover Notes + "Sprint 4" section only
2. PRD.md — ONLY sections: "Slot-Offer Logic", "Mock Inventory Schema" (under §9), and "Data Model" (§7)

Task: Execute Sprint 4 exactly as scoped in ImplementationPlan.md.

Deliverables:
- packages/agent-core (or documented lib path): types, MockInventoryService, CodeGenerator, SessionStore, ReservationStore
- API routes: POST /api/session, GET /api/session/:id, POST /api/session/:id/slots, POST /api/session/:id/confirm
- Unit tests for inventory (exact match, 2 alternates, no availability) and code uniqueness
- mock-inventory.json per PRD schema

Out of scope: Gemini, Sarvam, MCP, widget API wiring (Sprint 7).

When done, update ImplementationPlan.md with curl examples to test APIs and test command to run.

Do not implement LLM (Sprint 5).
```

---

## Session 5 — Sprint 5: LLM Dialog & book_new (Text Only)

```
You are implementing Sprint 5 ONLY for the Saffron Table voice reservation project.

Read these files first:
1. ImplementationPlan.md — Handover Notes + "Sprint 5" section only
2. PRD.md — ONLY §9 "Conversation Design & Intents" (happy-path dialog + intent catalog) and §11 "Privacy" + medical refusal one-liner

Task: Execute Sprint 5 exactly as scoped in ImplementationPlan.md.

Deliverables:
- packages/ai-clients/gemini.ts (server-only, Gemini 2.5 Flash Lite)
- DialogManager: system prompt (IST, no PII, 5 occasions), tools for book_new + check_availability
- POST /api/session/:id/message { text } → { reply, state, slots?, code? }
- Integrate confirm with Sprint 4 confirm endpoint / reservation store
- Medical advice keyword guard → canned refusal (no diagnosis)

Requires GEMINI_API_KEY in .env.

Out of scope: audio/STT/TTS (Sprint 6), MCP (Sprint 8), cancel/reschedule (Sprint 9).

Test: text-only happy path book anniversary Friday 8pm IST → confirm → TABLE-XXX.

When done, update ImplementationPlan.md with sample API request/response bodies.

Do not implement voice (Sprint 6).
```

---

## Session 6 — Sprint 6: Voice Pipeline (STT + TTS)

```
You are implementing Sprint 6 ONLY for the Saffron Table voice reservation project.

Read these files first:
1. ImplementationPlan.md — Handover Notes + "Sprint 6" section only
2. PRD.md — ONLY §7 "AI Pipeline" (STT, TTS bullets)

Task: Execute Sprint 6 exactly as scoped in ImplementationPlan.md.

Deliverables:
- packages/ai-clients/sarvam.ts — WebSocket or REST stream TTS (Bulbul v3)
- Client: useMicrophone + audio upload; useAudioPlayback for agent audio
- POST /api/session/:id/audio — audio blob → Gemini multimodal STT → DialogManager (Sprint 5) → text reply + Sarvam audio stream
- Minimal widget hook-up: mic triggers listening UI from Sprint 3; play agent audio; show transcripts

Requires GEMINI_API_KEY and SARVAM_API_KEY.

Out of scope: full widget booking UX polish, MCP, cancel/reschedule.

When done, update ImplementationPlan.md with audio format, chunk size, and manual test steps.

Do not do full E2E widget integration (Sprint 7).
```

---

## Session 7 — Sprint 7: Widget ↔ API Integration & Confirmation UX

```
You are implementing Sprint 7 ONLY for the Saffron Table voice reservation project.

Read these files first:
1. ImplementationPlan.md — Handover Notes + "Sprint 7" section only
2. DESIGN.md — Confirmation card layout (§5 diagram) only

Task: Execute Sprint 7 exactly as scoped in ImplementationPlan.md.

Deliverables:
- Wire reservation widget to live session APIs (create session on open)
- Text chat: send/receive messages, loading state, scroll transcript
- Voice: end-to-end mic → agent audio + text using Sprint 6 pipeline
- Real ConfirmationCard after confirm (code, occasion, date, time IST, 15-min hold copy)
- sessionStorage session resume (30 min)
- Error UX: retry, switch to text; mic denied message
- Tappable slot cards send confirmation to API

Out of scope: Google Calendar/Sheets MCP (Sprint 8) — confirm may use Sprint 4 mock store only.

Acceptance: E2E text AND voice happy-path booking from homepage to confirmation card.

When done, update ImplementationPlan.md with E2E test steps; list any gaps before MCP.

Do not implement MCP (Sprint 8).
```

---

## Session 8 — Sprint 8: Google Calendar & Sheets (MCP)

```
You are implementing Sprint 8 ONLY for the Saffron Table voice reservation project.

Read these files first:
1. ImplementationPlan.md — Handover Notes + "Sprint 8" section only
2. PRD.md — ONLY §10 "Integrations (MCP)" and MCP failure handling bullets

Task: Execute Sprint 8 exactly as scoped in ImplementationPlan.md.

Deliverables:
- packages/mcp-integrations: createCalendarHold, appendReservationLog, idempotency by code
- On confirm: Calendar required (no code if calendar fails); Sheet retry 3×
- Persist calendarEventId, sheetRowId on reservation
- docs/MCP_SETUP.md for manager setup
- Update .env.example with Google credentials vars

If credentials missing: implement explicit dev mock mode and document in handover — do not silently fail.

Out of scope: cancel/reschedule MCP updates (Sprint 9).

When done, update ImplementationPlan.md with MCP setup status and test results.

Do not implement cancel/reschedule (Sprint 9).
```

---

## Session 9 — Sprint 9: Lifecycle Intents & Guardrails

```
You are implementing Sprint 9 ONLY for the Saffron Table voice reservation project.

Read these files first:
1. ImplementationPlan.md — Handover Notes + "Sprint 9" section only
2. PRD.md — ONLY §9 intents table (cancel, reschedule, general_inquiry), §11 guardrails, §12 conversation edge cases E4–E7, E11

Task: Execute Sprint 9 exactly as scoped in ImplementationPlan.md.

Deliverables:
- DialogManager: cancel_reservation, reschedule_reservation, general_inquiry
- FAQ config (restaurant.json): hours, location, parking
- MCP: cancel deletes/updates calendar + sheet status; reschedule updates both
- Full medical/nutritional refusal messaging per PRD
- Invalid/duplicate code handling; no-slots overflow messaging

Out of scope: Hindi/Hinglish, analytics dashboard.

When done, update ImplementationPlan.md with test scenarios for cancel/reschedule/FAQ/refusal.

Do not start Sprint 10 polish unless time permits — prefer handing off remaining edge cases to Sprint 10.
```

---

## Session 10 — Sprint 10: Edge Cases, Polish & Launch Readiness

```
You are implementing Sprint 10 ONLY for the Saffron Table voice reservation project.

Read these files first:
1. ImplementationPlan.md — Handover Notes + Progress Tracker (verify Sprints 1–9 COMPLETE) + "Sprint 10" section
2. PRD.md — ONLY §12 Edge Cases (conversation + technical) and §13 Non-Functional Requirements
3. DESIGN.md — accessibility notes in §2

Task: Execute Sprint 10 exactly as scoped in ImplementationPlan.md.

Deliverables:
- Handle remaining edge cases: date ambiguity (E1–E3), E8–E10, E14–E15 — implement or document deferral in docs/EDGE_CASES.md
- ?voice=1 deep link auto-opens widget
- a11y: focus rings, aria on widget, keyboard text send
- Session turn cap (25) with friendly message
- Structured logging (intent, MCP success)
- README.md production-ready; docs/FEATURE_MATRIX.md mapping P0 PRD IDs to code
- Final pass: UI matches designs/ + DESIGN.md

Out of scope: multi-tenant SaaS, RMS, Gemini Live.

When done, update ImplementationPlan.md:
- Sprint 10 → COMPLETE
- All sprints marked COMPLETE or BLOCKED with reasons
- Handover Notes: "Project ready for pilot" with runbook summary

This is the final session.
```

---

## Quick Reference

| Session | Sprint | Focus |
|---------|--------|--------|
| 1 | 1 | Repo + design tokens |
| 2 | 2 | Marketing site |
| 3 | 3 | Widget UI static |
| 4 | 4 | Agent API + inventory |
| 5 | 5 | Gemini text dialog |
| 6 | 6 | STT + Sarvam TTS |
| 7 | 7 | Widget API integration |
| 8 | 8 | Calendar + Sheets MCP |
| 9 | 9 | Cancel / reschedule / FAQ |
| 10 | 10 | Edge cases + launch |

---

## Tips for Operators

1. **New chat per sprint** — never continue Sprint N+1 in the same thread as Sprint N.
2. **If blocked** — mark sprint `BLOCKED` in ImplementationPlan.md with reason; next session retries same sprint number unless handover says otherwise.
3. **designs/ folder** — if assets are missing, Sprint 2/3 prompts still apply; use DESIGN.md and note gaps in handover.
4. **Do not paste STARTING_PROMPTS.md entirely** — paste only the relevant session block.

---

*End of STARTING_PROMPTS.md*
