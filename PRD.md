# Product Requirements Document (PRD)
## Voice Agent & Web Application — Restaurant Table Reservation Assistant

**Version:** 1.0  
**Date:** May 26, 2026  
**Status:** Draft  
**Owner:** Product / Engineering  

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Problem Statement & Why This Product Will Work](#2-problem-statement--why-this-product-will-work)
3. [User Personas & Pain Points (with Anecdotes)](#3-user-personas--pain-points-with-anecdotes)
4. [Market Landscape & Alternatives](#4-market-landscape--alternatives)
5. [Product Vision & Differentiation](#5-product-vision--differentiation)
6. [Goals & Success Metrics](#6-goals--success-metrics)
7. [Technical Architecture](#7-technical-architecture)
8. [Features & Functional Requirements](#8-features--functional-requirements)
9. [Conversation Design & Intents](#9-conversation-design--intents)
10. [Integrations (MCP)](#10-integrations-mcp)
11. [Privacy, Compliance & Guardrails](#11-privacy-compliance--guardrails)
12. [Edge Cases & Failure Modes](#12-edge-cases--failure-modes)
13. [Non-Functional Requirements](#13-non-functional-requirements)
14. [Phased Implementation Plan](#14-phased-implementation-plan)
15. [Go-To-Market (GTM) Plan](#15-go-to-market-gtm-plan)
16. [Open Questions & Risks](#16-open-questions--risks)
17. [Appendix](#17-appendix)

---

## 1. Executive Summary

This document defines a **web-hosted voice agent** that lets diners reserve restaurant tables through natural conversation — no forms, no phone hold music, no PII collection. The agent is embedded in a restaurant web application as a **chat/voice option** alongside traditional booking flows.

The agent handles the full reservation lifecycle: **book, check availability, reschedule, and cancel**. On confirmation, it creates a **Google Calendar hold**, appends a row to a **Google Sheets kitchen log**, and issues a **unique Reservation Code** (e.g., `TABLE-B99`) the diner presents at arrival.

**Stack:**
| Layer | Technology |
|-------|------------|
| Speech-to-Text (STT) | Gemini 2.5 Flash Lite (multimodal audio → text) |
| Reasoning / Dialog (LLM) | Gemini 2.5 Flash Lite |
| Text-to-Speech (TTS) | Sarvam Bulbul v3 (WebSocket streaming) |
| Calendar | Google Calendar via MCP |
| Kitchen Ops Log | Google Sheets via MCP |
| Frontend | Web app with voice + text chat widget |

**Core constraint:** Privacy-first — **no phone, email, or full names** on the call.

---

## 2. Problem Statement & Why This Product Will Work

### The Problem

High-demand restaurants lose revenue and guest goodwill when booking is slow, opaque, or staff-dependent:

- **Missed calls during service.** Industry data from voice-AI vendors (e.g., Vlok) cites up to **43% of inbound calls going unanswered** during peak hours. Each missed call is a potential cover lost.
- **Manual double-entry.** Hosts take a reservation on paper or in WhatsApp, then re-type it into a calendar or kitchen prep sheet — error-prone and time-consuming.
- **Form fatigue.** Web forms require typing, account creation, and often PII fields diners are reluctant to share for a simple hold.
- **Timezone and occasion ambiguity.** "Saturday at 8" without IST clarity or occasion context leads to wrong table assignments and kitchen surprises.

### Why This Will Work Now

| Factor | Rationale |
|--------|-----------|
| **Latency stack is viable** | Gemini 2.5 Flash Lite is optimized for low-latency inference; Sarvam streaming TTS delivers sub-250ms first-byte audio — together enabling conversational UX on the web. |
| **India-first voice quality** | Sarvam Bulbul v3 handles Hindi, English, Hinglish, and 9+ Indian languages with natural prosody — critical for metro restaurant guests. |
| **Zero-PII reservation model** | A code-based hold (`TABLE-B99`) removes GDPR/consent friction and speeds completion — diners book in under 60 seconds. |
| **MCP-native ops integration** | Calendar + Sheets writes happen in the same turn as confirmation — no separate host workflow. Managers get compliance without training staff on new software. |
| **Web-native distribution** | Embedding voice in the restaurant site captures intent at the moment of discovery (Google Maps link, Instagram bio, QR on menu) without requiring a phone line or app install. |
| **Proven category demand** | Qendrix, Linguine, Vlok, Vozko, and AIReservations.ai validate restaurant voice-AI demand; our wedge is **privacy-first, web-embedded, India-optimized, MCP-integrated holds**. |

### Hypothesis

> Diners who want a quick hold will complete a voice reservation **2× faster** than a multi-field web form, and restaurants will see **fewer no-shows and miscommunication** because occasion, slot, timezone, and kitchen notes are captured consistently in one structured flow.

---

## 3. User Personas & Pain Points (with Anecdotes)

### Persona A: **Priya — The Spontaneous Diner**

| Attribute | Detail |
|-----------|--------|
| Age | 28 |
| Context | Works in Bandra; decides dinner plans at 6 PM |
| Goal | Secure a table for two tonight without creating another account |

**Pain point:** *"I found the restaurant on Instagram, clicked Reserve, and it wanted my email, phone, and credit card for a hold. I just wanted to know if 8:30 works."*

**Anecdote:** Priya abandoned the form twice last month at different restaurants. She would use a voice button on the site: *"Table for two, standard dining, tonight around 8:30 IST"* — and get a code in 45 seconds.

**How we help:** One-tap voice on the website; no PII; clear IST confirmation; reservation code to quote at the door.

---

### Persona B: **Rajesh — Restaurant Manager / Floor Captain**

| Attribute | Detail |
|-----------|--------|
| Age | 42 |
| Context | Runs a 90-seat Indian fine-dining room; 200+ reservation requests/week |
| Goal | Accurate pre-booking without pulling staff off the floor |

**Pain point:** *"My host writes reservations in a notebook. Kitchen prep for large groups and anniversaries is always last-minute because nobody updates the sheet until service starts."*

**Anecdote:** Last Valentine's Day, a "large group" booking was logged as "party of 4" because the host was rushed during the dinner rush. Kitchen was understaffed for the actual party of 8.

**How we help:** Structured occasion capture (Large Group 6+, Special Occasion, etc.) auto-appends to **Daily Reservation Log** in Google Sheets; calendar hold visible to the whole team instantly.

---

### Persona C: **Ananya — The Planner (Reschedule/Cancel)**

| Attribute | Detail |
|-----------|--------|
| Age | 35 |
| Context | Booked anniversary dinner; plans changed |
| Goal | Move reservation without calling and waiting on hold |

**Pain point:** *"I had the confirmation email but couldn't find a reschedule link. I called twice — no answer — and showed up anyway, embarrassed."*

**Anecdote:** She kept the reservation code screenshot. With our agent: *"I need to reschedule TABLE-B99 to Sunday 7 PM IST"* — agent validates code, offers slots, updates calendar and sheet.

**How we help:** Cancel/reschedule by reservation code only; no identity verification beyond code possession.

---

### Persona D: **Kitchen Lead — Deepak**

| Attribute | Detail |
|-----------|--------|
| Role | Head of kitchen |
| Goal | Morning prep list with occasion tags |

**Pain point:** *"I don't need names. I need to know: 3 anniversaries tonight, one outdoor patio large group at 8."*

**How we help:** Sheets row: `{date, occasion, slot, code}` — scannable, no PII, synced on every booking.

---

## 4. Market Landscape & Alternatives

### Direct Competitors (Voice / AI Reservation)

| Product | Model | Strengths | Gaps vs. Our Product |
|---------|-------|-----------|----------------------|
| **[Qendrix](https://www.qendrix.ai/)** | Full AI booking + TMS | Unified inbox, floor plans, guest intelligence, analytics | Heavy platform; collects guest profiles; not privacy-first code-only |
| **[Linguine](https://trylinguine.com/)** | AI phone host | Integrates with existing RMS; 50+ voices; multi-site | Phone-first; UK pricing (£150/location); not web-embedded voice widget |
| **[Vlok](https://vlok.ai/)** | AI phone + SMS confirm | Restaurant-trained; 24/7; captures guest details | Phone-centric; SMS/PII collection; not MCP/Sheets-native |
| **[Vozko](https://www.vozko.xyz/)** | Voice AI front desk | Google Calendar sync; menu FAQs; usage pricing | General front desk; allergy/menu advice risk; not code-only privacy model |
| **[AIReservations.ai](https://aireservations.ai/)** | GPT-4 voice platform | 95 languages; white-label; omnichannel | Enterprise pricing; broad vertical; not India TTS optimized |

### Traditional / Adjacent Alternatives

| Alternative | How diners book today | Limitation |
|-------------|----------------------|------------|
| **OpenTable / Resy / EazyDiner** | App or widget forms | Account friction; commission fees; no voice on owned site |
| **WhatsApp / phone** | Human or semi-automated | Unstructured; staff bottleneck; no automatic calendar/sheet sync |
| **Google Reserve / Maps** | Platform-mediated | Less control over occasion metadata and kitchen notes |
| **Walk-in only** | None | Lost revenue from planners who won't wait |

### Competitive Positioning

```
                    High operational integration
                              ▲
                              │
         Our Product ●        │     Qendrix / Linguine
    (Web voice + MCP +        │
     privacy-first code)      │
                              │
  ────────────────────────────┼────────────────────────────►
  Privacy-first / minimal PII │              Guest CRM / PII-heavy
                              │
                              │     OpenTable / Resy
                              │
                              ▼
                    Low integration (form-only)
```

**Our moat:** Web-embedded voice + **zero-PII code model** + **Gemini + Sarvam India stack** + **MCP writes to tools restaurants already use** (Calendar, Sheets).

---

## 5. Product Vision & Differentiation

### Vision Statement

> Every restaurant website should offer a 60-second voice reservation that feels like talking to a well-trained host — while giving the kitchen structured, PII-free prep data automatically.

### Key Differentiators

1. **Reservation Code, not identity** — `TABLE-B99` is the only credential.
2. **Occasion-aware routing** — Structured categories drive table type and kitchen prep.
3. **IST-native clarity** — Every time mention includes timezone and explicit date readback.
4. **Dual-channel web UX** — Voice *or* text chat in the same agent (accessibility + noisy environments).
5. **Ops automation via MCP** — No proprietary dashboard required for v1; managers live in Calendar + Sheets.
6. **Safety guardrails** — Refuses medical/nutritional allergy advice; escalates to staff message.

---

## 6. Goals & Success Metrics

### Business Goals

| # | Goal | Target (90 days post-launch) |
|---|------|------------------------------|
| G1 | Increase completed holds from owned web channel | +30% vs. baseline web form |
| G2 | Reduce host manual entry time | −60 min/day per location |
| G3 | Prove voice completion rate | ≥ 70% of started sessions → confirmed hold |
| G4 | Launch 3 pilot restaurant sites | 3 live tenants |

### User Goals

| User | Goal |
|------|------|
| Diner | Book in < 90 seconds; receive clear code + time in IST |
| Manager | Zero manual calendar/sheet entry for voice bookings |
| Kitchen | Reliable occasion tags in daily log by 4 PM |

### Success Metrics (KPIs)

| Metric | Definition | Target |
|--------|------------|--------|
| **Voice Completion Rate (VCR)** | Confirmed holds / voice sessions started | ≥ 70% |
| **Time-to-Code (TTC)** | Median seconds from session start to code issued | ≤ 90s |
| **Slot Offer Accuracy** | Correct slot offered on first attempt / total bookings | ≥ 85% |
| **MCP Write Success** | Calendar + Sheet writes succeed / confirmations | ≥ 99.5% |
| **Reschedule/Cancel Success** | Completed by code / attempted | ≥ 80% |
| **Abandon Rate** | Sessions ending before occasion or time collected | ≤ 25% |
| **Guardrail Trigger Rate** | Medical advice refusals / total sessions | Track (no target) |
| **NPS (diner, post-session)** | In-widget 1-question survey | ≥ 40 |

### North Star Metric

**Weekly Confirmed Holds via Voice (WCHV)** — confirmed reservations with valid code and successful MCP writes.

---

## 7. Technical Architecture

### High-Level System Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     Restaurant Web Application                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────────┐ │
│  │ Landing /    │  │ Voice Chat   │  │ Text Chat (fallback)     │ │
│  │ Menu / Info  │  │ Widget       │  │ Same agent backend       │ │
│  └──────┬───────┘  └──────┬───────┘  └────────────┬─────────────┘ │
└─────────┼─────────────────┼───────────────────────┼───────────────┘
          │                 │ WebSocket / SSE       │
          ▼                 ▼                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Voice Agent Orchestrator                      │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │ Session     │  │ Intent      │  │ Slot / Inventory        │  │
│  │ State Mgmt  │  │ Router      │  │ Service (mock → live)   │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │ Code Gen    │  │ MCP Client  │  │ Guardrails / Policy     │  │
│  │ TABLE-XXX   │  │ Calendar +  │  │ Layer                   │  │
│  └─────────────┘  │ Sheets      │  └─────────────────────────┘  │
│                   └─────────────┘                                │
└─────────┬─────────────────┬───────────────────────┬─────────────┘
          │                 │                       │
          ▼                 ▼                       ▼
   ┌──────────────┐  ┌──────────────┐        ┌──────────────┐
   │ Gemini 2.5   │  │ Sarvam TTS   │        │ Google       │
   │ Flash Lite   │  │ Bulbul v3    │        │ Calendar +   │
   │ STT + LLM    │  │ WebSocket    │        │ Sheets (MCP) │
   └──────────────┘  └──────────────┘        └──────────────┘
```

### AI Pipeline

#### STT — Gemini 2.5 Flash Lite

- **Input:** Browser-captured audio chunks (WebRTC / MediaRecorder → PCM or WebM).
- **Processing:** Audio sent to Gemini `generateContent` with transcription prompt.
- **Note:** Gemini 2.5 Flash Lite supports multimodal audio input but **does not support Gemini Live API**. For interactive voice, implement **chunked/streaming STT** (e.g., 1–3 second windows with VAD) or hybrid with Google Cloud Speech-to-Text for sub-100ms partials in a later phase.
- **Output:** Transcript text fed to dialog manager.

#### LLM — Gemini 2.5 Flash Lite

- **Role:** Intent classification, slot filling, response generation, tool-call orchestration.
- **Context:** System prompt with restaurant config, occasion enum, policies, current session state.
- **Tool use:** Structured function calls → MCP calendar/sheet operations, inventory lookup, code generation.

#### TTS — Sarvam Streaming (Bulbul v3)

- **Protocol:** WebSocket (`/text-to-speech/ws`) for sub-250ms first-byte latency.
- **Config:** Language (English/Hindi/Hinglish), speaker voice, pace 0.8–1.0 for clarity.
- **Output:** Streamed audio to browser Web Audio API for playback.

### Web Application Components

| Component | Responsibility |
|-----------|----------------|
| **Marketing site shell** | Restaurant branding, hours, location, "Reserve a Table" CTA |
| **Chat widget** | Floating button → expandable panel with mic + text input |
| **Session UI** | Live transcript, agent speaking indicator, confirmation card with code |
| **Admin config (v1 minimal)** | Occasion list, mock inventory, Calendar/Sheet IDs, timezone |

### Data Model (Session + Reservation)

```typescript
Reservation {
  code: string;           // "TABLE-B99"
  occasion: OccasionType;
  date: string;           // ISO date
  time: string;           // HH:mm
  timezone: "Asia/Kolkata";
  status: "tentative_hold" | "cancelled" | "rescheduled";
  calendarEventId?: string;
  sheetRowId?: number;
  createdAt: timestamp;
  expiresAt: timestamp;   // +15 min hold messaging (informational)
}

SessionState {
  sessionId: string;
  intent: Intent;
  slots: { occasion?, date?, time?, code? };
  turnCount: number;
  lastAgentMessage: string;
}
```

---

## 8. Features & Functional Requirements

### 8.1 Web Application — Must Have (P0)

| ID | Feature | Description | Acceptance Criteria |
|----|---------|-------------|---------------------|
| F-W1 | Voice chat widget | Embeddable widget on restaurant site | Mic permission flow; works Chrome/Safari mobile |
| F-W2 | Text chat fallback | Same agent via typed messages | Identical intents and outcomes as voice |
| F-W3 | Live transcript | Show user + agent messages | Accessible; scrollable history |
| F-W4 | Confirmation card | Visual summary post-booking | Shows code, date, time, IST, occasion |
| F-W5 | Session persistence | Resume within 30 min | State stored server-side by session ID |
| F-W6 | Error states | Network/API failure UX | Retry + "type instead" fallback |

### 8.2 Voice Agent — Must Have (P0)

| ID | Feature | Description | Acceptance Criteria |
|----|---------|-------------|---------------------|
| F-V1 | Greeting | Brand-aware welcome | Offers help booking, checking, changing, canceling |
| F-V2 | Occasion capture | 5 occasion types | Standard, Large Group 6+, Outdoor/Patio, Special Occasion, Bar/Lounge |
| F-V3 | Date/time collection | Natural language parsing | Normalizes to IST; clarifies ambiguity |
| F-V4 | Slot offering | Primary + 2 alternates | Exact match or 2 nearest available (mock inventory) |
| F-V5 | Confirmation readback | Explicit recap | Repeats date, time, IST, occasion, code |
| F-V6 | Code generation | Unique `TABLE-XXX` | Collision-checked; alphanumeric |
| F-V7 | Calendar hold | MCP create event | Title: `Dining Hold — {Occasion} — {Code}` |
| F-V8 | Sheet append | MCP write row | `{date, occasion, slot, code}` to Daily Reservation Log |
| F-V9 | 15-minute hold message | Spoken + displayed | "We will hold your table for 15 minutes after your reservation time" |
| F-V10 | Cancel by code | Lookup + cancel | Removes/updates calendar; marks sheet row cancelled |
| F-V11 | Reschedule by code | Lookup + new slot | Updates calendar + sheet |
| F-V12 | Check availability | Query without booking | Returns available slots for date/occasion |
| F-V13 | Overflow handling | No matching slots | Clear message + offer another day |
| F-V14 | Medical advice refusal | Policy guardrail | Declines severe allergy/medical questions; suggests speaking to staff |

### 8.3 Should Have (P1)

| ID | Feature | Description |
|----|---------|-------------|
| F-P1 | Multi-language | Hindi / Hinglish via Sarvam + Gemini |
| F-P2 | QR deep link | `restaurant.com/reserve?voice=1` auto-opens widget |
| F-P3 | Manager email digest | Daily summary from Sheet (no diner PII) |
| F-P4 | Analytics dashboard | VCR, TTC, intent breakdown |
| F-P5 | Occasion-based inventory rules | Large group → longer slot blocks |

### 8.4 Could Have (P2)

| ID | Feature | Description |
|----|---------|-------------|
| F-C1 | Real-time inventory sync | POS / RMS integration |
| F-C2 | Gemini Live API upgrade | Lower STT latency path |
| F-C3 | White-label multi-tenant | SaaS for restaurant groups |
| F-C4 | Printed code QR on confirmation card | Scan at host stand |

---

## 9. Conversation Design & Intents

### Intent Catalog (5)

| Intent | Trigger Examples | Required Slots | Actions |
|--------|-----------------|----------------|---------|
| `book_new` | "I'd like a table", "Book for tonight" | occasion, date, time | Offer slots → confirm → code + MCP |
| `check_availability` | "Do you have anything Saturday?", "What's free at 8?" | date, (time), (occasion) | Query inventory → speak slots |
| `reschedule_reservation` | "Move my booking TABLE-B99", "Change my reservation" | code, new_date, new_time | Validate code → offer slots → update MCP |
| `cancel_reservation` | "Cancel TABLE-B99" | code | Validate → cancel calendar → update sheet |
| `general_inquiry` | "Are you open?", "Where are you located?" | — | Answer from FAQ; redirect to book if appropriate |

> **Note:** `general_inquiry` is the fifth intent — handles hours, location, parking, and policy questions without collecting PII. Medical/nutritional queries are refused within this intent.

### Dining Occasion Enum

| Value | Label | Notes |
|-------|-------|-------|
| `standard_dining` | Standard Dining | Default; 2–5 guests implied |
| `large_group` | Large Group (6+) | May affect slot length in inventory rules |
| `outdoor_patio` | Outdoor / Patio | Subset of inventory |
| `special_occasion` | Special Occasion / Anniversary | Kitchen note flag |
| `bar_lounge` | Bar / Lounge | Bar seating inventory pool |

### Happy-Path Dialog Flow (`book_new`)

```
Agent:  "Welcome to [Restaurant Name]! I can help you book a table,
         check availability, or change an existing reservation.
         How can I help you today?"

User:   "I'd like to book a table for our anniversary."

Agent:  "Wonderful — I'll mark this as a Special Occasion.
         What day and time work for you? Please note all times
         are in Indian Standard Time, IST."

User:   "This Friday at 8 PM."

Agent:  [Checks inventory]
        "I have Friday, May 30th at 8:00 PM IST available for your
         Special Occasion. Shall I confirm that?"

User:   "Yes."

Agent:  [Generates TABLE-B99, MCP calendar + sheet]
        "You're confirmed! Your reservation code is TABLE-B99.
         Special Occasion on Friday, May 30th at 8:00 PM IST.
         Please share this code when you arrive.
         We'll hold your table for 15 minutes past your reservation time.
         Have a wonderful day!"
```

### Slot-Offer Logic

```
Input: preferred_date, preferred_time, occasion
1. Query mock inventory for occasion-compatible slots on preferred_date
2. IF exact match available → offer exact slot
3. ELSE IF nearby slots exist → offer up to 2 closest by time distance
4. ELSE → "No tables available near that time on [date]. Would another day work?"
5. On user rejection → re-offer alternates or collect new date
```

### Mock Inventory Schema (Phase 1)

```json
{
  "2026-05-30": {
    "standard_dining": ["18:00", "18:30", "19:00", "20:00", "20:30", "21:00"],
    "large_group": ["19:00", "20:00"],
    "outdoor_patio": ["18:30", "19:30", "20:30"],
    "special_occasion": ["19:00", "20:00", "21:00"],
    "bar_lounge": ["17:00", "18:00", "19:00", "20:00", "21:00", "22:00"]
  }
}
```

---

## 10. Integrations (MCP)

### Google Calendar MCP

| Operation | Trigger | Event Template |
|-----------|---------|----------------|
| **Create hold** | `book_new` confirmed | Title: `Dining Hold — {Occasion Label} — {Code}` |
| **Update hold** | `reschedule_reservation` | Update start/end time |
| **Delete hold** | `cancel_reservation` | Remove or mark cancelled |

**Event fields:**
- Start/end: slot time ± default duration (e.g., 90 min standard, 120 min large group)
- Description: `Code: {code} | Occasion: {occasion} | No PII`
- Timezone: `Asia/Kolkata`

### Google Sheets MCP — "Daily Reservation Log"

| Column | Example |
|--------|---------|
| Date | 2026-05-30 |
| Occasion | Special Occasion / Anniversary |
| Slot | 20:00 IST |
| Code | TABLE-B99 |
| Status | confirmed / cancelled / rescheduled |
| Timestamp | 2026-05-26T14:32:00+05:30 |

**Append on confirm;** update row status on cancel/reschedule.

### MCP Failure Handling

- If Calendar succeeds but Sheet fails → retry Sheet 3×; log alert; still give user code (event exists).
- If Calendar fails → do **not** issue code; apologize and offer retry or alternate channel.
- Idempotency key: `{code}` prevents duplicate events on retry.

---

## 11. Privacy, Compliance & Guardrails

### Privacy-First Policy

| Rule | Implementation |
|------|----------------|
| No phone numbers | Agent never asks; NLP strips if volunteered |
| No email | Same |
| No full names | Same; "anniversary" is occasion, not identity |
| Code as identifier | All post-booking ops use `TABLE-XXX` only |
| Minimal retention | Session transcripts deleted after 24h (configurable) |
| No payment data | Out of scope v1 |

### Content Guardrails

**Refuse:**
- "Is this dish safe for my severe peanut allergy?"
- "I'm diabetic — what should I order?"
- Medical, nutritional, or diagnosis advice

**Approved response pattern:**
> "I'm not able to provide medical or nutritional advice. For allergy or dietary concerns, please speak with our staff when you arrive — they'll be happy to help. I can still help you book a table."

### Clarity Requirements

- Always say **IST** when stating times.
- On confirmation, repeat: **weekday, date, month, time, timezone, occasion, code**.
- On ambiguity ("this Friday" at 11 PM session on Tuesday), confirm exact calendar date.

---

## 12. Edge Cases & Failure Modes

### Conversation Edge Cases

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| E1 | User says "tomorrow" near midnight IST | Resolve to correct calendar date; confirm aloud |
| E2 | User gives time without AM/PM ("8") | Ask: "8:00 AM or 8:00 PM IST?" |
| E3 | User wants 6 guests but selects Standard Dining | Clarify: "For 6 or more, I'll mark this as Large Group — is that okay?" |
| E4 | No slots on requested day | "No availability near that time on [date]. Would you like another day?" |
| E5 | User rejects both alternate slots | Ask for new time or new date |
| E6 | Invalid / unknown reservation code | "I couldn't find that code. Please check and try again." |
| E7 | Cancel code already cancelled | "This reservation is already cancelled." |
| E8 | User provides phone number unprompted | Do not store; acknowledge booking continues without it |
| E9 | Background noise / empty STT | "I didn't catch that — could you repeat?" |
| E10 | User switches intent mid-flow | "I'll help you cancel instead" — reset slots, preserve session |
| E11 | User asks menu/allergy safety | Refusal + offer booking help |
| E12 | Double booking same code | Idempotent — return existing reservation details |
| E13 | User speaks Hindi/Hinglish | Process in language; respond in kind (P1) |
| E14 | Slot taken between offer and confirm | Re-check inventory; offer new alternates |
| E15 | Restaurant closed on requested day | Inform closed; suggest next open day |

### Technical Edge Cases

| # | Scenario | Mitigation |
|---|----------|------------|
| T1 | Gemini STT latency > 3s | Show "listening..." UI; allow text fallback |
| T2 | Sarvam WS disconnect | Reconnect; replay last sentence |
| T3 | MCP auth token expired | Background refresh; single retry |
| T4 | Calendar API rate limit | Exponential backoff; queue write |
| T5 | Code collision | Regenerate with new suffix |
| T6 | Browser mic denied | Auto-switch to text chat |
| T7 | Concurrent reschedule of same code | Optimistic lock on reservation record |

---

## 13. Non-Functional Requirements

| Category | Requirement |
|----------|-------------|
| **Latency** | End-to-end turn < 3s (P0); < 2s (P1 with streaming optimizations) |
| **Availability** | 99.5% uptime for agent API |
| **Concurrency** | 50 simultaneous sessions per restaurant (P0) |
| **Accessibility** | WCAG 2.1 AA for widget; keyboard + text fallback |
| **Security** | HTTPS only; API keys server-side; CSP on widget |
| **Browser support** | Chrome 100+, Safari 15+, Firefox 100+, mobile Safari/Chrome |
| **Observability** | Structured logs, intent/slot metrics, MCP success tracing |
| **Cost guardrails** | Session turn cap (e.g., 25 turns); alert if Gemini/Sarvam spend spikes |

---

## 14. Phased Implementation Plan

### Phase 0 — Foundation (Weeks 1–2)

**Goal:** Prove technical loop in dev environment.

| Deliverable | Details |
|-------------|---------|
| Repo scaffold | Next.js web app + agent API service |
| Gemini integration | STT chunk pipeline + LLM dialog with structured outputs |
| Sarvam TTS | WebSocket streaming to browser |
| Mock inventory | Static JSON slot service |
| Code generator | `TABLE-{A-Z0-9}{2-3}` with uniqueness check |

**Exit criteria:** Developer can complete a voice booking end-to-end in staging without MCP.

---

### Phase 1 — Core Booking MVP (Weeks 3–5)

**Goal:** Full `book_new` + `check_availability` with MCP writes.

| Deliverable | Details |
|-------------|---------|
| Chat widget (voice + text) | Embeddable component |
| Intent router | 5 intents with slot filling |
| Occasion flow | All 5 occasion types |
| Slot offer logic | Exact + 2 alternates + overflow |
| Google Calendar MCP | Create hold on confirm |
| Google Sheets MCP | Append to Daily Reservation Log |
| Confirmation UX | Code card + IST readback |
| Guardrails v1 | Medical advice refusal |

**Exit criteria:** Pilot restaurant completes 10 test bookings with calendar + sheet populated correctly.

---

### Phase 2 — Lifecycle Management (Weeks 6–7)

**Goal:** Cancel, reschedule, and production hardening.

| Deliverable | Details |
|-------------|---------|
| `cancel_reservation` | Code lookup + calendar delete + sheet status |
| `reschedule_reservation` | Code lookup + slot re-offer + MCP update |
| `general_inquiry` | FAQ knowledge base (hours, location, parking) |
| Error handling | All E1–E15 edge cases covered |
| Analytics events | VCR, TTC, intent funnel |
| Load testing | 50 concurrent sessions |

**Exit criteria:** Cancel/reschedule E2E tests pass; edge case test suite green.

---

### Phase 3 — Pilot Launch (Weeks 8–10)

**Goal:** 3 restaurant pilots live on owned websites.

| Deliverable | Details |
|-------------|---------|
| Per-tenant config | Branding, hours, inventory, MCP credentials |
| Admin onboarding doc | Manager setup guide (Calendar + Sheet) |
| Monitoring + alerts | MCP failure paging |
| Diner feedback widget | 1-question post-session NPS |
| Hindi/Hinglish support (P1) | Sarvam voice + prompt tuning |

**Exit criteria:** 3 pilots live; WCHV ≥ 20/week aggregate; VCR ≥ 60%.

---

### Phase 4 — Scale & Monetize (Weeks 11–16)

**Goal:** Productize for broader GTM.

| Deliverable | Details |
|-------------|---------|
| Multi-tenant SaaS | Tenant isolation, billing |
| Live inventory connector | RMS API or manager UI |
| Manager dashboard | Read-only reservation view from Sheet/Calendar |
| Gemini Live / STT upgrade | Latency reduction |
| White-label embed SDK | `<script>` one-liner for any site |

**Exit criteria:** 10 paying locations; VCR ≥ 70%; MCP success ≥ 99.5%.

---

### Implementation Timeline (Gantt Overview)

```
Week:  1   2   3   4   5   6   7   8   9  10  11  12  13  14  15  16
       ├─── Phase 0 ───┤
                       ├────── Phase 1 MVP ──────┤
                                               ├── Phase 2 ──┤
                                                             ├─ Phase 3 ─┤
                                                                           ├── Phase 4 ──►
```

---

## 15. Go-To-Market (GTM) Plan

### Target Market (Initial)

| Segment | Characteristics | Why first |
|---------|-----------------|-----------|
| **Independent fine-dining (India metros)** | 60–120 seats; high call volume; uses Google Workspace | Already on Calendar/Sheets; feel pain of manual entry |
| **Multi-concept groups (2–5 outlets)** | Shared ops team; brand-conscious | One integration → multiple sites |
| **Experience-led venues** | Anniversaries, patio, large groups | Occasion flow is differentiated |

**Geography:** Mumbai, Bangalore, Delhi NCR (IST-native; Sarvam language advantage).

### Value Proposition by Audience

| Audience | Message |
|----------|---------|
| **Restaurant owner** | "Never miss a web booking again — voice AI fills your calendar and kitchen sheet automatically." |
| **Manager** | "No more notebook-to-Excel at 5 PM. Every reservation tag hits your Daily Log instantly." |
| **Diner** | "Book in 60 seconds. No account. Just get your code." |

### Pricing Model (Proposed)

| Tier | Price | Includes |
|------|-------|----------|
| **Pilot** | Free 60 days | 1 location, voice + text, MCP setup support |
| **Starter** | ₹4,999/mo | 1 location, 500 voice sessions/mo |
| **Growth** | ₹9,999/mo | 3 locations, 2,000 sessions, analytics |
| **Enterprise** | Custom | Multi-location, RMS integration, SLA |

*Usage overage:* ₹8/voice session. COGS target: < ₹3/session (Gemini + Sarvam at scale).

### GTM Channels

| Channel | Tactic | KPI |
|---------|--------|-----|
| **Direct outreach** | LinkedIn + warm intros to 50 Mumbai/Bangalore GMs | 10 demos/month |
| **Restaurant WhatsApp groups** | Manager community partnerships | 3 pilot referrals |
| **Google Workspace partners** | Co-market with Calendar/Sheets workflow | 2 integration partnerships |
| **Demo site** | `demo.restaurant-voice.app` — try booking without PII | Demo → pilot conversion ≥ 20% |
| **Content SEO** | "AI table reservation India", "voice booking restaurant" | 500 organic visits/mo by M6 |
| **QR on physical menus** | "Book your next visit — scan to talk" | Track `?source=menu_qr` |

### Launch Sequence

1. **Private alpha (Week 8):** 1 friendly restaurant; staff shadowing.
2. **Closed beta (Week 9–10):** 3 pilots; daily standup with managers.
3. **Public launch (Week 12):** Demo site + Starter tier; case study from best pilot.
4. **Expand (Month 4+):** Paid ads to restaurant owners; referral program (1 month free per referral).

### Sales Enablement

- **2-minute demo video:** Voice book → code → Calendar/Sheet appear.
- **ROI one-pager:** "43% missed calls × avg cover ₹2,000 × conversion rate."
- **Setup checklist:** Google Calendar ID, Sheet template, occasion config, embed snippet.

### Success Criteria for GTM

| Milestone | Timeline |
|-----------|----------|
| 3 pilot LOIs signed | Week 6 |
| 3 pilots live | Week 10 |
| 1 paid customer | Week 14 |
| 10 paid locations | Month 6 |
| Case study published | Week 12 |

---

## 16. Open Questions & Risks

### Open Questions

| # | Question | Owner | Decision by |
|---|----------|-------|-------------|
| OQ1 | Chunked Gemini STT vs. Cloud STT for latency? | Engineering | Phase 0 exit |
| OQ2 | Default table duration by occasion? | Product + Pilot GM | Phase 1 |
| OQ3 | Code expiration policy (same-day only)? | Product | Phase 2 |
| OQ4 | Who owns MCP OAuth — us or restaurant? | Engineering | Phase 1 |
| OQ5 | Hindi-first or English-first default voice? | Product + GTM | Phase 3 |

### Risks & Mitigations

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| Gemini Flash Lite STT latency too high for natural conversation | High | Medium | Hybrid STT; text fallback; Phase 4 Live API |
| Sarvam outage | High | Low | Cache last agent message; text-only degrade mode |
| Managers don't adopt Calendar/Sheets MCP | Medium | Medium | White-glove onboarding; pre-built Sheet template |
| Diners forget code | Medium | High | Large confirmation card; optional "screenshot this" prompt (no SMS — no PII) |
| Competitor phone-first incumbents | Medium | High | Differentiate on web embed + privacy + India voice |
| Medical advice liability | High | Low | Hard-coded refusal templates; log refusals |

---

## 17. Appendix

### A. Reservation Code Format

- Pattern: `TABLE-{A-Z}[A-Z0-9]{2}` (e.g., `TABLE-B99`, `TABLE-K4M`)
- Exclude ambiguous chars: `O/0`, `I/1/L` optional
- Namespace per restaurant tenant in multi-tenant Phase 4

### B. Sample Google Calendar Event

```
Title:    Dining Hold — Special Occasion — TABLE-B99
Start:    2026-05-30T20:00:00+05:30
End:      2026-05-30T21:30:00+05:30
Timezone: Asia/Kolkata
Description:
  Reservation Code: TABLE-B99
  Occasion: Special Occasion / Anniversary
  Privacy: No guest PII collected
```

### C. Sample Sheet Row

| Date | Occasion | Slot | Code | Status | Created At |
|------|----------|------|------|--------|------------|
| 2026-05-30 | Special Occasion / Anniversary | 20:00 IST | TABLE-B99 | confirmed | 2026-05-26 14:32 IST |

### D. Environment Variables

```
GEMINI_API_KEY=
SARVAM_API_KEY=
GOOGLE_CALENDAR_MCP_URL=
GOOGLE_SHEETS_MCP_URL=
RESTAURANT_TIMEZONE=Asia/Kolkata
RESTAURANT_NAME=
MOCK_INVENTORY_PATH=
```

### E. Out of Scope (v1)

- Payment / deposit collection
- Waitlist management
- SMS/email confirmations (no PII)
- Guest CRM / repeat visitor profiles
- Menu ordering
- Table/floor plan visualization
- Multi-restaurant search

### F. References

- [Gemini 2.5 Flash Lite — Google Cloud](https://cloud.google.com/vertex-ai/generative-ai/docs/models/gemini/2-5-flash-lite)
- [Gemini Audio Understanding](https://ai.google.dev/gemini-api/docs/audio)
- [Sarvam TTS Streaming API](https://docs.sarvam.ai/api-reference-docs/text-to-speech/stream)
- Competitive: [Qendrix](https://www.qendrix.ai/), [Linguine](https://trylinguine.com/), [Vlok](https://vlok.ai/), [Vozko](https://www.vozko.xyz/)

---

*Document end. For questions or amendments, contact Product.*
