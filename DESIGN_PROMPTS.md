# Design Prompts — Saffron Table Voice Reservation

**Version:** 1.0  
**Date:** May 26, 2026  
**Companion docs:** `DESIGN.md` (import into Google Stitch first), `PRD.md`

This file contains **copy-paste prompts** for two design tools:

1. **[Google Stitch](#google-stitch-prompts)** — short, directive prompts optimized for Stitch's UI generator. Always attach or reference `DESIGN.md` before generating. All prompts assume the **Saffron Table** brand: premium Indian fine-dining, privacy-first voice reservation, Warm Ivory / Espresso / Saffron Gold palette, Cormorant Garamond + DM Sans typography.

2. **[Claude Design](#claude-design-prompts)** — richer, screen-by-screen briefs for Claude's design capabilities (artifacts, mockups, or design exploration).

---

## How to Use

### Google Stitch workflow

1. Create a new Stitch project named **Saffron Table — Voice Reservation**.
2. Import or paste the full contents of `DESIGN.md` into the project's design system.
3. Run prompts **in order** (S01 → S15) for consistency, or cherry-pick by screen ID.
4. After each generation, refine with follow-ups: *"Apply Saffron Gold to the CTA"* / *"Use Cormorant Garamond for the hero headline per DESIGN.md"*.
5. Export updated `DESIGN.md` from Stitch if tokens drift.

### Claude Design workflow

1. Start a new design conversation.
2. Paste the **[Master Context Prompt](#master-context-prompt-claude)** first.
3. Paste individual **[Claude screen prompts](#claude-design-prompts)** one at a time, or batch related screens (e.g., all widget states).
4. Ask Claude to output high-fidelity mockups, component specs, or HTML/CSS aligned to `DESIGN.md` tokens.

---

## Global Style Reference (Both Tools)

| Token | Value |
|-------|-------|
| Page background | Warm Ivory `#FAF7F2` |
| Dark sections / widget header | Espresso `#1C1612` |
| Primary accent / CTA | Saffron Gold `#C8956C` |
| Secondary accent | Teal Smoke `#2D4A47` |
| Voice active | Amber Pulse `#E8A849` |
| Success | Sage Confirm `#5C7A65` |
| Error | Muted Rose `#B85C5C` |
| Display font | Cormorant Garamond |
| UI font | DM Sans |
| Code font | DM Mono |
| Restaurant name | Saffron Table |
| Product | Voice + text chat widget for table reservation; no PII; reservation code `TABLE-B99` |

---

# Google Stitch Prompts

> **Stitch prompt format:** One opening sentence → 4–6 structure bullets → 3–6 style cues → constraints. Keep each prompt under ~200 words. Reference `@DESIGN.md` at the top of every prompt.

---

### S01 — Homepage Hero (Desktop)

```
@DESIGN.md Design the desktop homepage hero for "Saffron Table", a premium Indian fine-dining restaurant with a voice reservation widget.

- Full-bleed hero: candlelit dining room photo with Espresso gradient overlay (50% opacity, bottom-heavy)
- Left-aligned content block: restaurant name in Cormorant Garamond display-xl, tagline "Contemporary Indian fine dining in Mumbai"
- Primary CTA button "Reserve by Voice" (Saffron Gold, Pure Linen text, 8px radius)
- Secondary ghost link "View Menu" below CTA
- Sticky nav above: Warm Ivory 95% blur, logo left, nav links center, "Reserve a Table" button right
- Subtle scroll cue chevron at bottom center

Style: Warm Ivory and Espresso palette, editorial luxury, generous whitespace, no tech-blue or purple gradients.
Constraints: Desktop 1440px wide, 12-column grid, max content width 1200px. No booking form fields on hero.
```

---

### S02 — Homepage Hero (Mobile)

```
@DESIGN.md Design the mobile homepage hero for Saffron Table restaurant voice reservation app.

- Stacked layout: hamburger nav, centered logo, full-width hero image with Espresso overlay
- Headline Cormorant Garamond 36px: "Reserve in 60 seconds"
- Subtext DM Sans body-md Warm Gray: "Speak to book. No account. No phone number."
- Full-width primary CTA "Reserve by Voice" sticky above FAB area
- Collapsed voice FAB bottom-right: Saffron Gold circle 52px with mic icon
- Bottom safe-area padding for iOS

Style: Warm hospitality, premium Indian dining, Warm Ivory background sections below fold.
Constraints: 390px width iPhone frame. Touch targets 44px minimum. No horizontal scroll.
```

---

### S03 — Value Props Section

```
@DESIGN.md Design a three-column value proposition section for the Saffron Table marketing page.

- Section title Cormorant Garamond display-lg centered: "Book the way guests prefer"
- Three Pure Linen cards on Warm Ivory background with Sand Line border, 12px radius, soft shadow
- Card 1: clock icon — "60-second voice booking" — short body copy
- Card 2: shield icon — "No phone or email required" — privacy-first messaging
- Card 3: ticket icon — "Your code at the door" — TABLE-B99 example in DM Mono Code Gold
- 80px vertical section padding desktop

Style: Refined, calm, DM Sans body text Charcoal Ink, icons thin stroke Teal Smoke.
Constraints: Desktop 1200px max-width. Mobile stacks to single column. No stock photos inside cards.
```

---

### S04 — Dining Occasions Gallery

```
@DESIGN.md Design the "Choose your occasion" section showing five dining types for Saffron Table.

- Parchment background full-width band
- Title: "Every visit is an occasion" in Cormorant Garamond
- Five horizontal occasion pills/cards: Standard Dining, Large Group 6+, Outdoor/Patio, Special Occasion, Bar/Lounge
- Each card: subtle line icon, occasion name label-md, one-line description body-sm Warm Gray
- Selected state preview: Saffron Gold border, 15% gold tint background

Style: Elegant chips, not checkbox forms. Saffron Gold accent on selection.
Constraints: Mobile horizontal scroll for chips. Desktop five cards in a row with equal width.
```

---

### S05 — Hours & Location Band

```
@DESIGN.md Design hours and location section for Saffron Table restaurant website footer area.

- Two-column layout on Warm Ivory: left = hours table (DM Sans), right = embedded map placeholder in Sand Line bordered card
- Hours headline Cormorant Garamond display-md
- Address, landmark, IST timezone note in body-md
- Small Teal Smoke text link "Get directions"
- Transition into Espresso footer below

Style: Clean informational layout, no forms, Warm Gray secondary text.
Constraints: Desktop 2-column; mobile stacked. Map placeholder gray with pin icon only.
```

---

### S06 — Voice Widget Collapsed (FAB)

```
@DESIGN.md Design the collapsed voice reservation FAB for Saffron Table website.

- Fixed bottom-right floating action button, 56px circle, Saffron Gold background
- White thin-stroke microphone icon centered
- Optional soft shadow widget elevation
- Tooltip on hover desktop: "Reserve by voice" in DM Sans body-sm on Espresso pill
- Z-index above page content, 24px from viewport edges

Style: Minimal, premium, not chatbot-green. No notification badge dot.
Constraints: Show on desktop 1440px and mobile 390px variants side by side or as two frames.
```

---

### S07 — Voice Widget Expanded — Welcome (Desktop)

```
@DESIGN.md Design the expanded desktop voice chat widget for Saffron Table table reservation.

- Panel 400x560px bottom-right, Pure Linen body, 16px radius, Sand Line border, widget shadow
- Header 56px Espresso: "Saffron Table" Cormorant Garamond display-md Mist White, close X right
- Body: single agent bubble on Parchment — welcome message offering book, check availability, reschedule, cancel
- Teal Smoke privacy badge centered: "No phone or email needed"
- Footer: large centered mic button 64px Saffron Gold circle, "Type instead" link left Warm Gray

Style: Calm host tone, not Intercom-style blue chat. Charcoal Ink agent text.
Constraints: No message input visible yet except "Type instead" hint. Empty transcript except welcome.
```

---

### S08 — Voice Widget — Listening State

```
@DESIGN.md Design the listening state inside Saffron Table voice reservation widget.

- Same widget shell as welcome state with Espresso header
- Center of body: 80px listening ring — Amber Pulse 2px stroke, Amber Soft outer glow
- Animated waveform 5 bars below ring in Amber Pulse
- Status text DM Sans body-md Warm Gray: "Listening…"
- User partial transcript ghost text fading in at bottom of body
- Mic button active with pulsing ring

Style: Subtle motion implied, warm not neon. Parchment background in body area.
Constraints: Mobile bottom-sheet variant 390px wide. No headset icons.
```

---

### S09 — Voice Widget — Agent Speaking

```
@DESIGN.md Design agent-speaking state in Saffron Table voice chat widget.

- Espresso header with three animated dots Mist White (speaking indicator)
- Transcript shows agent bubble: "I have Friday, May 30th at 8:00 PM IST available for your Special Occasion. Shall I confirm?"
- Previous user bubble right-aligned Espresso background Mist White text
- Mic button dimmed/disabled while agent speaks
- Small body-sm timestamp Warm Gray

Style: Conversation UI per DESIGN.md bubble radii. Editorial calm pacing.
Constraints: Desktop widget 400px. Show at least 2 turns of dialogue. IST visible in agent message.
```

---

### S10 — Occasion & Slot Selection UI

```
@DESIGN.md Design occasion chips and time slot offer UI inside Saffron Table voice widget.

- Agent message asking occasion type above
- Row of five scrollable occasion pills: one selected (Special Occasion) with Saffron Gold border
- Below: three slot cards stacked — primary slot highlighted Sage Light border "8:00 PM IST — Available", two alternates "7:30 PM" and "8:30 PM" on Pure Linen Sand Line border
- Each slot card tappable with chevron
- Footer mic still visible

Style: Chips not dropdowns. Slot cards feel like elegant menu cards not calendar grid.
Constraints: Mobile horizontal chip scroll. Clear IST on every slot label.
```

---

### S11 — Confirmation Card (Success)

```
@DESIGN.md Design the reservation confirmation success state for Saffron Table voice widget.

- Sage Light 4px top strip on confirmation card inside widget
- Sage Confirm checkmark icon + "You're confirmed" Cormorant Garamond display-md
- Reservation code TABLE-B99 in DM Mono code-lg Code Gold on Code Background pill, centered
- Details: Special Occasion · Friday, May 30 · 8:00 PM IST in body-md
- body-sm Warm Gray: "We'll hold your table for 15 minutes past your reservation time"
- Hint: "Screenshot this code for your visit" with subtle camera icon
- Optional "Book another" ghost button

Style: Celebratory but restrained — no confetti. Sage and gold palette.
Constraints: Code is hero element. All times show IST. No email/SMS confirmation UI.
```

---

### S12 — No Availability / Overflow

```
@DESIGN.md Design the no-availability empty state inside Saffron Table voice widget.

- Agent bubble: "No tables available near that time on Saturday. Would another day work?"
- Rose Light banner optional with Muted Rose icon — informational not alarming
- Two suggested alternate date chips: "Sunday, May 31" and "Monday, June 1" as tappable Parchment pills
- Secondary button "Try a different time" Teal Smoke outline
- Mic active in footer for voice reply

Style: Helpful tone, not error-red wall. Warm Gray helper text.
Constraints: No calendar grid picker — conversational chips only.
```

---

### S13 — Text Chat Mode

```
@DESIGN.md Design text chat fallback mode for Saffron Table reservation widget.

- Same widget shell Espresso header
- Scrollable transcript: agent left Parchment bubbles, user right Espresso bubbles
- Bottom input bar: Pure Linen field Sand Line border, placeholder "Type your message…", send icon Saffron Gold
- Toggle link in header or footer: "Switch to voice" with mic icon
- Privacy badge remains visible above input

Style: DM Sans body-md messages. Clean iMessage-like alignment without blue bubbles.
Constraints: Desktop and mobile variants. Keyboard open on mobile — input sticks above keyboard.
```

---

### S14 — Error / Connection Lost

```
@DESIGN.md Design connection error state for Saffron Table voice reservation widget.

- Rose Light banner inside widget body with Muted Rose warning icon
- Headline body-md Charcoal Ink: "Connection lost"
- Helper text: "Check your network and try again, or type instead."
- Primary retry button Saffron Gold + secondary "Type instead" Teal Smoke outline
- Transcript grayed behind banner at 50% opacity

Style: Calm recovery UX, not modal alert. Maintains widget frame.
Constraints: Mobile bottom sheet. One clear primary action.
```

---

### S15 — Mic Permission Modal (Mobile)

```
@DESIGN.md Design mobile microphone permission pre-prompt modal for Saffron Table voice booking.

- Centered modal over dimmed homepage Warm Ivory 60% scrim
- Pure Linen card 12px radius, 320px wide, widget shadow
- Mic icon in Saffron Gold circle 48px
- Title Cormorant Garamond: "Enable your microphone"
- Body DM Sans body-sm Warm Gray: "We use your mic only for this reservation. No recordings stored."
- Primary "Allow microphone" Saffron Gold + text link "Continue with text instead"
- Close X top right

Style: Trust-building, privacy-first copy. No aggressive blocking language.
Constraints: iPhone 390px. Modal not full screen.
```

---

### S16 — Footer (Desktop)

```
@DESIGN.md Design the Espresso footer for Saffron Table restaurant website.

- Full-width Espresso background, Mist White and Soft White text
- Four columns: Brand (Cormorant Garamond logo + tagline), Hours, Location, Links (Menu, Reserve, Private Dining)
- Bottom bar Smoke Line divider: copyright + "Privacy-first reservations — no PII collected" body-sm Soft White
- No newsletter signup form

Style: Understated luxury footer, generous 64px padding.
Constraints: Desktop 1440px. Mobile collapses to accordion sections.
```

---

### Stitch Follow-Up Refinement Prompts

Use these after initial generation to tighten output:

```
Apply all colors and fonts strictly from @DESIGN.md — replace any blue or purple with Saffron Gold and Teal Smoke.
```

```
Change all headlines to Cormorant Garamond and body text to DM Sans per @DESIGN.md typography rules.
```

```
Make the voice widget feel like a premium restaurant host, not a SaaS support chat — warmer tones, less white empty space in header.
```

```
Add IST timezone label to every displayed reservation time in this screen.
```

```
Increase touch targets to 44px minimum on mobile variant.
```

```
Show reservation code in DM Mono font, Code Gold #B8864A, on Code Background #FBF6EE pill.
```

---

# Claude Design Prompts

---

## Master Context Prompt (Claude)

Paste this once at the start of a Claude design session:

```
You are designing "Saffron Table" — a premium Indian fine-dining restaurant website with an embedded voice + text reservation agent.

PRODUCT CONTEXT:
- Diners book tables via voice or text chat on the website — no phone number, email, or name collected
- On confirmation they receive a reservation code like TABLE-B99 to quote at arrival
- Agent handles: book new, check availability, reschedule, cancel
- Five dining occasions: Standard Dining, Large Group 6+, Outdoor/Patio, Special Occasion/Anniversary, Bar/Lounge
- All times displayed in IST (Indian Standard Time)
- Privacy badge: "No phone or email needed"

DESIGN SYSTEM (strict — do not deviate):
- Page background: Warm Ivory #FAF7F2
- Dark UI / hero overlay / widget header: Espresso #1C1612
- Primary CTA: Saffron Gold #C8956C, hover #A67548
- Secondary: Teal Smoke #2D4A47
- Voice listening: Amber Pulse #E8A849, glow #F5DFB8
- Success: Sage Confirm #5C7A65, Sage Light #E8F0EA
- Error: Muted Rose #B85C5C, Rose Light #F9EDED
- Text on light: Charcoal Ink #1A1614; secondary Warm Gray #6B6560
- Text on dark: Mist White #F5F0EB
- Borders: Sand Line #E8E2D9
- Display font: Cormorant Garamond (headlines — editorial, luxurious)
- UI font: DM Sans (body, buttons, chat)
- Code font: DM Mono (reservation codes)

AESTHETIC:
Warm, refined, contemporary Indian fine-dining — like a candlelit restaurant website, NOT a tech startup or generic chatbot. Avoid blue, purple, neon, and form-heavy booking layouts.

OUTPUT:
High-fidelity UI mockups with exact hex colors and font names labeled. Desktop (1440px) and mobile (390px) where relevant. Describe spacing and component specs.
```

---

## Claude Screen Prompts

### C01 — Full Homepage (Desktop + Mobile)

```
Using the Saffron Table design system above, design a complete marketing homepage:

DESKTOP (1440px):
1. Sticky nav — Warm Ivory blur, Cormorant Garamond logo, links (Menu, Occasions, Hours, Contact), Saffron Gold "Reserve a Table" CTA
2. Hero — full-bleed candlelit restaurant photo, Espresso gradient overlay, headline "Where every table tells a story", subhead about contemporary Indian cuisine, "Reserve by Voice" primary CTA
3. Value props — 3 cards on Warm Ivory (60-second booking, no PII, code at door)
4. Occasions — 5 occasion type cards on Parchment band
5. Hours & location — two columns
6. Espresso footer

MOBILE (390px):
- Hamburger nav, stacked hero, full-width CTAs, voice FAB bottom-right

Deliver both frames with color hex labels and typography annotations.
```

---

### C02 — Voice Widget: All States (Component Sheet)

```
Design a component sheet showing all states of the Saffron Table voice reservation widget on desktop (400×560px panel):

STATE A — Collapsed: Saffron Gold FAB with mic icon, bottom-right
STATE B — Welcome: Espresso header, agent welcome bubble, privacy badge, mic footer
STATE C — Listening: Amber Pulse ring, waveform, "Listening…" text
STATE D — Agent speaking: transcript with IST time offer, speaking dots in header
STATE E — Slot selection: occasion chips + 3 time slot cards
STATE F — Confirmed: TABLE-B99 in DM Mono Code Gold, Sage Confirm strip, full details with IST
STATE G — Text mode: input bar + send button + transcript
STATE H — Error: Rose Light banner, retry + type instead

Layout all 8 states in a 4×2 grid for review. Label every color hex and font.
```

---

### C03 — Voice Widget Mobile Bottom Sheet

```
Design the mobile (390px) voice reservation experience as a bottom sheet:

1. Collapsed: 52px FAB 16px from bottom-right on homepage
2. Expanded sheet (92vh max, 16px top radius, drag handle):
   - Espresso header with restaurant name + minimize + close
   - Scrollable transcript area Warm Ivory
   - Sticky footer with mic button + "Type instead"
3. Keyboard-open state: input bar above keyboard, transcript scrolls
4. Confirmation state: code TABLE-B99 large and centered, screenshot hint

Show 4 mobile frames in a row. Specify safe-area padding and 44px touch targets.
```

---

### C04 — Confirmation & Privacy Moments

```
Design the key "trust and confirmation" moments for Saffron Table:

SCREEN 1 — Confirmation card (inside widget):
- Sage Light top strip, checkmark, TABLE-B99 hero code, occasion + date + time IST, 15-minute hold note, screenshot hint

SCREEN 2 — Privacy badge variations:
- Teal Smoke pill in widget footer
- Inline agent message explaining no PII
- Small info icon tooltip on marketing page

SCREEN 3 — IST clarity pattern:
- Show how date/time should always render: "Friday, May 30 · 8:00 PM IST"

Use exact design tokens. These screens must feel reassuring, not corporate.
```

---

### C05 — Empty, Error & Edge States

```
Design edge-case UI states for Saffron Table voice widget:

1. NO AVAILABILITY — agent message + alternate day chips (not calendar grid)
2. CONNECTION LOST — Rose Light banner, retry CTA, type-instead fallback
3. MIC DENIED — modal explaining text chat alternative, no guilt-trip copy
4. INVALID CODE (reschedule flow) — gentle error "Couldn't find that code" with retry
5. MEDICAL ADVICE REFUSAL — agent bubble declining allergy/medical advice, offering staff at arrival

Maintain warm hospitality tone in all error copy. No harsh red full-screen errors.
```

---

### C06 — Design System Spec (Engineering Handoff)

```
Produce a design system specification document for engineers implementing Saffron Table:

Include:
- Color palette table (name, hex, CSS variable, usage)
- Typography scale (token, font, size desktop/mobile, weight, usage)
- Button variants (primary, secondary, ghost, FAB) with all states
- Chat bubble specs (agent vs user)
- Widget dimensions desktop and mobile
- Border radius, shadow tokens
- Occasion chip default and selected states
- Confirmation card anatomy
- CSS custom properties block ready to paste into globals.css

Cross-reference PRD features F-W1 through F-W6 and F-V1 through F-V14.
Output as structured markdown with ASCII layout diagrams where helpful.
```

---

### C07 — Interactive Prototype Brief

```
Write a detailed interaction spec (for Figma or code prototype) for the happy-path booking flow:

Flow: Landing → tap FAB → welcome → user speaks occasion → agent asks date/time → slot offer → user confirms → TABLE-B99 revealed → calendar hold created (show success only, no backend UI)

For each step specify:
- Screen/state name
- Visible UI elements
- Agent message copy (exact text)
- User action (voice or tap)
- Transition animation (200-300ms fade)
- IST display requirements

Duration target: under 90 seconds user time. Privacy badge visible throughout.
```

---

## Claude Follow-Up Prompts

```
Regenerate [screen name] using only colors from the design system — remove all blue and purple.
```

```
Make the voice widget header Espresso #1C1612 with Cormorant Garamond restaurant name in Mist White.
```

```
Increase luxury feel: more whitespace, softer shadows, Cormorant Garamond headlines larger.
```

```
Add a mobile variant at 390px width with bottom sheet widget instead of floating panel.
```

```
Export this as HTML + Tailwind CSS using the CSS custom properties from DESIGN.md.
```

```
Create a dark-mode variant of only the voice widget (Espresso shell) while keeping the marketing page on Warm Ivory.
```

---

## Prompt Index

| ID | Screen | Stitch | Claude |
|----|--------|--------|--------|
| Homepage hero | S01, S02 | C01 |
| Value props | S03 | C01 |
| Occasions | S04 | C01 |
| Hours / location | S05 | C01 |
| Footer | S16 | C01 |
| Widget FAB | S06 | C02 |
| Widget welcome | S07 | C02 |
| Listening | S08 | C02 |
| Agent speaking | S09 | C02 |
| Slots / occasions | S10 | C02 |
| Confirmation | S11 | C04 |
| No availability | S12 | C05 |
| Text chat | S13 | C02 |
| Error | S14 | C05 |
| Mic permission | S15 | C05 |
| All widget states | — | C02, C03 |
| Design system handoff | — | C06 |
| Interaction spec | — | C07 |

---

*End of DESIGN_PROMPTS.md*
