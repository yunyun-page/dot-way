# DotWay — Current Design (extracted before redesign)

Source: `src/ui/tokens/theme.css`, `src/layouts/BaseLayout.astro`, `src/ui/components/*` (2026-12-15).

- Colors: bg `#F8FAFC`, card `#FFFFFF`, border `#E2E8F0`, text `#0F172A`, muted `#475569`, gain `#047857`, loss `#E11D48`, warn `#92400E`, brand `#2563EB`. Dark theme via `[data-theme="dark"]`: bg `#0B1120`, card `#111827`, border `#1F2937`, text `#F8FAFC`, muted `#94A3B8`.
- Typography: Inter (EN) / Pretendard (KO) stacks declared in CSS (no webfont loaded); hero title clamp(26px, 4.5vw, 40px), section `h2` 18px, stat values 18px/800.
- Shapes: radius 14px cards, 10px buttons, pill chips/badges; soft shadow `0 8px 30px rgba(15,23,42,.08)`.
- Layout: `.dw-wrap` max-width 1080px; sticky 64px header; sticky desktop rate dock, mobile bottom pill + bottom sheet; macro strip 4-col (2-col mobile); bond cards 3-col; chart grid 2-col; single breakpoint 640px.
- Components: `DotWayApp` (header, dock, hero, allocation, bond panel, charts, FAQ), `HeroVerdict`, `FloatingRateDock`, `AllocationTable`, `BondComparePanel`, `MacroCharts` (Chart.js canvas), `SeoFaqSection`, `LocaleSwitcher`.
