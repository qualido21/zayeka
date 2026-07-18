# Edge Case Coverage — PRD §12

Status of every conversation (E) and technical (T) edge case as of Sprint 10. "Prompt" means the
behavior is instructed via the DialogManager system prompt and depends on the model following it —
these need live-key conversational QA before pilot (see `ImplementationPlan.md` handover).

## Conversation edge cases

| # | Scenario | Status | How |
|---|----------|--------|-----|
| E1 | "tomorrow" near midnight IST | **Prompt** | System prompt states today's IST date and requires resolving relative dates to explicit YYYY-MM-DD, then saying the resolved weekday/date back to the guest for confirmation |
| E2 | Time without AM/PM ("8") | **Prompt** | System prompt: ask "8:00 AM or 8:00 PM IST?" before using an ambiguous time in any tool call |
| E3 | 6 guests on Standard Dining | **Prompt** | System prompt: ask "For 6 or more, I'll mark this as Large Group — is that okay?" |
| E4 | No slots on requested day | **Implemented + prompt** | `offer_slots` returns `status:"none"`; prompt instructs offering another day, never inventing availability |
| E5 | Rejects both alternates | **Prompt** | System prompt: ask for a different time or different day; never re-offer the same two alternates |
| E6 | Invalid/unknown code | **Implemented** | `cancelReservation`/`rescheduleReservation` return `reason:"not_found"`; unit-tested |
| E7 | Cancel already-cancelled code | **Implemented** | `reason:"already_cancelled"`, zero repeat MCP calls; unit-tested |
| E8 | Unprompted phone number | **Prompt** | System prompt: don't repeat or record it, acknowledge briefly, continue. Nothing in the data model can store it (no PII fields exist) |
| E9 | Background noise / empty STT | **Implemented + prompt** | `/audio` returns 422 for an empty transcript ("Could not understand the audio"); prompt covers garbled-but-nonempty input ("I didn't catch that — could you repeat?") |
| E10 | Intent switch mid-flow | **Implemented + prompt** | `classify_intent` clears stale `lastOffer` on intent change; session/history preserved; prompt instructs a one-sentence acknowledgement |
| E11 | Menu/allergy safety questions | **Implemented** | Regex guardrail short-circuits before any Gemini call with the PRD §11 refusal; unit-tested |
| E12 | Double booking same code | **Implemented** | `createCalendarHold`/`appendReservationLog` are idempotent by code (cached result returned on retry); unit-tested |
| E13 | Hindi/Hinglish | **Deferred (P1 per PRD)** | Out of scope for v1. Sarvam TTS already accepts a `targetLanguageCode`; STT prompt and dialog prompt are English-only today |
| E14 | Slot taken between offer and confirm | **Implemented** | `confirmBooking` re-checks availability at confirm time, returns `reason:"slot_taken"` (409 on the REST route) and prompts the model to re-offer; booked slots excluded from later `getSlots`; cancel/reschedule release slots; unit-tested |
| E15 | Restaurant closed on requested day | **Prompt** | System prompt includes per-day hours (incl. "Closed" Mondays) and instructs suggesting the nearest open day. The mock inventory is date-keyed, so a closed day also naturally has no slots (E4 path) |

## Technical edge cases

| # | Scenario | Status | How |
|---|----------|--------|-----|
| T1 | Gemini STT latency > 3s | **Partial** | "Listening…"/loading UI and text fallback exist (Sprints 6–7); no explicit latency timeout — deferred |
| T2 | Sarvam WS disconnect | **Partial** | 10s connect / 20s synthesis timeouts + close-event safety net; reply degrades to text-only (`audio:null`) rather than failing the turn. No mid-stream reconnect/replay — deferred |
| T3 | MCP auth token expired | **Delegated** | googleapis' JWT client auto-refreshes tokens internally; no additional handling — acceptable for pilot |
| T4 | Calendar API rate limit | **Deferred** | No exponential backoff/queue on Calendar writes; Sheet append has 3× linear retry. Revisit before real production load |
| T5 | Code collision | **Implemented** | `CodeGenerator.generate(isTaken)` regenerates on collision (100-attempt bound); unit-tested |
| T6 | Browser mic denied | **Implemented** | `MicrophoneAccessError` classification → ErrorBanner with "Type instead" switch (Sprints 6–7) |
| T7 | Concurrent reschedule of same code | **Deferred** | No optimistic locking; last write wins in the in-memory store. Needs a versioned store (post-pilot, alongside Redis migration) |
