---
name: visualize
description: >
  Create beautiful, self-contained HTML visualizations from any content or idea.
  Use for: slide decks, presentations, infographics, dashboards, flowcharts, diagrams,
  timelines, comparison tables, data visualizations, landing pages, one-pagers, org charts,
  mind maps, process flows, kanban boards, report summaries, or any visual that helps
  humans digest information faster. Trigger on requests like "visualize this," "make a deck,"
  "create a slide," "build an infographic," "show me a dashboard," "make this visual,"
  or any request to present information in a visual HTML format.
license: MIT
metadata:
  author: careerhackeralex
  version: 0.3.0
  category: document-creation
  tags: [visualization, html, slides, dashboard, infographic]
---

# Visualize

Turn any idea, data, or content into a stunning single-file HTML visualization.

## After Creating a File

**Always do BOTH of these after writing the HTML file:**

1. **Auto-open in browser:** Run `open <filename>.html` (macOS) or `xdg-open <filename>.html` (Linux) so the user sees it immediately
2. **Return the file path as a clickable URL:** Include `file://<absolute-path>` in your response so the user can click to open it

Example response after creation:
```
Created your visualization! Opening in browser now...
📄 file:///Users/you/project/my-dashboard.html
```

## Critical Requirements (NON-NEGOTIABLE)

⚠️ **EVALUATION FAILURE GUARANTEED WITHOUT THESE 8 ELEMENTS** ⚠️

**EVERY file MUST start from the skeleton template in [references/skeleton.md](references/skeleton.md) — copy the ENTIRE template, then add your content.**

1. **CSS Custom Properties:** Exact names required: `--bg, --surface, --surface-hover, --border, --text, --text-secondary, --accent, --accent-secondary, --positive, --negative, --warning` — NO other names (not --bg-primary, not --text-primary). **CRITICAL:** These exact property names are required for evaluation system compatibility.
2. **Utility Menu System (MANDATORY):** Complete `.viz-menu` element with `.viz-menu-toggle` button, `.viz-menu-dropdown` container, download PNG button (`onclick="downloadImage()"`), print button (`onclick="window.print()"`), and html-to-image CDN script (`<script src="https://cdn.jsdelivr.net/npm/html-to-image@1.11.11/dist/html-to-image.js"></script>`). **EVALUATION CRITICAL:** Menu system is automatically checked and WILL CAUSE FAILURES if missing.
3. **Theme Classes (EVALUATION CRITICAL):** Must explicitly define BOTH `.theme-light` and `.theme-dark` classes in stylesheet with complete custom property definitions.
4. **Semantic HTML:** `<main id="main-content">` element, **MANDATORY: Multiple `<section>` elements for major content blocks**, skip-to-content link.
5. **Chart.js Requirements (EVALUATION CRITICAL):** MUST include Chart.js CDN before closing `</head>`. IMMEDIATELY after, add `<script>Chart.defaults.animation = false;</script>`. Use ChartManager pattern for bulletproof integration.
6. **Responsive Design:** Section spacing ≥48px, NO horizontal overflow at 375px viewport, MANDATORY FONT-SIZE HIERARCHY: h1 ≥ 2.5rem, h2 ≥ 2rem, h3 ≥ 1.5rem, body = 1rem.
7. **Print & Accessibility:** `@media print` styles, `@media (prefers-reduced-motion: reduce)` with disabled animations.
8. **Entrance Animations (MANDATORY):** Must include entrance animations via `.animate` classes, `data-reveal` attributes, or CSS `@keyframes`.
9. **JavaScript Functions:** `cycleTheme()`, `toggleMenu()`, top-level variables use `var` not `let`/`const`.

## Core Principles

1. **Single-file HTML** — one `.html` file with inline CSS/JS. Opens in any browser, works offline, emails easily.
2. **Light theme optimized** — modern designs prioritize light mode quality. Dark theme available via toggle.
3. **Beautiful by default** — the first output should look professional with zero iteration.
4. **Content-first** — the visualization serves the message. Never sacrifice clarity for aesthetics.
5. **Responsive** — works on desktop, tablet, and mobile unless explicitly fixed-dimension.
6. **Visual restraint** — Professional designs avoid decorative elements that add noise.

## Output Rules

- Write ONE `.html` file to `~/Downloads/` (or user-specified path)
- Filename: descriptive kebab-case
- CDN libraries encouraged: Chart.js, D3.js, Mermaid, Three.js, Reveal.js, Leaflet, Tailwind CSS
- SVG for icons and simple graphics
- Prefer CSS animations over JS when possible

## Design System

**Theming System:** Class-based theming ONLY — `<html class="theme-dark">` or `<html class="theme-light">`
**Typography:** Inter font mandatory. For Korean content, use Noto Sans KR.
**Colors:** Dark: #0A0A0A bg, #EDEDED text. Light: #FAFAF9 bg, #0f172a text.
**Cards:** 8px radius, shadow-only hover, 1px solid var(--border).
**Animations:** CSS @keyframes for page-load, data-reveal + IntersectionObserver for scroll.

## Visualization Types

| Type | When to Use |
|------|-------------|
| **Slide Deck** | Presentations, pitches |
| **Infographic** | Data summaries, visual stories |
| **Dashboard** | Metrics, KPIs |
| **Flowchart** | Processes, architecture |
| **Timeline** | Chronological events |
| **Comparison** | Side-by-side analysis |
| **Data Viz** | Charts, data stories |
| **One-Pager** | Summaries, briefs |
| **Mind Map** | Concept relationships |
| **Kanban** | Status tracking |
| **Carousel Cards** | Social media |
| **Event Poster** | Conferences, meetups |
| **Resume/CV** | Job applications |
| **Org Chart** | Team structure |
| **Data Story** | Narrative + data |
| **Product Card** | Feature highlight, launch |

## Anti-Patterns

- No walls of text, tiny fonts, rainbow colors, placeholder content
- No over-engineering, cramped layouts, generic design
- Every output needs the hamburger menu and print styles
