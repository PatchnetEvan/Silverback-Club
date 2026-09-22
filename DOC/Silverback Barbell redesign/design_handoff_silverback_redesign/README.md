# Handoff: SilverBack Barbell Club — Site Redesign

## Overview
A four-screen redesign of silverbackbarbell.com. The site publishes a daily strength
workout for lifters training for longevity — an older-skewing but not exclusive audience.
The primary job of the homepage is to get a returning visitor into **today's workout** in
one click; every secondary path (archive, method/about) is subordinate to that.

## About the Design Files
The files in this bundle are **design references created in HTML** — prototypes showing
intended look and behavior, not production code to copy directly. The task is to
**recreate these designs in the target codebase's existing environment** (React, Next.js,
Astro, Vue, whatever the site runs on) using its established patterns, routing, CMS, and
component library. If no environment exists yet, choose the most appropriate framework
and implement there.

Specifically:
- The prototype is a single file with client-side screen switching. In production these
  are **four real routes**: `/`, `/workout/[slug]`, `/workouts`, `/about`.
- Workout content is hardcoded in the prototype. In production it comes from the CMS /
  database. The block → items data shape below is the contract.
- The prototype uses a drag-and-drop `<image-slot>` web component as a photo placeholder.
  **Do not ship it.** Replace each slot with a real responsive `<img>`/`<picture>`.

## Fidelity
**High-fidelity.** Final colors, typography, spacing, and interaction states. Recreate
pixel-faithfully using the codebase's existing libraries. Every value in this document is
literal and taken from the prototype source.

---

## Design Tokens

### Color (monochrome graphite + warm bone; no chroma anywhere by design)
| Token | Hex | Use |
|---|---|---|
| `bg/base` | `#161718` | Page background |
| `bg/deep` | `#0E0F10` | html/body behind page, footer |
| `bg/panel` | `#121314` | Alternating section bands, hero session card |
| `bg/row` | `#1A1C11`* | Workout exercise rows |
| `bg/hover` | `#1C1D1F` | Row & card hover |
| `border/hairline-dark` | `#232527` | Grid gaps inside workout block tables |
| `border/hairline` | `#2B2D2F` | Primary 1px dividers and section rules |
| `border/mid` | `#3A3C3F` | Card borders, inactive filter chips |
| `border/strong` | `#454749` | Secondary button outline |
| `text/faint` | `#3E4144` | Oversized ghost numerals (About principles) |
| `text/muted` | `#8C8F93` | Mono metadata, labels, dates |
| `text/body-dim` | `#A7AAAE` | Secondary body copy |
| `text/body` | `#BCBFC3` | Lead paragraphs |
| `text/nav` | `#C6C9CD` | Nav links |
| `text/strong` | `#D2D5D9` | Secondary button label |
| `text/list` | `#E1E4E8` | List item titles, exercise names |
| `text/primary` | `#EDEFF1` | Headings, default body text |
| `accent/bone` | `#E4E1D6` | THE accent: primary buttons, active chips, eyebrow text, links, logo mark |
| `accent/bone-hover` | `#FFFFFF` | Accent hover |
| `ink-on-accent` | `#121314` | Text on bone buttons |

\* `#1A1C11` is a carryover from an earlier palette; normalize it to `#1A1B1C` in production.

Header bar background is `rgba(15,16,10,0.92)` + `backdrop-filter: blur(10px)`.
Normalize to `rgba(14,15,16,0.92)` in production.

### Typography
Google Fonts: `Anton` (400), `IBM Plex Sans` (400/500/600), `IBM Plex Mono` (400/500).
Self-host in production.

| Role | Family | Size | Weight | Line-height | Letter-spacing |
|---|---|---|---|---|---|
| Hero H1 | Anton | `clamp(46px, 6.4vw, 92px)` | 400 | 0.94 | 0.005em |
| Page H1 (workout) | Anton | `clamp(34px, 5vw, 62px)` | 400 | 1.0 | 0.01em |
| Page H1 (archive) | Anton | `clamp(38px, 5.2vw, 64px)` | 400 | 1.0 | 0.01em |
| Page H1 (about) | Anton | `clamp(38px, 5.6vw, 70px)` | 400 | 1.0 | 0.01em |
| Section H2 | Anton | 32px | 400 | — | 0.01em |
| Card H2 | Anton | 29px | 400 | 1.08 | 0.01em |
| Block H2 (workout) | Anton | 26px | 400 | — | 0.01em |
| Sub H3 | Anton | 22–24px | 400 | — | 0.01em |
| Stat numeral | Anton | 24px | 400 | 1.0 | — |
| Ghost numeral | Anton | 36px | 400 | 0.9 | — |
| Lead paragraph | IBM Plex Sans | 19–20px | 400 | 1.55–1.6 | — |
| Body | IBM Plex Sans | 15–17px | 400 | 1.5–1.6 | — |
| Nav / button | IBM Plex Sans | 13–16px | 500–600 | — | 0.02–0.04em |
| Eyebrow / label | IBM Plex Mono | 10–12px | 400 | — | 0.14–0.24em, UPPERCASE |
| Data (sets/reps) | IBM Plex Mono | 12–13.5px | 400 | — | — |

Headings use `text-wrap: balance`; paragraphs use `text-wrap: pretty`.
All Anton headings are authored in **uppercase copy**, not `text-transform` — except the
About H1 and the About CTA H2, which are sentence case on purpose.

### Layout & spacing
- Content max-width **1240px**, horizontal padding **28px**. Workout and About article
  columns narrow to **1100px** / **1000px**.
- Vertical section rhythm: **72px** top/bottom standard, **88–96px** for hero and final CTA.
- Sections separated by `border-bottom: 1px solid #2B2D2F`, alternating `#161718` / `#121314`.
- Spacing scale in use: 6, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 38, 44, 48, 56, 64, 72, 88, 96.
- **Border radius: 2px on buttons and chips. Nothing else is rounded** (except the 34px
  circular logo mark). This is deliberate — no soft cards.
- Only shadow in the system: hero session card, `0 24px 60px rgba(0,0,0,0.45)`.
- Hairline "table" grids are built as `display:grid; gap:1px; background:<border>` with
  opaque cells — reproduce or swap for real borders, your call.

---

## Screens

### 1. Header (all screens, sticky)
Sticky top, z-index 50, translucent `rgba(15,16,10,0.92)` + 10px backdrop blur,
1px bottom hairline. Inner row: max-width 1240px, padding 16px 28px, flex, gap 32px.

- **Logo (left):** 34px circle, `2px solid #E4E1D6`, containing a 16×4px bone bar (radius
  1px) — an abstract barbell. Beside it, two stacked lines: "SILVERBACK" (Anton 17px,
  0.06em) over "BARBELL CLUB" (Mono 9.5px, 0.22em, `#8C8F93`). Whole lockup links home.
  *If a real SilverBack logo exists, swap it in — this mark is a placeholder.*
- **Nav (right, `margin-left:auto`):** Today · Workouts · About · 3-2-1 Log, 14px/500,
  `#C6C9CD`, gap 28px. Then the primary CTA **START TODAY** — 13px/600, 0.04em, bone
  `#E4E1D6` fill, `#121314` text, padding 10px 18px, radius 2px, hover `#FFFFFF`.
- Below 620px the nav wraps to a full-width second line, left-aligned, gap 16px.

### 2. Homepage (`/`)
**Purpose:** a returning lifter starts today's session in one click; a newcomer understands
the premise in one screen.

**a. Hero** — full-bleed background photo at `opacity: 0.32`, overlaid with
`linear-gradient(90deg, #161718 32%, rgba(22,23,24,0.72) 62%, rgba(22,23,24,0.35) 100%)`
so the left column stays legible. Content grid `1.15fr / 0.85fr`, gap 56px,
`align-items: end`, padding 96px 28px 88px.
- Left: mono eyebrow "STRENGTH FOR THE LONG RUN" (bone, 0.24em) → H1
  "LIFT WELL. / KEEP LIFTING. / FOR DECADES." (hard line breaks) → 19px lead,
  max-width 52ch → two buttons.
- Primary button: bone fill, 16px/600, padding 18px 30px, radius 2px, label
  "Start today's session" + "→" glyph, gap 12px. Secondary: `1px solid #454749`,
  `#D2D5D9` text, padding 18px 26px; hover border → `#E4E1D6`.
- Right: **today's session card** — `#121314`, `1px solid #3A3C3F`, plus a
  `3px solid #E4E1D6` top edge; padding 30px 30px 26px; the 24/60 shadow; hover border
  → bone. Contains: mono row "TODAY'S SESSION" (bone) / date (`#8C8F93`); Anton 29px
  title; 15px description; a 3-column 1px-gap stat grid (8 BLOCKS / 60–75 MINUTES /
  4 RIR TARGET — Anton 24px numeral over Mono 10px 0.14em label); a bone footer row
  "Open the session →". Entire card is clickable.

**b. Three-principle band** — `#121314`, 3 equal columns divided by 1px verticals, padding
44px. Each: mono "01 / LOAD" (bone, 0.2em), Anton 22px heading, 15px body `#A7AAAE`.
Copy: LOAD / "Heavy enough. Never reckless." · JOINTS / "Mobility is part of the work." ·
RHYTHM / "Deload weeks are scheduled." Collapses to one column below 880px with
horizontal rules instead of verticals.

**c. "TODAY, BLOCK BY BLOCK"** — section head with "Full session →" link on the right.
Grid `repeat(auto-fill, minmax(250px, 1fr))`, 1px gaps over `#2B2D2F`. One cell per block:
mono index, Anton 19px block name, mono scheme, then a 13px summary listing the first two
exercise names plus "+N". Every cell links to the workout. *Toggleable — see Config.*

**d. "Who this is for"** — `#121314`, `0.9fr / 1.1fr` split, gap 56px. Left: a 4:3 photo.
Right: mono eyebrow, Anton `clamp(30px,3.4vw,46px)` heading "You've got decades of lifting
left. Train like it.", 17px body, "Read the method →" link.

**e. "RECENT SESSIONS"** — a 5-row list (count configurable 3–7), each
`grid-template-columns: 120px 1fr auto`, padding 20px 12px, `border-top: 1px solid #2B2D2F`,
hover `#1C1D1F`: mono date / 17px title / mono duration. "Full archive →" in the head.

### 3. Workout (`/workout/[slug]`)
**Purpose:** execute the session. Scannable top to bottom on a phone at the rack.

- Header band `#121314`: "← ALL WORKOUTS" (mono, `#8C8F93`) → mono date + phase
  ("SEPTEMBER 20, 2026 · DELOAD WEEK", bone) → H1 → 18px goal paragraph, max-width 68ch →
  a mono meta row: "8 BLOCKS  60–75 MIN  4 RIR TARGET" (last one bone), gap 28px.
- Then one section per block, each `border-bottom: 1px solid #2B2D2F`, padding 34px 0:
  header line = mono index (bone) + Anton 26px block name + mono scheme pushed right;
  body = a 1px-gap stack of exercise rows on `#232527`, cells `#1A1C11`, padding 15px 18px,
  `space-between`: exercise name 16px `#E1E4E8` / prescription Mono 13.5px bone, `nowrap`.
- Footer: primary "Log this session in 3-2-1 →" + secondary "Previous session".

### 4. Archive (`/workouts`)
Header band with H1, 18px lead, and a filter chip row: ALL · LOWER · PUSH · PULL ·
CONDITIONING · MOBILITY. Chips are Mono 11.5px/0.12em, padding 9px 16px, radius 2px;
inactive = transparent on `1px solid #3A3C3F`, `#A7AAAE` text; active = bone fill,
`#121314` text. Below: rows of `130px 1fr 120px 90px` — date / title / tag (bone) /
duration (right-aligned) — padding 22px 12px, bottom hairline, hover `#1C1D1F`.

### 5. About (`/about`)
- Editorial hero, 1000px column, padding 88px 28px 72px: mono "THE METHOD" eyebrow, H1
  "We train for the next twenty years, not the next twelve weeks." (sentence case),
  20px lead at 62ch.
- Full-bleed 420px photo band.
- Four principles on `#121314`, each `80px / 1fr` with a 36px Anton ghost numeral in
  `#3E4144`, Anton 24px title, 16.5px body at 60ch, separated by top hairlines.
  Titles: "Reps in reserve, always" · "Mobility inside the session" · "Planned deloads" ·
  "Nothing complicated".
- Centered closing CTA: "Today's session is already written." + primary button.

### 6. Footer (all screens)
`#0E0F10`, top hairline, padding 48px 28px, space-between. Left: Anton 18px
"SILVERBACK BARBELL CLUB" over Mono 11.5px/0.14em "STRENGTH FOR THE LONG RUN".
Right: Today · Workouts · About · 3-2-1 Log · "Bolt Training ↗", 14px `#A7AAAE`.

---

## Interactions & Behavior
- **Navigation:** in the prototype, screen switching is React state + `window.scrollTo(0,0)`.
  In production these are routes; preserve the scroll-to-top on navigate.
- **Clickable surfaces:** the whole today's-session card, every block cell, every recent-session
  row, every archive row. Give each a real `<a>` wrapper for keyboard and middle-click.
- **Hover states:** rows and block cells → background `#1C1D1F`; bone buttons → `#FFFFFF`;
  outlined button → border `#E4E1D6`, text `#EDEFF1`; session card → border `#E4E1D6`.
  No transition durations were specified; **120ms ease-out** on color/border is appropriate.
- **Archive filtering:** client-side on a single `tag` field, "ALL" shows everything.
  Only one tag active at a time. No empty state was designed — add
  "No sessions in this category yet." in `#A7AAAE` at the list's typographic scale.
- **Focus states were not designed.** Add a visible `2px #E4E1D6` focus ring
  (`outline-offset: 2px`) on all links, buttons, and chips. This is required, not optional —
  see Accessibility.
- **Responsive:** breakpoints at **880px** (hero split, 3-col band, and both row types
  collapse; the stat grid goes 2-up) and **620px** (nav wraps full-width). The archive and
  recent rows reflow so the title takes its own full-width line below the date. Everything
  else is fluid — no fixed widths on text containers.
- No loading, error, or form states exist in this design; none are needed for these four screens.

## State Management
Minimal.
- `screen` — replaced by the router in production.
- `filter: string` — active archive tag, default `"ALL"`, client-side only.

Data requirements:
- **Today's workout** for the homepage hero and the block-by-block grid.
- **Recent sessions** list (5 by default, excluding today) for the homepage.
- **Full archive** list for `/workouts`.
- **One workout by slug** for the detail page.

Workout shape:
```ts
type Workout = {
  slug: string;
  date: string;          // "SEP 20, 2026" — display format is uppercase, comma after day
  title: string;         // uppercase display, e.g. "RESET THE RACK — DELOAD SQUAT + HIP STRENGTH"
  shortTitle: string;    // "RESET THE RACK" — used on the hero card
  phase?: string;        // "DELOAD WEEK"
  tag: 'LOWER' | 'PUSH' | 'PULL' | 'CONDITIONING' | 'MOBILITY';
  duration: string;      // "60–75 min"  (en dash)
  rirTarget: number;     // 4
  summary: string;       // hero card description, ~1 sentence
  goal: string;          // full paragraph on the detail page
  blocks: Block[];
};
type Block = {
  num: string;           // "01"
  name: string;          // "Warm-Up" — rendered uppercase
  scheme: string;        // "3 sets · Rest 120–150s"
  items: { name: string; detail: string }[];  // detail e.g. "5 · 4 RIR", "30s/side"
};
```
Note the typographic conventions in the data itself: en dashes in ranges, "·" as the
separator inside scheme and detail strings, em dash in workout titles. Keep them.

## Configuration
Two authoring toggles exist in the prototype and should map to CMS settings or props:
- `showSessionPreview: boolean` (default `true`) — show/hide the homepage
  "TODAY, BLOCK BY BLOCK" section.
- `recentCount: 3–7` (default `5`) — number of rows in "RECENT SESSIONS".

## Accessibility
The palette is intentionally monochrome, so **contrast and focus carry all the meaning that
color usually would.** Do not weaken either.
- Verified ratios on `#161718`: `#EDEFF1` ≈ 15.4:1, `#BCBFC3` ≈ 9.4:1, `#A7AAAE` ≈ 7.3:1,
  `#8C8F93` ≈ 5.0:1. All pass AA for body text. Do not introduce any dimmer grey for text.
- The audience skews older. **Do not reduce any body size below the values in the type
  table**, and keep the 16px+ tap/click targets on rows and chips.
- Mono eyebrow text at 10–12px is decorative metadata only; never put essential
  instructions there.
- Add the focus ring described above. Provide real `<a href>` for all clickable rows and
  cards, and `<button>` for the filter chips.
- Give the hero image `alt=""` (decorative); the About and "who this is for" photos need
  real alt text.

## Assets
- **No photography is included.** Three image placeholders are present, sized and
  positioned; supply real photos and delete the placeholder component:
  | Slot id | Screen | Treatment |
  |---|---|---|
  | `sb-hero` | Home hero | Full-bleed, `object-fit: cover`, opacity 0.32 under a left-to-right dark gradient. Wants a wide, dark, low-detail rack or plate shot. |
  | `sb-home-2` | Home "who this is for" | 4:3, `object-fit: cover`. Equipment detail. |
  | `sb-about` | About | Full-bleed band, 420px tall, `object-fit: cover`. Gym interior. |
  Direction agreed with the client: **equipment and gym shots, no people.**
- **Logo:** the circular barbell mark is a placeholder built from two divs. Replace with
  the real brand asset.
- **Icons:** none. All arrows are the text glyphs "→" and "↗". Substitute icon components
  if the codebase has them.
- **Fonts:** Anton and IBM Plex Sans/Mono from Google Fonts in the prototype; self-host.

## Files
- `SilverBack Barbell.dc.html` — the complete design, all four screens. Open it directly
  in a browser. Screens switch via the header nav and any linked card or row.
- `image-slot.js` — the placeholder photo component. **Prototype-only; do not port.**
- `support.js` — prototype runtime. **Do not port.**

The design markup uses inline styles throughout and a small set of `data-r="…"` attributes
that drive the responsive overrides in the `<style>` block at the top of the file
(`split`, `cols3`, `arow`, `rrow`, `stats`, `nav`, `navrow`). Those attributes are a
prototype mechanism — translate them into ordinary component-scoped CSS.
