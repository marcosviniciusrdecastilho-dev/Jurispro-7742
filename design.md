# JurisPro — Design System

## Visual Direction
Dark SaaS premium. Inspired by Colatl/fintech SaaS dashboards.
Deep near-black backgrounds, teal/cyan primary accent, amber secondary accent for premium/highlights.
Heavy typography contrast — bold display headlines, clean body text.

## Typography
- Display/Headers: `Syne` (700/800) — geometric, authoritative
- Body/UI: `DM Sans` (400/500) — legible, modern
- Monospace/Legal codes: `JetBrains Mono` — for process numbers, codes
- Import via Google Fonts

## Color Palette
```
Background:   #0A0B0E  (near black)
Surface:      #111318  (cards, panels)
Surface2:     #181C24  (elevated elements)
Border:       #1E2430  (subtle borders)
Primary:      #00C9A7  (teal — CTAs, links, active states)
Primary Glow: #00C9A7/20 (glow effect)
Secondary:    #F5A623  (amber — premium badges, highlights)
Destructive:  #EF4444
Text:         #F0F2F8  (almost white)
Text Muted:   #7D8499  (secondary text)
Text Subtle:  #3A3F52  (disabled, placeholders)
```

## Layout
- Sidebar: 260px fixed, dark #0D0F14
- Content area: fluid with max-w constraint
- Dense information layout with intentional breathing room
- Cards: dark surface with very subtle border, slight shadow

## Accents & Effects
- Primary CTA buttons: teal with soft glow on hover
- Premium items: amber border/badge
- Gradient backgrounds: radial teal glow from center on hero
- Noise texture overlay on hero section
- Smooth transitions: 150-200ms ease-out

## Components
- Tags/Badges: pill shaped, muted fill
- Area of law tags: color coded (Penal=red, Civil=blue, Constitucional=purple, Administrativo=orange)
- Progress bars: teal fill
- Stat cards: dark surface, large number, small label

## Dark Mode
Site is DARK by default. No light mode toggle needed (dark-first design).
