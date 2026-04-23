---
name: Onboardly
colors:
  background: "oklch(1 0 0)"
  foreground: "oklch(0.145 0 0)"
  card: "oklch(1 0 0)"
  card-foreground: "oklch(0.145 0 0)"
  popover: "oklch(1 0 0)"
  popover-foreground: "oklch(0.145 0 0)"
  primary: "oklch(0.508 0.118 165.612)"
  primary-foreground: "oklch(0.979 0.021 166.113)"
  secondary: "oklch(0.967 0.001 286.375)"
  secondary-foreground: "oklch(0.21 0.006 285.885)"
  muted: "oklch(0.97 0 0)"
  muted-foreground: "oklch(0.556 0 0)"
  accent: "oklch(0.97 0 0)"
  accent-foreground: "oklch(0.205 0 0)"
  destructive: "oklch(0.577 0.245 27.325)"
  border: "oklch(0.922 0 0)"
  input: "oklch(0.922 0 0)"
  ring: "oklch(0.708 0 0)"
  sidebar: "oklch(0.985 0 0)"
  sidebar-foreground: "oklch(0.145 0 0)"
  sidebar-primary: "oklch(0.596 0.145 163.225)"
  sidebar-primary-foreground: "oklch(0.979 0.021 166.113)"
  sidebar-accent: "oklch(0.97 0 0)"
  sidebar-accent-foreground: "oklch(0.205 0 0)"
  sidebar-border: "oklch(0.922 0 0)"
  sidebar-ring: "oklch(0.708 0 0)"
  chart-1: "oklch(0.87 0 0)"
  chart-2: "oklch(0.556 0 0)"
  chart-3: "oklch(0.439 0 0)"
  chart-4: "oklch(0.371 0 0)"
  chart-5: "oklch(0.269 0 0)"

colors-dark:
  background: "oklch(0.145 0 0)"
  foreground: "oklch(0.985 0 0)"
  card: "oklch(0.205 0 0)"
  card-foreground: "oklch(0.985 0 0)"
  popover: "oklch(0.205 0 0)"
  popover-foreground: "oklch(0.985 0 0)"
  primary: "oklch(0.432 0.095 166.913)"
  primary-foreground: "oklch(0.979 0.021 166.113)"
  secondary: "oklch(0.274 0.006 286.033)"
  secondary-foreground: "oklch(0.985 0 0)"
  muted: "oklch(0.269 0 0)"
  muted-foreground: "oklch(0.708 0 0)"
  accent: "oklch(0.269 0 0)"
  accent-foreground: "oklch(0.985 0 0)"
  destructive: "oklch(0.704 0.191 22.216)"
  border: "oklch(1 0 0 / 10%)"
  input: "oklch(1 0 0 / 15%)"
  ring: "oklch(0.556 0 0)"
  sidebar: "oklch(0.205 0 0)"
  sidebar-foreground: "oklch(0.985 0 0)"
  sidebar-primary: "oklch(0.696 0.17 162.48)"
  sidebar-primary-foreground: "oklch(0.262 0.051 172.552)"
  sidebar-accent: "oklch(0.269 0 0)"
  sidebar-accent-foreground: "oklch(0.985 0 0)"
  sidebar-border: "oklch(1 0 0 / 10%)"
  sidebar-ring: "oklch(0.556 0 0)"

typography:
  sans:
    fontFamily: "Inter Variable, sans-serif"
  heading:
    fontFamily: "Noto Sans Variable, sans-serif"

rounded:
  sm: "calc(0.625rem * 0.6)"
  md: "calc(0.625rem * 0.8)"
  lg: "0.625rem"
  xl: "calc(0.625rem * 1.4)"
  2xl: "calc(0.625rem * 1.8)"
  3xl: "calc(0.625rem * 2.2)"
  4xl: "calc(0.625rem * 2.6)"
---

## Brand & Style
Onboardly employs a clean, modern aesthetic emphasizing clarity, forward momentum, and professional simplicity. The design utilizes negative space effectively and favors geometric precision to convey a sense of artificial intelligence thoughtfully assisting with structured processes, such as employee onboarding and learning paths. 

The brand personality is both dynamic and highly structured, creating an interface that feels fast, smart, and dependable. The overall emotional response should be one of confidence and efficiency.

## Colors
The color palette uses the modern `oklch` color space, providing perceptual uniformity and vibrant gradients.

- **Primary Motif:** A distinct, rich green (`oklch(0.508 0.118 165.612)`) serves as the core action color, evoking feelings of growth, completion, and successful momentum.
- **High-Contrast Neutrals:** The interface relies on stark contrasts to maintain legibility. In light mode, backgrounds are pure white (`oklch(1 0 0)`) with deep charcoal text (`oklch(0.145 0 0)`). 
- **Subtle Layering:** Secondary surfaces and mutated elements use light gray scales (`oklch(0.97 0 0)` to `oklch(0.922 0 0)`) to build layout depth without introducing unnecessary visual weight.
- **Dark Mode:** Inverts the stark neutrality, dropping the background to a deep, focused gray (`oklch(0.145 0 0)`) while maintaining the vibrant primary green accent for continuity and focus. Borders become highly transparent (`10%` to `15%` opacity pure white) to simulate thin, subtle lines.

## Typography
The typographic system pairs two modern geometric fonts to create a structural yet highly readable hierarchy.

- **Headings (Noto Sans Variable):** Used for titles, section headers, and major structural signposts. Its robust nature grounds the interface and provides distinctive character.
- **Body & Data (Inter Variable):** Provides extreme clarity for data-dense areas, small labels, and lengthy text blocks. Inter ensures that the core functionality of reading and managing onboarding paths is entirely frictionless.

## Layout & Spacing
Spacing is treated as a structural element. The application heavily leverages "white space" to frame distinct features rather than using rigid bounding boxes, reducing cognitive load.

- **Generous Padding:** Components breathe, drawing the user's eye naturally down the page to encourage forward momentum through complex forms and workflows.
- **Geometric Grid:** Information architecture maps to strict horizontal and vertical rhythms.

## Shapes & Radii
The shape language bridges the gap between digital precision and human friendliness. 

- **Organic Progression:** Corner rounding scales dynamically off a base root variable of `--radius: 0.625rem` (10px). Small inputs and buttons receive tighter, sharper corners, while large container cards receive proportionally wider curves up to `4xl`. This proportional scaling ensures the entire layout feels cohesive and organically structured.

## Elevation & Depth
Onboardly eschews heavy drop-shadows and complex elevation stacks in favor of an ultra-flat, high-contrast, border-driven aesthetic.

- **Line Definition:** Structure is created through sharp, subtle borders (`1px solid`) painted with `--border` colors.
- **Ring Focus:** Interactive elements employ thick, confident outlines when focused (`--ring`), communicating a high level of accessibility and precise interaction feedback. Focus states are prominent rather than timid.
