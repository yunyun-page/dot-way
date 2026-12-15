---
name: DotWay Editorial
colors:
  surface: '#F6F7F9'
  surface-dim: '#E8EBF0'
  surface-bright: '#FFFFFF'
  surface-container-lowest: '#FFFFFF'
  surface-container-low: '#EFF2F6'
  surface-container: '#E8EBF0'
  surface-container-high: '#DCE1EA'
  surface-container-highest: '#CBD3E1'
  on-surface: '#0B1220'
  on-surface-variant: '#4B5565'
  inverse-surface: '#0B1220'
  inverse-on-surface: '#F6F7F9'
  outline: '#C3CAD6'
  outline-variant: '#D8DDE6'
  surface-tint: '#1D3FBF'
  primary: '#1D3FBF'
  on-primary: '#FFFFFF'
  primary-container: '#0B1220'
  on-primary-container: '#A9BCFF'
  inverse-primary: '#A9BCFF'
  secondary: '#5B6B82'
  on-secondary: '#FFFFFF'
  secondary-container: '#E2E8F0'
  on-secondary-container: '#33415C'
  tertiary: '#067647'
  on-tertiary: '#FFFFFF'
  tertiary-container: '#052E22'
  on-tertiary-container: '#6CE9B6'
  error: '#D92D20'
  on-error: '#FFFFFF'
  error-container: '#FEE4E2'
  on-error-container: '#7A271A'
  background: '#F6F7F9'
  on-background: '#0B1220'
  surface-variant: '#E8EBF0'
typography:
  display-lg:
    fontFamily: Newsreader
    fontSize: 56px
    fontWeight: '700'
    lineHeight: 60px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '800'
    lineHeight: 32px
    letterSpacing: -0.015em
  body-base:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
    letterSpacing: '0'
  body-bold:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '700'
    lineHeight: 26px
    letterSpacing: '0'
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.08em
  stat-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '800'
    lineHeight: 36px
    letterSpacing: -0.02em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  gutter: 16px
  margin-mobile: 20px
  margin-desktop: 40px
---

# Design System: DotWay Editorial
**Project ID:** 12380133912533979836

## 1. Visual Theme & Atmosphere

DotWay answers one question like a newspaper front page answers one headline: after the FOMC, should new USD go to bonds or stocks today? The redesign treats the verdict as the headline, the dot plot itself as the front-page graphic, and every number as printed evidence. It feels like a financial broadsheet rebuilt as an interactive instrument — ink-on-paper authority, oversized serif headlines, tabular figures set like market tables, and a single confident signal color used only where the data earns it.

The motif is the dot. Fed officials are literally plotted as dots, so dots recur as section markers, chart points, and the brand glyph. Density is high but ruled: hairline-to-bold ink rules separate stories instead of soft drop shadows. Nothing is decorative gradient wash; color means something (signal blue = the DotWay path, red = hikes/duration danger, green = cuts/duration opportunity, slate = history/benchmark).

## 2. Color Palette & Roles

### Primary Foundation
- **Paper** `#F6F7F9` — page background, cool newsprint gray-blue.
- **Sheet White** `#FFFFFF` — cards, tables, sheets.
- **Ink Navy** `#0B1220` — primary text, headline ink, inverted hero band.
- **Rule Line** `#D8DDE6` — hairline dividers between rows and sections.
- **Outline Strong** `#C3CAD6` — input and chip borders needing definition.

### Accent & Interactive
- **Signal Blue** `#1D3FBF` — primary actions, active toggles, the DotWay allocation segment, official dot-plot path. Reserved exclusively for interactive and DotWay-owned elements, never decoration.
- **History Slate** `#5B6B82` — previous dot plot, traditional 60/40 benchmark, muted metadata.

### Typography & Text Hierarchy
- **Ink Navy** `#0B1220` — headlines and stat values.
- **Secondary Ink** `#4B5565` — body copy, table tickers, captions.
- **Faint Ink** `#5B6B82` — timestamps and source notes (secondary role).

### Functional States
- **Hike Red** `#D92D20` — rate-hiking verdicts, duration danger, negative stress results, losses.
- **Cut Green** `#067647` — cut-cycle/duration-rebuild verdicts, positive 2Y net results.
- **Caution Amber** stays out of the palette: caution is communicated by red-vs-blue verdict framing and typography, not a third accent.

## 3. Typography Rules

### Hierarchy & Weights
- **Display serif (Newsreader, 700, tight leading)** only for the hero question and verdict headline — the two loudest lines on the page. Korean display falls back to a sturdy serif loaded for `ko` (Noto Serif KR).
- **Inter 800** for section headlines, stat values, table numbers, button labels.
- **Inter 400/700** for body and explanatory copy at 16/26.
- All figures tabular-nums; percentages and USD amounts always align on the decimal.

### Spacing Principles
- Tight letter-spacing on display and stats (-0.02em); normal on body.
- Numbers are set large and few: hero macro strip uses stat-lg, table cells stay body size but bold.

## 4. Component Stylings

### Buttons
- Small radius (8px), firm ink border on secondary, solid Signal Blue on primary, white text.
- Active toggle segments invert to Ink Navy or Signal Blue full-fill; inactive segments are white with secondary ink text.
- Minimum 40px height; presets are compact chips with tabular labels.

### Cards & Containers
- Sheet White cards, 12px radius, **1.5px solid ink-toned border** (`#0B1220` at low strength via outline) instead of soft shadows; elevation shadow only for the sticky dock and mobile bottom sheet.
- Section header pattern: small dot marker + Inter 800 headline + one-line secondary-ink subtitle, closed by a bold rule.
- The hero verdict sits in an inverted Ink Navy band: paper-white serif headline, verdict badge as a stamped pill (red for hike cycle, green for cut cycle), allocation bar below in Cash slate / Equities Signal Blue / Hedges red-or-green by verdict tone.

### Navigation
- Single sticky top bar: dual brand lockup (hub logo + DotWay wordmark with blue "Way"), freshness chip, locale switcher, Share / Copy USD Plan actions, theme toggle.
- On scroll the bar stays; the rate dock sticks directly beneath it on desktop.

### Inputs & Forms
- White fields, 1.5px outline border, Signal Blue focus ring, tabular numerals.
- Sliders: Signal Blue accent; each row is label / track / bold output on one ruled row.
- Mode toggle (Fed Dot Plot Auto / Custom Sliders) is a segmented pill group pinned in the dock.

### Domain-Specific Components
- **Allocation summary bar** — three-segment proportional bar (Cash slate `#64748B`, Equities Signal Blue, Hedges/Bonds verdict-toned), segment labels inside when wide enough.
- **Dot plot chart** — official path Signal Blue solid with dot markers, previous meeting History Slate dashed, custom scenario red; marker dots are the brand motif made literal.
- **Bond scenario cards** — three-up ledger cards; recommended card gets Signal Blue border + "Recommended" stamp; key-value rows separated by dashed rules; net-vs-principal is the largest number in the card, red or green.
- **Macro strip** — six ruled stat cells (FFR, 2027 Dot, 10Y/20Y, PCE/GDP, S&P 500, VIX) with small labels over stat-lg values; VIX caution flagged in Hike Red.

## 5. Layout Principles

### Grid & Structure
- Max content width 1120px, centered, 16–40px page margins.
- Single-column editorial flow: header → rate dock → hero verdict (inverted band) → buy-plan table → bond decision → charts (two-up) → FAQ → footer note.
- Charts two-up on desktop, stacked below 900px; bond cards three-up, stacked below 760px; macro strip six-up collapsing 3-up then 2-up.

### Whitespace Strategy
- 4px base unit; section gaps 24–32px; card padding 24px desktop / 16px mobile.
- Rules and alignment carry the structure, not margin soup: generous space above section headlines, tight rows inside tables/ledgers.

### Alignment & Visual Balance
- Left-aligned headlines and body (editorial column), right-aligned figures in tables and ledgers.
- The inverted hero band anchors the page top third; everything below returns to paper.

### Responsive Behavior & Touch
- Desktop dock collapses to a fixed bottom pill on mobile; slider panel becomes a bottom sheet with backdrop.
- Header actions hide behind the pill pattern under 640px except locale/theme; brand lockup compacts.
- Touch targets ≥40px; tables scroll horizontally inside their card on small screens.

## 6. Design System Notes for Stitch Generation

### Language to Use
Bold editorial financial broadsheet, ink-and-paper authority, oversized serif verdict headline, the dot plot as front-page graphic, ruled sections, tabular market-table figures, one signal color with functional red/green verdict semantics. Flat ruled surfaces over soft shadows; dots as recurring markers.

### Color References
- Signal Blue `#1D3FBF` (DotWay/interactive), Ink Navy `#0B1220` (ink/inverted band), Paper `#F6F7F9`, Sheet White `#FFFFFF`, History Slate `#5B6B82` / Cash `#64748B`, Hike Red `#D92D20`, Cut Green `#067647`, Rule `#D8DDE6`.

### Component Prompts
- "Inverted ink-navy hero band with oversized paper-white serif verdict headline, stamped verdict pill, three-segment allocation bar, and a six-cell macro stat strip below on ruled paper."
- "Market-table buy plan: ruled rows, right-aligned tabular USD amounts, budget preset chips, positive deltas in green and negative in red."
- "Three bond scenario ledger cards under a slider-driven simulator, recommended card outlined in signal blue with large net-result figure."

### Incremental Iteration
Keep all live data, controls, and copy from the source screen; redesign layout, hierarchy, and surface treatment only. Preserve EN/KO parity: identical structure, localized strings.
