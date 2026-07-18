# CLAUDE.md — Saffron Table Voice Reservation

## What this is

Web app for **Saffron Table** (premium Indian fine-dining): marketing site + embedded **voice/text** agent that books tables without PII. On confirm → `TABLE-XXX` code, Google Calendar hold, Google Sheets row. **IST** on every time; **no** phone, email, or names.

## Before you code

1. Read **`ImplementationPlan.md`** → Progress Tracker + Handover Notes + **current sprint only**.
2. Use **`STARTING_PROMPTS.md`** for the session’s opening scope if provided.
3. Do **not** read full **`PRD.md`** unless the sprint says so — use targeted sections.
4. UI: **`DESIGN.md`** tokens only (no arbitrary hex). Layout refs: **`designs/`**.

## Stack

| Layer | Tech |
|-------|------|
| Web | Next.js 15 App Router, TypeScript, Tailwind |
| STT + LLM | Gemini 2.5 Flash Lite (server-side keys only) |
| TTS | Sarvam Bulbul v3 WebSocket streaming |
| Ops | Google Calendar + Sheets via MCP (Sprint 8+) |
| TZ | `Asia/Kolkata` (IST) |

## Repo layout (target)

```
apps/web/              # Site + widget + API routes
packages/agent-core/   # Sessions, intents, inventory, codes
packages/ai-clients/   # Gemini, Sarvam
packages/mcp-integrations/
```

## Agent behavior (non-negotiable)

- **Intents:** `book_new`, `check_availability`, `reschedule_reservation`, `cancel_reservation`, `general_inquiry`
- **Occasions:** standard_dining, large_group, outdoor_patio, special_occasion, bar_lounge
- **Slots:** exact match or 2 nearest; else offer another day
- **Refuse** medical/nutritional/allergy advice → direct to staff at visit
- **Confirm copy:** repeat date, time, **IST**, occasion, code; 15-min hold message

## Sprint discipline

- One sprint per session; **no scope creep** into later sprints.
- **End of session:** update `ImplementationPlan.md` (tracker + handover). Do not rewrite future sprint sections.

## Commands

```bash
# After Sprint 1 — adjust if handover says otherwise
pnpm install && pnpm dev
```

## Conventions

- Minimal diffs; match existing patterns in the repo.
- API keys only in server env — never client bundles.
- Prefer `packages/*` for agent logic; keep routes thin.
- No commits unless asked.

## Doc map

| Need | File |
|------|------|
| What to build now | `ImplementationPlan.md` |
| Product/features | `PRD.md` (sections only) |
| Colors/fonts/components | `DESIGN.md` |
| Session prompt | `STARTING_PROMPTS.md` |
