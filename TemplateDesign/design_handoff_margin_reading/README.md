# Handoff: Margin — Indie Reading App

## Overview

**Margin** is a reading app for people who treat books as long, slow companions. It is positioned as the quiet alternative to the infinite feed: paper-textured surfaces, serif typography, drop caps, and marginalia instead of comments and likes.

The design covers five core screens of a mobile iOS application:

1. **Shelf** — home / continue reading
2. **Read** — the chapter reader
3. **Marginalia** — highlights and notes for one book
4. **Discover** — editorial book recommendations and a purchase feature
5. **Library** — the full collection, filterable

Everything here is a **visual and behavioral reference**. It is not production code.

---

## About the Design Files

The files in this bundle are **design references created in HTML**. They are prototypes showing the intended look, typography, and behavior of the product — a static showcase canvasing the five screens side by side inside faux iPhone frames. They are **not production code to copy directly**.

Your task is to **recreate these HTML designs in the target codebase's existing environment** — React, React Native, SwiftUI, Flutter, native, etc. — using that environment's established patterns, component library, navigation primitives, and state conventions. If no environment exists yet, choose the most appropriate framework for the project and implement the designs there.

Specifically:

- Do **not** ship the HTML. Do **not** reuse the showcase shell (`.showcase`, `.phone`, `.phone-rail`, the footer strip). That chrome exists only to present five screens at once on a desktop canvas.
- Do **not** port the phone bezel, dynamic island, status bar, or home indicator into the app. On a real device those are provided by the OS. They are drawn in the reference only so the mock reads as a phone.
- **Do** recreate each screen's internal layout, type scale, color values, and spacing faithfully.
- The reference HTML is **fully static** — there is no navigation, no state, no interactivity. Any behavior described under [Interactions & Behavior](#interactions--behavior) is *intended* behavior that does not exist in the mock. Implement it.

---

## Fidelity

**High-fidelity (hifi).** These are pixel-final mockups with the final color palette, typefaces, type sizes, spacing values, and component treatments. Recreate the UI pixel-perfectly using the codebase's existing libraries and patterns where they map cleanly; where they don't, implement the values specified below directly.

Every measurement, hex value, and string in this document was read from the reference implementation and can be trusted.

**Exception — book covers.** The three cover images are placeholder stand-ins (see [Assets](#assets)). Real cover artwork comes from the publisher/API at build time. Keep the aspect ratios, shadows, and corner behavior identical.

---

## Screens / Views

### Screen dimensions

All values below are authored against the **screen content area** — the area inside the phone bezel:

| Property | Value |
|---|---|
| Phone shell (outer) | 320 × 695 px |
| Bezel thickness | 10 px, radius 50 px, fill `#0a0a0a` |
| Screen (inner) | **300 × 675 px**, radius 40 px |
| Status bar | 50 px tall, padding `16px 28px 0`, 14 px / 600 weight |
| Content top offset | 60 px from the bottom of the status bar (i.e. `60px` top padding on every screen body) |
| Content horizontal padding | 22 px (Shelf, Marginalia, Discover, Library) / 24–26 px (Reader — see spec) |
| Content bottom padding | 30 px |

Treat 300 × 675 as the reference viewport. On a real device this maps to `width: 100%`, safe-area-aware insets, and `flex: 1` scroll regions. Do not scale the layout — let it reflow.

---

### 1 — Shelf (Home)

**Purpose.** Resume the current book in one tap, see what's next on the shelf.

**Layout.** Single vertical column, `padding: 60px 22px 30px`, `flex: 1`, `overflow: hidden`. Four stacked blocks:

#### 1a. Greeting line
- Text: `THURSDAY · 09:14`
- IBM Plex Sans, 11 px, weight 400, `letter-spacing: 0.18em`, uppercase, `opacity: 0.55`, color `#1f1c12`
- Content is dynamic: weekday · time, uppercased, separated by ` · ` (thin spaces around a middot)
- → In production, derive from device locale/time. Do not hardcode "Thursday".

#### 1b. Page title
- Markup: `Welcome back,` `<br>` `Lena` (second word is italic + accent)
- EB Garamond, **32 px**, weight 400, `line-height: 1.05`, `letter-spacing: -0.01em`
- Color `#1f1c12`; the name is `font-style: italic` and color `#6e371b`
- Margin: `4px 0 18px`
- Name is dynamic user data.

#### 1c. "Continue reading" card
- Container: fill `#e8dec6`, `border-radius: 14px`, `padding: 16px`, `display: flex`, `gap: 14px`, `margin-bottom: 18px`
- **Cover image** — 64 × 90 px, `object-fit: cover`, `box-shadow: 0 4px 12px rgba(0,0,0,0.15)`, `flex-shrink: 0`, square corners (no radius)
- **Info column** — `flex: 1`, vertical, `justify-content: space-between`
  - Overline `CONTINUE READING`: IBM Plex Sans 9 px / 400, `letter-spacing: 0.22em`, uppercase, color `#6e371b`
  - Title `The Half Known Life` (breaks onto 2 lines; the reference hard-breaks after "Known"): EB Garamond **17 px**, italic, `line-height: 1.1`, `margin-top: 4px`, color `#1f1c12`
  - Author `Pico Iyer`: IBM Plex Sans 10 px, `opacity: 0.6`, `margin-top: 4px`
  - Progress track: `height: 2px`, fill `rgba(31,28,18,0.15)`, `margin-top: 8px`, full width. Filled portion is a pseudo-element from `left: 0` at **32%** width, color `#6e371b`, and is inset-none (full 2 px height)
  - Progress label `page 84 of 264 · 32%`: EB Garamond, **italic**, 10 px, `opacity: 0.55`, `margin-top: 4px`
- Whole card is a tap target → Reader (screen 2)

#### 1d. Shelf list
- Section header `On your shelf`: EB Garamond, **italic**, 16 px, weight 400, `margin-bottom: 10px`, color `#1f1c12`
- Rows: `display: flex`, `gap: 12px`, `padding: 10px 0`, `align-items: center`
  - Dividers: `border-top: 1px dashed rgba(31,28,18,0.18)` on every row; the **first** row uses a solid `1px solid rgba(31,28,18,0.3)` instead
  - Row number: EB Garamond, italic, 12 px, `opacity: 0.4` — values `02`, `03`, `04`
  - Cover thumb: 38 × 54 px, `object-fit: cover`, `box-shadow: 0 2px 6px rgba(0,0,0,0.15)`, `flex-shrink: 0`, no radius
  - Info column `flex: 1`
    - Title: EB Garamond 14 px, weight 400, `line-height: 1.1`; **one word per title is italic** — `Pilgrim at Tinker Creek` → *Pilgrim*; `A Room of One's Own` → *One's*; `Letters to a Young Poet` → *Letters*
    - Author: IBM Plex Sans 10 px, `opacity: 0.55`, `margin-top: 3px` — `Annie Dillard`, `Virginia Woolf`, `R. M. Rilke`

**Copy used (exact):**
```
THURSDAY · 09:14
Welcome back,
Lena
CONTINUE READING
The Half Known Life
Pico Iyer
page 84 of 264 · 32%
On your shelf
02  Pilgrim at Tinker Creek — Annie Dillard
03  A Room of One's Own — Virginia Woolf
04  Letters to a Young Poet — R. M. Rilke
```

---

### 2 — Reader

**Purpose.** Read a chapter with maximum typographic comfort. Structure is an editorial page, not an app screen.

**Layout.** `padding: 60px 0 30px`, `flex: 1`, `overflow: hidden`, `display: flex`, `flex-direction: column`. Three vertical regions: a top toolbar, a body, a footer pinned to the bottom (`margin-top: auto`).

#### 2a. Top toolbar
- `padding: 0 24px`, `display: flex`, `justify-content: space-between`, `align-items: center`, `margin-bottom: 18px`
- Left: back chevron `←` as a **text glyph**, 18 px, `opacity: 0.65`, color `#1f1c12`
- Center: `PAGE 84 · 32%` — IBM Plex Sans 10 px, `letter-spacing: 0.2em`, uppercase, `opacity: 0.55`
- Right: `Aa` — type-settings affordance, 14 px, `opacity: 0.6`

#### 2b. Chapter body
- `padding: 0 26px`, EB Garamond throughout
- Chapter kicker `CHAPTER FOUR`: IBM Plex Sans 11 px, `letter-spacing: 0.3em`, uppercase, color `#6e371b`, `margin-bottom: 6px`
- Headline: `The slow weather of attention` — EB Garamond **24 px**, **italic**, weight 400, `line-height: 1.05`, `margin-bottom: 18px`, color `#1f1c12`
  - The headline carries a nested `<span class="num">FOUR</span>` rendered as a **block** above it: IBM Plex Sans 11 px, uppercase, `letter-spacing: 0.2em`, `opacity: 0.55`, `margin-bottom: 6px`. So the visible order is: `CHAPTER FOUR` → `FOUR` → italic headline. Yes, both are shown — it reads as a section numeral and a chapter kicker. Preserve it as built, or consolidate if you prefer; see [Known Constraints](#known-constraints).
- Body copy: EB Garamond **14 px**, `line-height: 1.65`, `color: #1f1c12`, `text-wrap: pretty`, paragraphs with `margin-bottom: 12px`
- **Drop cap**: `::first-letter` — 52 px, `float: left`, `line-height: 0.85`, `margin-right: 8px`, `margin-top: 4px`, color `#6e371b`, applied to the first paragraph of the chapter
- Inline emphasis in copy is italic (`What you turn toward, you become.`)

**Copy used (exact):**
```
CHAPTER FOUR
FOUR
The slow weather of attention

In the half-known life, I have noticed, the things we look at
directly tend to look back. There is a slow weather of attention —
a kind of light that gathers around what we are willing to wait with.

A teacher of mine once said: What you turn toward, you become.
```
(Second paragraph's quote portion is italic.)

#### 2c. Footer / page position
- `padding: 0 24px`, `margin-top: auto`, `display: flex`, `align-items: center`, `justify-content: space-between`
- Labels `iv` and `vii`: IBM Plex Sans 10 px, uppercase, `letter-spacing: 0.1em`, `opacity: 0.55`
- Between them: a rule — `flex: 1`, `height: 2px`, fill `rgba(31,28,18,0.15)`, `margin: 0 14px`, with a filled `32%` accent (`#6e371b`) segment from the left
- Roman numerals signal chapter-relative position — intentional literary touch. Keep them.

---

### 3 — Marginalia

**Purpose.** Review everything you marked in the current book — highlights and your own notes in one chronological stack.

**Layout.** `padding: 60px 22px 30px`, `flex: 1`, `overflow: hidden`.

#### 3a. Header
- Title `Marginalia.` — EB Garamond **28 px**, weight 400, `letter-spacing: -0.01em`, color `#1f1c12`; the trailing **period is italic and accent-colored** (`#6e371b`). It is styled by wrapping `.` in the `<em>`.
- Subtitle `28 highlights · 4 notes — Half Known Life`: IBM Plex Sans 11 px, `opacity: 0.55`, `letter-spacing: 0.05em`, `margin: 4px 0 18px`

#### 3b. Annotation stack
Each entry:
- Container: `padding: 12px 14px`, `border-left: 3px solid #6e371b`, background `rgba(110,55,27,0.04)`, `margin-bottom: 12px`. No border radius — square corners, left rule only.
- Quote: EB Garamond **14 px**, `line-height: 1.5`, **italic**, color `#1f1c12`
- Meta: IBM Plex Sans 9 px, `letter-spacing: 0.18em`, uppercase, `opacity: 0.55`, `margin-top: 6px`

**Note variant** (`.note` — your own annotation):
- Background becomes `#e8dec6` (solid paper-2, no accent tint)
- `border-left-color: #1f1c12` (ink, not accent)
- Quote becomes **upright** (not italic) at **13 px**
- Text is prefixed with `↳ ` (the "return" arrow glyph) to signal it's a response to the highlight above it

**Copy used (exact) — 4 entries, in this order:**
| # | Variant | Quote | Meta |
|---|---|---|---|
| 1 | highlight | `What you turn toward, you become.` | `CH. 4 · P. 84` |
| 2 | note | `↳ Reminds me of Simone Weil's idea of attention as the rarest form of generosity.` | `YOUR NOTE · TUE` |
| 3 | highlight | `A teacher of mine once said: what you turn toward, you become.` | `CH. 4 · P. 84` |
| 4 | highlight | `There is a slow weather of attention — a kind of light that gathers around what we are willing to wait with.` | `CH. 4 · P. 83` |

Subtitle math is inconsistent with the visible list (28 highlights / 4 notes vs. 3 highlights / 1 note shown) — that's a scroll-view header over a truncated list. Implement the header as real counts from the data model.

---

### 4 — Discover

**Purpose.** Editorial recommendations ("Books we're loving") plus one featured title available to buy in paper.

**Layout.** `padding: 60px 22px 30px`, `flex: 1`, `overflow: hidden`.

#### 4a. Header
- Eyebrow `DISCOVER · APRIL EDITION`: IBM Plex Sans 10 px, `letter-spacing: 0.3em`, uppercase, `opacity: 0.55`
- Headline `Books we're loving` — EB Garamond **28 px**, weight 400, `line-height: 1.05`, `letter-spacing: -0.01em`; "loving" is italic + accent `#6e371b`
- Margin: `4px 0 18px`

#### 4b. Horizontal cover strip
- `display: flex`, `gap: 10px`, `margin-bottom: 18px`, `overflow-x: auto` (horizontally scrollable; scrollbars hidden)
- Each card: fixed `width: 90px`, `flex-shrink: 0`
  - Cover: `width: 100%`, `aspect-ratio: 2/3`, `object-fit: cover`, `box-shadow: 0 6px 16px rgba(0,0,0,0.18)`, square corners
  - Title: EB Garamond **italic** 12 px, `line-height: 1.1`, `margin-top: 8px`
  - Author: IBM Plex Sans 9 px, `opacity: 0.55`, `margin-top: 2px`, `letter-spacing: 0.05em`, rendered as initials + surname, uppercased *by content* (`P. IYER`, `A. DILLARD`, `V. WOOLF`, `R. RILKE`)
- Card titles in the strip are single words, italic: *Half Known*, *Pilgrim*, *Room*, *Letters*

#### 4c. Editor's pick feature
- Container: fill `#e8dec6`, `border-radius: 14px`, `padding: 16px`, `display: flex`, `gap: 14px`
- Cover: 80 × 110 px, `object-fit: cover`, `box-shadow: 0 4px 12px rgba(0,0,0,0.15)`, square corners
- Info column `flex: 1`
  - Tag `EDITOR'S PICK`: IBM Plex Sans 9 px, `letter-spacing: 0.2em`, uppercase, color `#6e371b`
  - Name `Pilgrim at Tinker Creek` — EB Garamond **17 px**, italic, `line-height: 1.1`, `margin: 4px 0`; "Tinker" is wrapped in italic within the italic line (the reference nests `<em>` — in practice this is a no-op visually, simplify to a single italic run)
  - Byline `By Annie Dillard · 1974`: IBM Plex Sans 11 px, `opacity: 0.65`
  - Price `$ 18.40 · paper` — EB Garamond, **italic**, **16 px**, color `#6e371b`, `margin-top: 6px`. Note the deliberate space after the `$`, and that the binding format is part of the price string.

---

### 5 — Library

**Purpose.** The whole collection at a glance, filtered by reading status.

**Layout.** `padding: 60px 22px 30px`, `flex: 1`, `overflow: hidden`.

#### 5a. Header
- Title `My library` — EB Garamond **28 px**, weight 400, `letter-spacing: -0.01em`; "library" italic + accent (the reference splits as `My <em>library</em>`)
- Subtitle `142 books · 38 finished this year`: IBM Plex Sans 11 px, `opacity: 0.55`, `letter-spacing: 0.05em`, `margin: 4px 0 18px`

#### 5b. Filter tabs
- `display: flex`, `gap: 16px`, `margin-bottom: 18px`, font-size 13 px, `letter-spacing: 0.05em`
- Labels: `All`, `Reading`, `Finished`, `To read`
- Default state: `opacity: 0.55`, `padding-bottom: 4px`
- Active state: `border-bottom: 2px solid #6e371b`, `opacity: 1`, color `#6e371b`
- Active in the mock: **`All`**
- Tabs are text-only — no pills, no fill, no radius. The underline is the entire affordance.

#### 5c. Cover grid
- `display: grid`, `grid-template-columns: repeat(3, 1fr)`, `gap: 12px 10px`
- Cell: cover `width: 100%`, `aspect-ratio: 2/3`, `object-fit: cover`, `box-shadow: 0 4px 12px rgba(0,0,0,0.18)`, square corners
- Single-word italic caption beneath, EB Garamond **italic** 12 px, `line-height: 1.1`, `margin-top: 6px`
- 6 cells, 2 rows: *Half Known*, *Pilgrim*, *Room*, *Letters*, *Walden*, *Solitude*

---

## Interactions & Behavior

> **None of this exists in the reference HTML.** The mock is five static frames. Everything in this section is the intended behavior — build it.

### Navigation model
A bottom tab bar is **not** drawn in the mock (the screens are presented in isolation). The product needs one. Recommended tabs, matching the four primary destinations:

`Shelf` · `Library` · `Discover` · `Marginalia` — with the Reader pushed on top of Shelf (full-screen, tab bar hidden) since reading should be immersive.

If the codebase already has a tab bar, use it and map these destinations onto it. If not, build a minimal one that matches this design language: no icons-with-labels-in-a-row cliché if avoidable — a text-only tab bar in IBM Plex Sans 10 px uppercase with `letter-spacing: 0.18em`, active in `#6e371b`, inactive at `opacity: 0.5`, separated by a `1px solid rgba(31,28,18,0.15)` top rule, sitting on `#f4ecdc`, 49 px + safe area.

### Screen-to-screen flows

| Trigger | Destination | Transition |
|---|---|---|
| Tap "Continue reading" card (1c) | Reader, resuming at saved page | Push. Content cross-fades 220 ms (`ease-out`); the cover image scales from its card size to full-bleed as a shared-element transition if the platform supports it (iOS: `.matchedGeometry`; web: FLIP). Otherwise simple push. |
| Tap a shelf row (1d) | Reader, at page 1 of that book | Push |
| Tap `←` in Reader toolbar | Back to previous screen | Pop |
| Tap `Aa` in Reader | Type settings sheet | Sheet rises from bottom, 320 ms `cubic-bezier(0.32, 0.72, 0, 1)` |
| Tap a library cover (5c) | Reader (if owned) or Discover detail | Push |
| Tap a discover cover (4b) | Book detail | Push |
| Tap editor's pick (4c) | Book detail with purchase CTA | Push |
| Tap a tab in Library (5b) | Re-filter grid | See below |
| Tap a marginalia entry (3b) | Reader, scrolled to that page with the highlight visible | Push |

### Reader-specific behavior

- **Paginate, don't scroll infinitely.** This is a long-reading product; the footer roman-numeral/position rule implies a page model. Swipe left/right = next/prev page; the footer progress rule and `PAGE n · pct` update on change.
- **Persist reading position** on every page turn (debounced ~500 ms). Restore on cold launch straight to the Reader if the app was closed mid-chapter; otherwise restore the Shelf's "continue reading" card.
- **Tap the center of the page** to toggle chrome (toolbar + footer) — standard reader convention, and consistent with the minimal chrome shown here.
- **Type settings** (`Aa`): expose font size (14–20 px in 1 px steps, body copy scales, drop cap scales proportionally at ~3.7×), and line height (1.45 / 1.65 / 1.85). Persist globally.
- **Select text → highlight.** On selection, show a small actions affordance offering *Highlight* and *Note*. Highlighting appends to Marginalia with chapter + page meta. Note opens a text input; on save, the note appears beneath the highlight with the `↳` prefix.
- Selection color: `rgba(110,55,27,0.18)` (accent at low alpha over paper).

### Library filter behavior

- Switching a tab re-flows the grid. Do not animate layout slot-by-slot — cross-fade the grid container over 160 ms, `ease-out`, and let items enter with a 12 px upward fade, 30 ms stagger, 220 ms each.
- Empty state (a filter with no books): centered, EB Garamond italic 16 px, `opacity: 0.55`, e.g. `Nothing finished yet.` No illustration needed.
- Counts in the subtitle (`142 books · 38 finished this year`) are live and reflect the whole collection, not the active filter.

### Hover / press states
This is a touch product; equivalents:

- **Cards** ("continue reading", editor's pick): on press, scale `0.985` over 120 ms, `ease-out`. No color change.
- **Covers** (grid, strip, thumbs): on press, `opacity: 0.85` plus the `0.985` scale. No overlay.
- **List rows**: press fill `rgba(31,28,18,0.04)` over 100 ms, full-bleed within the content padding.
- **Tabs**: press dips `opacity` by `0.15`. Active state is the persistent accent underline only.
- **`←` / `Aa`**: press `opacity` to `0.4` from `0.65`/`0.6`.
- **Focus** (if a web/desktop build): 2 px `#6e371b` outline at 2 px offset, radius 0 — matches the square-corner editorial language. Never a glow, never a blue ring.

### Loading & error states
- **Loading:** prefer skeleton blocks on `#e8dec6` with a 1.2 s opacity pulse (0.5 → 1). No spinners.
- **Cover image loading:** hold the aspect box with `#e8dec6`; fade the image in over 180 ms on load. Never reflow.
- **Offline / sync failure on highlight save:** keep the highlight optimistic in UI, show a single unobtrusive line under the marginalia header — `Saved on this device · retrying` in IBM Plex Sans 10 px, `opacity: 0.55`.
- **Purchase failure (Discover):** inline line under the price, IBM Plex Sans 11 px, color `#6e371b`: `Checkout didn't complete. Try again.`

---

## State Management

### Screens
- `libraryFilter`: `'all' | 'reading' | 'finished' | 'toRead'` — default `'all'`; persisted per session (not per device).
- `shelf`: derives from books where `status === 'reading'` (the top one becomes the continue card) and `status === 'toRead'` (rows 02–04).

### Reader
- `currentBookId: string`
- `currentPage: number` — persisted per book, keyed `reader:<bookId>:page`. Write debounced 500 ms; the Shelf card's percent derives from this.
- `chromeVisible: boolean` — default `true`, auto-hides after 4 s of no scroll/tap during reading; resets to `true` on tab change.
- `typePrefs: { fontSize: 14 | 15 | … | 20; lineHeight: 1.45 | 1.65 | 1.85 }` — persisted globally.
- `selection: { start: number; end: number } | null` — drives the highlight/note affordance.

### Marginalia
- `annotations: Annotation[]` for the active book, sorted by page ascending.
```ts
type Annotation = {
  id: string;
  bookId: string;
  kind: 'highlight' | 'note';
  text: string;          // highlight: the quoted passage. note: the user's own words, without the ↳ glyph (render the glyph, don't store it)
  page: number;          // e.g. 84
  chapter: string;       // e.g. "CHAPTER FOUR" — rendered uppercased in the meta line
  createdAt: string;     // ISO; render as "TUE" via toLocaleDateString with weekday:'short', uppercased
  parentHighlightId?: string; // set when kind === 'note'
};
```
- Header counts derive: `highlights.length` + `notes.length`.
- Meta line format: highlight → `${chapterNumberOrShort} · P. ${page}` (rendered `CH. 4 · P. 84`); note → `YOUR NOTE · ${weekdayShort(createdAt)}` uppercased.

### Discover
- `featuredBookId` — the editor's pick, admin/editorial-set, not algorithmic.
- `recommendations: Book[]` — ordered list for the strip.
- No cart state needed in this scope beyond a purchase intent.

### Data model
```ts
type Book = {
  id: string;
  title: string;         // full title, e.g. "Pilgrim at Tinker Creek"
  titleEmphasis?: string; // the single word rendered italic, e.g. "Pilgrim"
  author: string;        // "Annie Dillard"
  coverUrl: string;      // portrait, 2:3
  status: 'reading' | 'finished' | 'toRead';
  totalPages: number;
  currentPage: number;   // drives progress
  year?: number;         // for the byline on Discover
  priceCents?: number;   // Discover purchasable titles
  format?: 'paper' | 'ebook';
};
```

### Data fetching
- Shelf, Library, Discover, Marginalia are all reads. Cache aggressively — these are slow, low-churn surfaces.
- The only mutation in scope is annotation create (highlight / note) and reader position write. Both should be optimistic and queued.
- Image URLs should be requested at 2× the render size (thumbs 38×54 → 76×108; strip 90×135 → 180×270; full 2:3 grid → ~600 px wide source) and cached to disk.

---

## Design Tokens

A ready-to-drop stylesheet is included at `tokens.css` in this bundle.

### Color
| Token | Value | Use |
|---|---|---|
| `--paper` | `#f4ecdc` | App background, all screen surfaces |
| `--paper-2` | `#e8dec6` | Raised cards (continue reading, editor's pick), note backgrounds, skeletons |
| `--ink` | `#1f1c12` | Primary text, home indicator, note left-rule |
| `--ink-soft` | `#6e6651` | Declared in the source but **not used** in the final screens — reserved for secondary/meta text if you consolidate the opacity-based system. Safe to drop. |
| `--accent` | `#6e371b` | Italic emphasis, overlines, drop cap, progress fill, active tab, prices, left rules |
| `--rule` | `rgba(31,28,18,0.15)` | Progress tracks, footer rules, tab-bar top rule |
| `--rule-dashed` | `rgba(31,28,18,0.18)` | Shelf row dividers |
| `--rule-solid` | `rgba(31,28,18,0.30)` | First shelf row divider |
| `--accent-tint` | `rgba(110,55,27,0.04)` | Highlight entry background |
| `--selection` | `rgba(110,55,27,0.18)` | Text selection in reader |

There is **exactly one** accent hue. Do not introduce secondary accents. Emphasis and state are carried by accent-vs-ink and by opacity, never by new hues.

**Opacity ladder (this is load-bearing — the design gets its calm from it):**
`1.0` primary · `0.65` secondary action (back chevron, byline) · `0.6` (author under title) · `0.55` meta/overline/tab-inactive · `0.4` row numerals · `0.35` home indicator.

### Typography
Two families only:

- **EB Garamond** — editorial voice: titles, book titles, quotes, prices, drop caps.
  Weights loaded: `400`, `500`, and `italic 400`. Google Fonts: `family=EB+Garamond:ital,wght@0,400;0,500;1,400`
- **IBM Plex Sans** — UI voice: overlines, meta, labels, buttons, chapter kickers.
  Weights loaded: `400`, `500`, `600`. `family=IBM+Plex+Sans:wght@400;500;600`

| Role | Family | Size | Line-height | Weight | Tracking | Notes |
|---|---|---|---|---|---|---|
| Page title (Shelf) | EB Garamond | 32 | 1.05 | 400 | -0.01em | name italic accent |
| Screen title (Marginalia / Discover / Library) | EB Garamond | 28 | 1.05 | 400 | -0.01em | one word italic accent |
| Reader headline | EB Garamond | 24 | 1.05 | 400 italic | — | |
| Reader body | EB Garamond | 14 | 1.65 | 400 | — | `text-wrap: pretty` |
| Drop cap | EB Garamond | 52 | 0.85 | 400 | — | float left, accent |
| Card title | EB Garamond | 17 | 1.1 | 400 italic | — | |
| Section header | EB Garamond | 16 | — | 400 italic | — | |
| Highlight quote | EB Garamond | 14 | 1.5 | 400 italic | — | note variant: 13 upright |
| List row title | EB Garamond | 14 | 1.1 | 400 | — | one word italic |
| Cover caption (grid/strip) | EB Garamond | 12 | 1.1 | 400 italic | — | |
| Row numeral | EB Garamond | 12 | — | 400 italic | — | `opacity .4` |
| Progress label / price-adjacent meta | EB Garamond | 10 | — | 400 italic | — | |
| Price | EB Garamond | 16 | — | 400 italic | — | accent |
| Greeting / overline | IBM Plex Sans | 11 | — | 400 | 0.18–0.22em | uppercase, `.55` |
| Reader chapter kicker | IBM Plex Sans | 11 | — | 400 | 0.3em | uppercase, accent |
| Chapter numeral (`FOUR`) | IBM Plex Sans | 11 | — | 400 | 0.2em | uppercase, `.55` |
| Subtitle (Marginalia / Library) | IBM Plex Sans | 11 | — | 400 | 0.05em | `.55` |
| Byline | IBM Plex Sans | 11 | — | 400 | — | `.65` |
| Reader toolbar meta | IBM Plex Sans | 10 | — | 400 | 0.2em | uppercase, `.55` |
| Author | IBM Plex Sans | 10 | — | 400 | — | `.55`–`.6` |
| Reader footer numerals | IBM Plex Sans | 10 | — | 400 | 0.1em | uppercase, `.55` |
| Card overline / tag | IBM Plex Sans | 9 | — | 400 | 0.2–0.22em | uppercase, accent |
| Annotation meta | IBM Plex Sans | 9 | — | 400 | 0.18em | uppercase, `.55` |
| Strip author | IBM Plex Sans | 9 | — | 400 | 0.05em | `.55` |
| Library tab | IBM Plex Sans | 13 | — | 400 | 0.05em | `.55` / active accent |
| `Aa` affordance | IBM Plex Sans | 14 | — | 400 | — | `.6` |

**Rules that define the voice:**
1. Never set a Garamond at 600 or 700. Editorial weight comes from size and italic, not bold.
2. Italic is *semantic*, not decorative — it marks the emotional or quoted emphasis inside a title, and the whole of a book title in cards/quotes. Preserve the exact word choices: *Lena*, *long*, *Half Known*, *Pilgrim*, *One's*, *Letters*, *loving*, *library*, *Marginalia.*
3. Uppercase + wide tracking + low opacity = meta. Never uppercase a Garamond line.

### Spacing scale
Observed values, in px: `2, 3, 4, 6, 8, 10, 12, 14, 16, 18, 22, 24, 26, 30, 60`

Recurring constraints: card padding `16`; card gap `14`; stack gap `18`; list row padding `10 0`; annotation padding `12 14`; grid gap `12 10`.

### Radius
| Value | Use |
|---|---|
| `14px` | Raised cards (continue reading, editor's pick) |
| `0` | All book covers, thumbnails, annotations, tabs, buttons — square corners are a core part of the editorial language |
| `40px` | Phone screen (reference chrome only — do not port) |
| `50px` | Phone bezel (reference chrome only) |

Never round a cover image. Never round an annotation block. Never add a card radius to a list row.

### Shadows
| Value | Use |
|---|---|
| `0 4px 12px rgba(0,0,0,0.15)` | Card covers — continue reading (64×90), editor's pick (80×110) |
| `0 2px 6px rgba(0,0,0,0.15)` | Shelf list thumbnails (38×54) |
| `0 4px 12px rgba(0,0,0,0.18)` | Library grid covers |
| `0 6px 16px rgba(0,0,0,0.18)` | Discover strip covers (90×135) |

Covers cast a soft shadow only — no inner borders, no gloss, no page-curl effects. The shadow sells "physical object on paper."

---

## Assets

| File | Dimensions | Notes |
|---|---|---|
| `assets/book-navy.jpg` | 848 × 1264 px (PNG data, `.jpg` extension) | Portrait book cover placeholder — navy title on pale stock. Used in Shelf (continue card + row 04), Discover strip + editor's pick is `book-orange`, Library cells 1 and 6. |
| `assets/book-orange.jpg` | 848 × 1264 px (PNG data) | Portrait cover placeholder — orange/terracotta title. |
| `assets/book-sage.jpg` | 848 × 1264 px (PNG data) | Portrait cover placeholder — sage/green title. |

All three are **placeholders** with a 2:3 aspect ratio (848:1264 = 0.671, effectively 2:3). Replace with real cover artwork from the book data source. Keep the 2:3 aspect, `object-fit: cover`, square corners, and the per-context shadow above. Never stretch a cover to fit — crop.

**Icons.** There is no icon set in this design. The only glyphs used are text characters: `←` (back), `Aa` (type settings), `↳` (note reply), `·` (middot separator), `—` (em dash), `§` (brand mark, used only in the showcase header — not part of the app). If your codebase has a 1.5 px stroke line-icon set, use it for back/Aa rather than shipped glyphs, but keep the visual weight light and the color `#1f1c12` at the same opacities.

**Fonts.** EB Garamond and IBM Plex Sans are both open-source (SIL OFL) and available on Google Fonts. Self-host them in the app bundle for production (do not load from the Google CDN at runtime on mobile — it adds latency to first paint on a reading surface, which is exactly where you can least afford it).

---

## Files

| Path | What it is |
|---|---|
| `design_handoff_margin_reading/README.md` | This document — the implementation spec |
| `design_handoff_margin_reading/design_reference/index.html` | **The design reference.** A single self-contained HTML file containing the showcase shell and all five screens, fully styled. This is the source of truth for visual values. Read it alongside this README. |
| `design_handoff_margin_reading/design_reference/assets/book-navy.jpg` | Cover placeholder |
| `design_handoff_margin_reading/design_reference/assets/book-orange.jpg` | Cover placeholder |
| `design_handoff_margin_reading/design_reference/assets/book-sage.jpg` | Cover placeholder |
| `design_handoff_margin_reading/tokens.css` | Design tokens as CSS custom properties + the two Google Fonts declarations, ready to paste into a web/React codebase, or to read for values in a native codebase |

**Where to look in `index.html`:**
- Lines ~1–60 — showcase shell and phone bezel (reference chrome, do not port)
- The `:root` block — the five color tokens
- `.s-shelf`, `.s-read`, `.s-notes`, `.s-discover`, `.s-library` blocks — the per-screen styles, one contiguous block each
- The five `.phone-screen` elements in the body — the screen markup, in order Shelf → Reader → Marginalia → Discover → Library

---

## Known Constraints

These are deliberate quirks of the mock that a careful implementer should resolve knowingly rather than replicate blindly.

1. **Library tabs may overflow.** Four text tabs (`All · Reading · Finished · To read`) with `gap: 16px` at 13 px in a 256 px content width is tight and will clip on narrow devices. Make the tab strip horizontally scrollable with `gap: 16px` preserved, or reduce to `gap: 14px` and allow a fade mask at the right edge. Do not shrink the type below 13 px.
2. **Reader shows both `CHAPTER FOUR` and `FOUR`.** The kicker and the numeral are near-duplicates. Options: keep both (the numeral reads as a decorative folio), or drop the nested `.num` span and let `CHAPTER FOUR` carry it. Keeping both is the safer reading of the mock's intent — it's an editorial flourish, not a bug — but confirm with the designer.
3. **Tap targets are below 44 px in the mock.** The `←` (18 px glyph), `Aa` (14 px glyph), and the 13 px library tabs all need ≥ 44 × 44 px hit areas at implementation. Extend with padding or a transparent overlay — do not enlarge the visible glyph.
4. **`--ink-soft` is declared but unused.** Opacity on `--ink` does the work instead. Pick one system and be consistent; the opacity ladder above is what the mock actually renders.
5. **Marginalia header counts don't match the visible list.** Intentional (a scrolled list under a full-collection header). Wire counts to real data.
6. **The showcase footer strip** ("Concept / Palette / Typography / Use Cases") is presentation furniture, not part of the product. Do not build it.
7. **Screen 1's greeting is time-stamped but static.** `THURSDAY · 09:14` must become live local time.

---

## Suggested Implementation Order

1. Tokens + typography (`tokens.css` → your theme layer). Verify EB Garamond italic renders at 12 px without breaking.
2. Shared primitives: `Cover` (2:3, object-fit, shadow-by-context), `Overline`, `Rule` (2 px track + % fill), `BookTitle` (handles per-word italic emphasis).
3. Library grid + tabs (simplest real data flow, no navigation).
4. Shelf (reuses card + row patterns).
5. Reader — the highest-craft screen. Get the drop cap, measure, and `text-wrap: pretty` right before adding pagination.
6. Marginalia (depends on reader's highlight model).
7. Discover last — it's the most self-contained.
