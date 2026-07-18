---
name: Saffron Table
colors:
  surface: '#fdf9f0'
  surface-dim: '#dedad1'
  surface-bright: '#fdf9f0'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f7f3ea'
  surface-container: '#f2ede4'
  surface-container-high: '#ece8df'
  surface-container-highest: '#e6e2d9'
  on-surface: '#1c1c16'
  on-surface-variant: '#4f4634'
  inverse-surface: '#32302a'
  inverse-on-surface: '#f5f0e7'
  outline: '#817662'
  outline-variant: '#d3c5ae'
  surface-tint: '#795900'
  primary: '#795900'
  on-primary: '#ffffff'
  primary-container: '#d4a017'
  on-primary-container: '#503a00'
  inverse-primary: '#f6be39'
  secondary: '#4f6263'
  on-secondary: '#ffffff'
  secondary-container: '#cfe4e4'
  on-secondary-container: '#536667'
  tertiary: '#685c58'
  on-tertiary: '#ffffff'
  tertiary-container: '#b4a5a1'
  on-tertiary-container: '#453b38'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdfa0'
  primary-fixed-dim: '#f6be39'
  on-primary-fixed: '#261a00'
  on-primary-fixed-variant: '#5c4300'
  secondary-fixed: '#d2e6e7'
  secondary-fixed-dim: '#b6cacb'
  on-secondary-fixed: '#0b1e1f'
  on-secondary-fixed-variant: '#374a4b'
  tertiary-fixed: '#f0dfda'
  tertiary-fixed-dim: '#d3c3be'
  on-tertiary-fixed: '#221a17'
  on-tertiary-fixed-variant: '#4f4441'
  background: '#fdf9f0'
  on-background: '#1c1c16'
  surface-variant: '#e6e2d9'
typography:
  display-xl:
    fontFamily: Libre Caslon Text
    fontSize: 64px
    fontWeight: '400'
    lineHeight: 72px
    letterSpacing: -0.02em
  display-lg:
    fontFamily: Libre Caslon Text
    fontSize: 48px
    fontWeight: '400'
    lineHeight: 56px
    letterSpacing: -0.01em
  display-md:
    fontFamily: Libre Caslon Text
    fontSize: 36px
    fontWeight: '400'
    lineHeight: 44px
  display-md-mobile:
    fontFamily: Libre Caslon Text
    fontSize: 32px
    fontWeight: '400'
    lineHeight: 40px
  headline-sm:
    fontFamily: Libre Caslon Text
    fontSize: 24px
    fontWeight: '400'
    lineHeight: 32px
  body-lg:
    fontFamily: DM Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: DM Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: DM Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-caps:
    fontFamily: DM Sans
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.1em
  code-reservation:
    fontFamily: Space Mono
    fontSize: 16px
    fontWeight: '500'
    lineHeight: 24px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  max_width: 1200px
  columns: '12'
  gutter: 24px
  margin: 32px
  section_padding: 80px
  stack_sm: 8px
  stack_md: 16px
  stack_lg: 32px
---

## Brand & Style
The design system for this product is rooted in **Editorial Luxury**. It balances the warmth of traditional hospitality with the precision of high-end modern dining. The aesthetic is calm, spacious, and intentional, avoiding clutter in favor of high-quality typography and a tactile sense of materiality.

The visual style is a blend of **Minimalism** and **Modern Corporate**, utilizing generous white space (Warm Ivory and Parchment) to let high-resolution food photography and elegant serif typography serve as the primary visual anchors. The emotional response should be one of sophisticated invitation—professional yet deeply sensory.

## Colors
The palette is inspired by the organic textures of a fine-dining table: linen, spices, and stone.

- **Espresso (#2D2421)** is used for high-level display headings to provide a grounded, rich contrast.
- **Saffron Gold (#D4A017)** is the signature accent, reserved for primary calls to action, active states, and brand-defining highlights.
- **Warm Ivory (#FAF9F6)** serves as the primary canvas, providing a softer, more premium feel than pure white.
- **Sand Line (#E5E1D8)** is the structural backbone, used for subtle borders and dividers that define space without creating visual noise.
- **Teal Smoke (#4A5D5E)** offers a sophisticated cool-toned counterpoint to the warm golds and browns, used for secondary links and informational accents.

## Typography
The typography system relies on a classic serif for storytelling and a modern sans-serif for utility.

- **Serif (Display):** Use *Libre Caslon Text* (replacing the requested Cormorant for better digital weight distribution) for all headlines and display text. It should always appear in Espresso.
- **Sans-Serif (Body):** *DM Sans* is used for all functional text, navigation, and descriptions to ensure maximum legibility and a contemporary feel.
- **Monospace:** *Space Mono* is utilized exclusively for reservation codes and technical details, set against a Parchment background for a "printed ticket" effect.

## Layout & Spacing
The layout follows a **Fixed Grid** philosophy on desktop to maintain an editorial feel, ensuring content never feels over-stretched.

- **Desktop:** 12-column grid with a 1200px max-width container. 24px gutters provide ample breathing room between menu items and gallery cards.
- **Mobile:** 4-column grid with 16px margins.
- **Rhythm:** Use a base-8 spacing scale. Section vertical padding is generous (80px to 120px) to reinforce the premium, unhurried brand narrative. 
- **Alignment:** Narrative text and headers should be center-aligned for hero sections and left-aligned for informational components.

## Elevation & Depth
This design system uses **Tonal Layers** and **Low-Contrast Outlines** rather than aggressive shadows to define hierarchy.

- **Surface Levels:** 
  - Level 0: Warm Ivory (Base background).
  - Level 1: Parchment (Secondary sections or grouped content).
  - Level 2: Pure Linen (Cards and floating interactive elements).
- **Outlines:** Use 1px Sand Line borders for cards and input fields. This creates a crisp, structured look that feels architectural.
- **Shadows:** Use only one shadow style—a very soft, ambient diffusion (`0px 4px 20px rgba(45, 36, 33, 0.05)`) applied to "Level 2" surfaces to gently lift them from the background.
- **Blur:** The navigation bar uses a 95% opacity Warm Ivory background with a backdrop-blur effect (20px) to maintain context while scrolling.

## Shapes
The shape language is refined and "Soft-Rounded." It avoids the clinical feel of sharp corners while steering clear of the overly bubbly nature of high-radius systems.

- **Standard Elements:** Buttons and small input fields use an 8px radius.
- **Container Elements:** Cards and featured content blocks use a 12px radius.
- **Overlay Elements:** Modal windows and the Voice Widget use a 16px radius to signify they are independent, floating layers.
- **Visual Dividers:** Dividers should be 1px thick in Sand Line, often centered with 48px horizontal margins to avoid touching container edges.

## Components
- **Buttons:**
  - *Primary:* Saffron Gold background, Pure Linen text, 8px radius. No shadow.
  - *Secondary:* Sand Line border, Espresso text. 
  - *Ghost:* No border, Teal Smoke text with a subtle underline on hover.
- **Cards:** Pure Linen background with a 1px Sand Line border and 12px radius. Use for menu items, blog posts, and team bios.
- **Input Fields:** 1px Sand Line border, Warm Ivory background, 8px radius. Focus state shifts border to Saffron Gold.
- **Navigation:** Sticky top-bar, 95% opacity Warm Ivory with backdrop blur. Links are in Espresso (DM Sans) with 1px tracking.
- **Voice Widget:** A distinct floating component with a 16px radius. The header is Espresso with Mist White text, and the body is Pure Linen.
- **Reservation Codes:** Displayed in Space Mono, colored in Code Gold, wrapped in a Parchment container with a dashed Sand Line border.