# Haunt UI — Requirements

## Background

Hexed Receipt forces every numeric/date claim to carry a named source before export. The Haunt UI
makes the degree of sourcing _visible_ through a consistent "haunted ledger" aesthetic: the more
unsourced claims remain, the more haunted the page looks. All effects map to real state; nothing
decorates without meaning.

---

## Acceptance criteria (EARS format)

### REQ-1 — Haunt level

**WHEN** cards are present, the **`<body>`** element SHALL carry a CSS custom property
`--haunt` whose value equals `unsourced ÷ total` (a decimal in [0, 1]).

**WHEN** no cards are present, `--haunt` SHALL equal `0`.

**WHEN** any source input changes, `--haunt` SHALL be recomputed immediately.

A fixed, full-viewport fog layer (pointer-events: none; z-index below cards) SHALL have an
`opacity` that follows `--haunt`, going fully transparent at 0.

A slow red-vignette pulse SHALL appear at the page edges; its intensity (opacity/spread) SHALL
follow `--haunt`. With `--haunt = 0` the vignette SHALL be invisible.

---

### REQ-2 — Ghost card (unsourced state)

**WHEN** a card has no source, it SHALL:

- Display a drifting red afterimage of its sentence text via `text-shadow` offsets that vary
  slowly (keyframe animation).
- Float vertically a few pixels (keyframe animation).
- Show its number chips in ember-red (background and/or text).
- Show the existing UNSOURCED stamp.

**ALWAYS**, card text contrast SHALL be at least 4.5:1 against the card background in every state.
Words SHALL NOT be blurred or faded to create the haunted effect.

---

### REQ-3 — Binding (ghost → bound transition)

**WHEN** a non-empty value is typed into a ghost card's source input:

- The float animation SHALL stop (card settles to resting position).
- The red afterimage SHALL collapse back into the text over approximately 400 ms.
- The red UNSOURCED stamp SHALL be replaced by a dark-ink stamp reading **BOUND**, playing a
  stamp-down animation (scale/rotate arrive from above).

**WHEN** the source input is then cleared:

- The card SHALL revert to ghost state (float resumes, afterimage reappears, stamp reverts to
  UNSOURCED).

---

### REQ-4 — Header status line

**BEFORE** any extract has been performed, the status line SHALL be hidden.

**WHEN** cards are present and at least one is unsourced, the status line SHALL read:
- `"N claims haunt this text"` for N ≥ 2.
- `"1 claim haunts this text"` for exactly 1 unsourced card.

**WHEN** all cards are sourced (and at least one card exists), the status line SHALL read:
`"The hex is lifted"`.

The status line SHALL be an `aria-live="polite"` region so screen-reader users hear every change.

---

### REQ-5 — Export button text

**WHEN** cards exist and export is locked (unsourced ≥ 1), the export button SHALL read:
- `"Sealed: name N more sources"` for N ≥ 2.
- `"Sealed: name 1 more source"` for N = 1.

**WHEN** all cards are sourced, the export button SHALL read: `"Lift the hex: export"`.

**WHEN** no cards exist, the export button SHALL remain disabled (existing behaviour).

The button's disabled/enabled logic from `lock.js` SHALL be preserved unchanged.

---

### REQ-6 — Candle SVG replacing ghost emoji

The `h1` title SHALL NOT contain the ghost emoji (`👻`) or any emoji prefix.

An inline SVG candle SHALL appear immediately to the left of the title text. The candle flame
SHALL flicker faster when `--haunt` is higher and SHALL go out (replaced by a smoke wisp) when
`--haunt = 0`.

---

### REQ-7 — Reduced motion

**WHEN** `prefers-reduced-motion: reduce` is active:

- ALL animations and transitions SHALL be disabled.
- State differences (ghost vs. bound vs. all-sourced) SHALL remain visually distinct via colour
  and stamp text alone.

---

### REQ-8 — Responsive and offline

The layout SHALL work at 375 px viewport width with no horizontal scroll.

The page SHALL require no network access (no external fonts, images, or scripts).

No data SHALL be persisted to any storage API.
