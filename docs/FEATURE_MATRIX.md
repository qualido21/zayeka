# Feature Matrix — P0 PRD IDs → Code

Where each P0 feature lives, as of Sprint 10. Paths are repo-relative.

| ID | Feature | Primary code | Notes |
|----|---------|--------------|-------|
| F-W1 | Voice chat widget | `apps/web/components/reservation-widget/` (ReservationFab/Panel/Widget), `apps/web/lib/hooks/useMicrophone.ts`, `useAudioPlayback.ts` | Tap-to-talk; mic → `/audio` → transcript + spoken reply |
| F-W2 | Text chat fallback | `ReservationPanel.tsx` (text mode), `useReservationSession.ts` `sendText()` | Enter-to-send; "Type instead" from every voice/error state |
| F-W3 | Live transcript | `ChatTranscript.tsx`, `ChatBubble.tsx`; messages state in `useReservationSession.ts` | `role="log"` + `aria-live="polite"` |
| F-W4 | Confirmation card | `ConfirmationCard.tsx`; confirmation state in `useReservationSession.ts` | Real code/occasion/date-time, 15-min hold copy |
| F-W5 | Session persistence | `packages/agent-core/src/sessionStore.ts`; sessionStorage resume in `useReservationSession.ts` | 30-min client resume window, server-existence check |
| F-W6 | Error states | `ErrorBanner.tsx`, `MicrophoneAccessError`, TTS text-only degradation in `/audio` route | Retry + type-instead paths |
| F-P2 | `?voice=1` deep link | `WidgetContext.tsx` mount effect | Opens widget + mic permission modal (getUserMedia needs the user gesture) |
| F-V1 | Greeting | `demoContent.ts` WELCOME_MESSAGE (UI); system prompt (model) | |
| F-V2 | Occasion capture | `classify_intent`/`set_slots` tools, `dialogManager.ts` | E3 large-group clarification in prompt |
| F-V3 | Date/time + IST | System prompt (IST-always, relative-date resolution, AM/PM disambiguation); `dateFormat.ts` labels | |
| F-V4 | Slot offering | `mockInventoryService.ts` (exact → 2 nearest → none), `offer_slots` tool, `SlotOfferCards.tsx` | Booked-slot exclusion (E14) included |
| F-V5 | Confirmation readback | System prompt (weekday/date/time/IST/occasion/code readback) | |
| F-V6 | Code generation | `codeGenerator.ts` (`TABLE-{A-Z}[A-Z0-9]{2}`, ambiguous chars excluded, collision retry) | |
| F-V7 | Calendar hold | `mcp-integrations/src/calendar.ts`, orchestrated by `confirmBooking.ts` | Calendar required before code issuance; mock mode without credentials |
| F-V8 | Sheet append | `mcp-integrations/src/sheets.ts`, 3× retry in `confirmBooking.ts` | Code still issued if Sheet fails after retries |
| F-V9 | 15-minute hold message | `ConfirmationCard.tsx` + system prompt + `holdMinutes` in tool response | |
| F-V10 | Cancel by code | `cancelReservation.ts` + `cancel_reservation` tool; Calendar delete + Sheet status update | E6/E7 handled |
| F-V11 | Reschedule | `rescheduleReservation.ts` + `reschedule_reservation` tool; Calendar patch + Sheet date/slot/status update | Offers alternates when target slot unavailable |
| F-V12 | Check availability | `check_availability` intent + `offer_slots` (time optional) | |
| F-V13 | Overflow (no slots) | `status:"none"` + prompt guidance (E4, E5) | |
| F-V14 | Medical refusal | `isMedicalAdviceRequest()` regex guard + `MEDICAL_REFUSAL_MESSAGE` in `dialogManager.ts` | Short-circuits before any Gemini call |
| NFR | Turn cap (25) | `MAX_TURNS_PER_SESSION` / `TURN_CAP_MESSAGE` in `dialogManager.ts` | Checked before any Gemini call |
| NFR | Structured logging | `packages/agent-core/src/logger.ts`; events: `dialog.turn`, `dialog.tool_call`, `dialog.guardrail_refusal`, `dialog.turn_capped`, `mcp.calendar_hold`, `mcp.sheet_append`, `booking.confirmed/cancelled/rescheduled`, `booking.slot_taken` | One JSON line per event, `saffron.` prefix |
