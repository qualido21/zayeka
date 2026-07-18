# Design System: Saffron Table — Restaurant Voice Reservation

**Project:** Voice Agent & Web Application — Restaurant Table Reservation Assistant  
**Version:** 1.0  
**Date:** May 26, 2026  
**Companion docs:** `PRD.md`, `DESIGN_PROMPTS.md`  
**Project ID:** *(fill in after creating Stitch project)*

> **Usage with Google Stitch:** Import or paste this file into your Stitch project before generating screens. Reference `@DESIGN.md` in every Stitch prompt so outputs stay on-brand. After iterating in Stitch, re-export an updated `DESIGN.md` if tokens change.

---

## 1. Visual Theme & Atmosphere

**Saffron Table** is a premium Indian fine-dining web experience that feels like stepping into a warmly lit, contemporary restaurant — not a SaaS dashboard or generic chatbot.

The aesthetic balances **hospitality warmth** with **modern clarity**. Photography and typography carry the romance of dining; the voice reservation widget feels like a discreet, capable host at the door — confident, calm, never robotic.

**Mood keywords:** Warm · Refined · Approachable · Trustworthy · Unhurried · India-rooted · Privacy-conscious

**Density:** Generous whitespace on marketing pages; compact but breathable inside the chat widget. Never cramped on mobile.

**Motion philosophy:** Subtle and purposeful. Voice states use gentle pulse rings (not aggressive bounce). Page transitions are soft fades (200–300ms). Confirmation moments earn a single celebratory micro-animation (code reveal), not confetti.

**Photography direction:** Hero imagery shows candlelit tables, plated food with shallow depth of field, and warm ambient light. Overlay gradients use Espresso at 40–60% opacity so Mist White / Saffron Gold type remains readable.

**What to avoid:** Cold tech-blue palettes, generic purple gradients, stock "call center" headset icons, cluttered chat bubbles, Material Design excess, neon cyberpunk, clip-art microphones, form-heavy booking layouts.

**Restaurant placeholder name:** *Saffron Table* — replace with tenant branding in production; keep layout and tokens consistent.

---

## 2. Color Palette & Roles

All colors are defined by **descriptive name**, **hex**, and **functional role**. Do not introduce arbitrary colors outside this palette without updating this file.

### Core Brand Colors

| Descriptive Name | Hex | Functional Role |
|------------------|-----|-----------------|
| **Warm Ivory** | `#FAF7F2` | Primary page background; main canvas for marketing pages |
| **Espresso** | `#1C1612` | Primary dark background; hero overlays; footer; widget header |
| **Parchment** | `#F3EDE4` | Secondary background; alternating sections; subtle panel fills |
| **Pure Linen** | `#FFFFFF` | Card surfaces on light backgrounds; input fields; confirmation card body |

### Accent & Interactive Colors

| Descriptive Name | Hex | Functional Role |
|------------------|-----|-----------------|
| **Saffron Gold** | `#C8956C` | Primary CTA buttons; links; active nav; brand accent; occasion chip selected state |
| **Saffron Deep** | `#A67548` | Primary button hover; pressed states; focus ring on light backgrounds |
| **Teal Smoke** | `#2D4A47` | Secondary buttons; privacy badge; "Type instead" alternate action |
| **Teal Mist** | `#3D635F` | Secondary button hover; info banners |

### Voice & Status Colors

| Descriptive Name | Hex | Functional Role |
|------------------|-----|-----------------|
| **Amber Pulse** | `#E8A849` | Microphone active/listening ring; voice waveform accent |
| **Amber Soft** | `#F5DFB8` | Listening state background glow inside widget |
| **Sage Confirm** | `#5C7A65` | Success states; confirmed reservation; checkmark icons |
| **Sage Light** | `#E8F0EA` | Success banner background; confirmation card top strip |
| **Muted Rose** | `#B85C5C` | Error states; cancel actions; destructive secondary |
| **Rose Light** | `#F9EDED` | Error banner background |

### Text Colors

| Descriptive Name | Hex | Functional Role |
|------------------|-----|-----------------|
| **Charcoal Ink** | `#1A1614` | Primary body text on light backgrounds |
| **Warm Gray** | `#6B6560` | Secondary text; timestamps; helper copy; placeholders |
| **Mist White** | `#F5F0EB` | Primary text on Espresso/dark backgrounds |
| **Soft White** | `#C9C2BA` | Muted text on dark backgrounds; disabled labels |

### Border & Divider Colors

| Descriptive Name | Hex | Functional Role |
|------------------|-----|-----------------|
| **Sand Line** | `#E8E2D9` | Card borders; input outlines; dividers on light UI |
| **Smoke Line** | `#3D3530` | Dividers on dark UI; widget header bottom border |

### Reservation Code Display

| Descriptive Name | Hex | Functional Role |
|------------------|-----|-----------------|
| **Code Gold** | `#B8864A` | Reservation code text (e.g., `TABLE-B99`); monospace display |
| **Code Background** | `#FBF6EE` | Code pill/card inner background with Sand Line border |

### Accessibility Notes

- **Charcoal Ink on Warm Ivory:** contrast ratio ~16:1 ✓  
- **Mist White on Espresso:** contrast ratio ~14:1 ✓  
- **Saffron Gold on Espresso:** use for large text and CTAs; avoid small gold text on dark without Mist White fallback  
- **Warm Gray on Warm Ivory:** ~4.6:1 — secondary text only  
- Focus ring: `2px Saffron Gold` offset `2px` on light UI; `2px Amber Pulse` on dark UI  
- Touch targets: minimum **44×44px** on mobile  

---

## 3. Typography Rules

### Font Families

| Role | Font | Fallback Stack | Source |
|------|------|----------------|--------|
| **Display / Headlines** | Cormorant Garamond | `Georgia, serif` | Google Fonts |
| **UI / Body** | DM Sans | `system-ui, sans-serif` | Google Fonts |
| **Reservation Code / Monospace** | DM Mono | `ui-monospace, monospace` | Google Fonts |

**Google Fonts import URL:**
```
https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&display=swap
```

### Type Scale

| Token | Font | Size (desktop) | Size (mobile) | Weight | Line Height | Letter Spacing | Usage |
|-------|------|------------------|---------------|--------|-------------|----------------|-------|
| `display-xl` | Cormorant Garamond | 56px | 36px | 600 | 1.1 | -0.02em | Hero headline |
| `display-lg` | Cormorant Garamond | 40px | 28px | 600 | 1.15 | -0.01em | Section titles |
| `display-md` | Cormorant Garamond | 28px | 22px | 600 | 1.2 | 0 | Widget header restaurant name |
| `body-lg` | DM Sans | 18px | 16px | 400 | 1.6 | 0 | Intro paragraphs, agent messages |
| `body-md` | DM Sans | 16px | 15px | 400 | 1.5 | 0 | Default body, chat bubbles |
| `body-sm` | DM Sans | 14px | 13px | 400 | 1.45 | 0 | Helper text, timestamps, IST labels |
| `label-md` | DM Sans | 13px | 12px | 600 | 1.3 | 0.06em | Uppercase nav labels, badges |
| `code-lg` | DM Mono | 32px | 26px | 500 | 1.2 | 0.08em | Reservation code on confirmation |
| `code-sm` | DM Mono | 14px | 13px | 400 | 1.3 | 0.04em | Inline code references |

### Typography Character

- Headlines feel **editorial and unhurried** — never all-caps except small nav labels (`label-md`).
- Body copy is **plain and welcoming** — short sentences; IST timezone always spelled out in confirmations.
- Agent voice UI text uses `body-md`; confirmation code uses `code-lg` only on the success card.

---

## 4. Component Stylings

### Buttons

| Variant | Background | Text | Border | Radius | Padding | Behavior |
|---------|------------|------|--------|--------|---------|----------|
| **Primary** | Saffron Gold | Pure Linen | none | 8px | 14px 28px | Hover → Saffron Deep; focus ring Saffron Gold |
| **Secondary** | transparent | Teal Smoke | 1.5px Teal Smoke | 8px | 12px 24px | Hover → Teal Mist fill, Mist White text on dark contexts |
| **Ghost (dark)** | transparent | Mist White | 1px Smoke Line | 8px | 12px 20px | Hover → rgba white 8% fill |
| **Mic FAB** | Saffron Gold | — | none | 50% (circle) | 56×56px | Pulse ring Amber Pulse when listening |
| **Icon button** | transparent | Warm Gray | none | 8px | 40×40px | Hover → Parchment background |

### Cards / Containers

| Type | Background | Border | Radius | Shadow |
|------|------------|--------|--------|--------|
| **Marketing card** | Pure Linen | 1px Sand Line | 12px | `0 4px 24px rgba(28, 22, 18, 0.06)` |
| **Chat widget shell** | Pure Linen | 1px Sand Line | 16px (top on mobile sheet) | `0 8px 40px rgba(28, 22, 18, 0.12)` |
| **Confirmation card** | Pure Linen | 2px Sage Confirm top strip | 12px | `0 8px 32px rgba(92, 122, 101, 0.15)` |
| **Occasion chip (default)** | Parchment | 1px Sand Line | 999px (pill) | none |
| **Occasion chip (selected)** | Saffron Gold at 15% opacity | 1.5px Saffron Gold | 999px | none |
| **Dark hero panel** | Espresso | none | 0 | none |

### Inputs / Forms

- Background: Pure Linen on Warm Ivory pages; Parchment inside widget
- Border: 1px Sand Line; focus → 2px Saffron Gold
- Radius: 8px
- Placeholder: Warm Gray
- Text chat input: single-line with send icon; expands to 3 lines max
- No traditional multi-field booking form in v1 — conversation-first

### Chat Bubbles

| Speaker | Background | Text | Alignment | Radius |
|---------|------------|------|-----------|--------|
| **Agent** | Parchment | Charcoal Ink | left | 4px 16px 16px 16px |
| **User** | Espresso | Mist White | right | 16px 4px 16px 16px |
| **System / privacy** | Sage Light | Charcoal Ink | center | 8px; `body-sm`; icon optional |

### Voice UI Elements

| Element | Style |
|---------|-------|
| **Waveform** | 5 bars, Amber Pulse, animated height 4–24px |
| **Listening ring** | 2px Amber Pulse, outer glow Amber Soft, 80px diameter |
| **Speaking indicator** | Three dots Mist White on Espresso header bar |
| **Privacy badge** | Teal Smoke pill: "No phone or email needed" |

### Navigation (Marketing Site)

- Sticky header: Warm Ivory at 95% opacity, backdrop blur 8px, bottom border Sand Line
- Logo: Cormorant Garamond wordmark in Charcoal Ink
- Links: DM Sans `body-sm`, Warm Gray → Saffron Gold on hover
- Primary nav CTA: "Reserve a Table" — Primary button, opens voice widget

### Footer

- Background: Espresso
- Text: Soft White / Mist White
- Columns: Hours, Location, Contact (no forms)
- Small print: privacy-first reservation policy

### Icons

- Style: thin stroke (1.5–2px), rounded caps
- Color: inherits from parent text
- Mic, send, close, calendar, clock, shield (privacy) — no filled cartoon icons

---

## 5. Layout Principles

### Grid & Breakpoints

| Breakpoint | Width | Layout |
|------------|-------|--------|
| Mobile | ≤ 639px | Single column; widget = bottom sheet 92vh max |
| Tablet | 640–1023px | 8-column grid, 24px gutters |
| Desktop | ≥ 1024px | 12-column grid, max-width 1200px, 32px gutters |

### Whitespace Strategy

- Marketing sections: **80–120px** vertical padding desktop; **48–64px** mobile
- Hero: full viewport height (min 600px desktop); content left-aligned over image
- Widget internal padding: **20px** mobile, **24px** desktop
- Message list gap: **12px** between bubbles

### Marketing Page Structure

1. Sticky nav  
2. Full-bleed hero with "Reserve by Voice" CTA  
3. Three-column value props (60-second booking · No account · Your code at the door)  
4. Dining occasions gallery (5 occasion types with subtle icons)  
5. Hours & location band (Parchment background)  
6. Footer (Espresso)

### Voice Widget Layout (Desktop)

- **Collapsed:** FAB bottom-right, 24px from edges, z-index 1000
- **Expanded:** 400px × 560px panel, bottom-right, 24px offset
- **Header (56px):** Espresso — restaurant name + close + minimize
- **Body:** scrollable transcript
- **Footer (72px):** mic button centered, "Type instead" link left, privacy badge

### Voice Widget Layout (Mobile)

- **Collapsed:** FAB bottom-right, 16px offset, 52×52px
- **Expanded:** full-width bottom sheet, 16px top radius, drag handle 36×4px Sand Line

### Confirmation Card Layout

```
┌─────────────────────────────────────┐
│ ▓▓▓ Sage Light strip (4px)          │
│  ✓  You're confirmed                │
│                                     │
│  TABLE-B99        ← code-lg         │
│                                     │
│  Special Occasion · Anniversary     │
│  Friday, May 30 · 8:00 PM IST       │
│                                     │
│  Hold: 15 min past reservation time │
│  [ Screenshot hint — body-sm ]      │
└─────────────────────────────────────┘
```

### Alignment Rules

- Marketing content: left-aligned text; centered CTAs only in hero
- Chat: agent left, user right, max bubble width 85%
- Reservation code: centered in confirmation card
- Occasion chips: horizontal scroll on mobile, wrap on desktop

---

## 6. Screen Inventory (Reference for Stitch)

Use this list when prompting new screens. Each screen should adhere to tokens above.

| ID | Screen | Platform |
|----|--------|----------|
| S01 | Homepage / hero | Desktop + mobile |
| S02 | Sticky navigation | Desktop + mobile |
| S03 | Reserve landing section | Desktop |
| S04 | Voice widget — collapsed FAB | Desktop + mobile |
| S05 | Voice widget — welcome / idle | Desktop + mobile |
| S06 | Voice widget — listening | Desktop + mobile |
| S07 | Voice widget — agent speaking | Desktop + mobile |
| S08 | Occasion selection (chips) | Desktop + mobile |
| S09 | Slot offer (primary + 2 alternates) | Desktop + mobile |
| S10 | Confirmation card | Desktop + mobile |
| S11 | No availability / overflow | Desktop + mobile |
| S12 | Text chat mode | Desktop + mobile |
| S13 | Error / connection lost | Desktop + mobile |
| S14 | Mic permission modal | Mobile |
| S15 | Footer | Desktop + mobile |

---

## 7. Content & Microcopy Tone

- **Agent voice:** Warm host, not call-center script. Example: *"Wonderful — I'll mark this as a Special Occasion. What day and time work for you? All times are in IST."*
- **Privacy:** Reinforce without lecturing. Badge: *"No phone or email needed"*
- **IST:** Always write **IST** after times on confirmation UI
- **Errors:** Calm, actionable. *"I didn't catch that — tap the mic or type below."*
- **CTAs:** Verb-first. *"Reserve by Voice"* · *"Type instead"* · *"Try another day"*

---

## 8. Design Tokens (CSS Custom Properties)

For handoff to engineering — map Stitch exports to these variables:

```css
:root {
  /* Core */
  --color-warm-ivory: #FAF7F2;
  --color-espresso: #1C1612;
  --color-parchment: #F3EDE4;
  --color-pure-linen: #FFFFFF;

  /* Accent */
  --color-saffron-gold: #C8956C;
  --color-saffron-deep: #A67548;
  --color-teal-smoke: #2D4A47;
  --color-teal-mist: #3D635F;

  /* Voice & status */
  --color-amber-pulse: #E8A849;
  --color-amber-soft: #F5DFB8;
  --color-sage-confirm: #5C7A65;
  --color-sage-light: #E8F0EA;
  --color-muted-rose: #B85C5C;
  --color-rose-light: #F9EDED;

  /* Text */
  --color-charcoal-ink: #1A1614;
  --color-warm-gray: #6B6560;
  --color-mist-white: #F5F0EB;
  --color-soft-white: #C9C2BA;

  /* Border */
  --color-sand-line: #E8E2D9;
  --color-smoke-line: #3D3530;

  /* Typography */
  --font-display: 'Cormorant Garamond', Georgia, serif;
  --font-body: 'DM Sans', system-ui, sans-serif;
  --font-mono: 'DM Mono', ui-monospace, monospace;

  /* Radius */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-pill: 999px;

  /* Shadow */
  --shadow-card: 0 4px 24px rgba(28, 22, 18, 0.06);
  --shadow-widget: 0 8px 40px rgba(28, 22, 18, 0.12);
  --shadow-confirm: 0 8px 32px rgba(92, 122, 101, 0.15);
}
```

---

*End of DESIGN.md — maintain this file as the single source of truth for visual decisions.*
