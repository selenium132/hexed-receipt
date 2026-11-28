# Requirements: receipt-ui

## Overview

`index.html` is the single-file UI for Hexed Receipt. The user pastes text into a textarea and clicks Extract; the page renders one receipt card per claim returned by `extractClaims` from `claims.js`. Each card carries a required source field and a red UNSOURCED stamp that disappears only when the field is filled. An Export button is locked while any card remains unsourced.

---

## Functional requirements

### REQ-UI-1 — Text input

WHEN the page loads  
THEN a labelled textarea is present and focused  
AND it accepts free-form pasted or typed text.

### REQ-UI-2 — Extract action

WHEN the user activates the Extract button  
THEN `extractClaims` is called with the current textarea value  
AND the results replace any previously rendered cards.

### REQ-UI-3 — Empty input

WHEN the user activates Extract with an empty or whitespace-only textarea  
THEN no cards are rendered  
AND any previously rendered cards are cleared.

### REQ-UI-4 — Card per claim

WHEN `extractClaims` returns one or more claims  
THEN exactly one card is rendered per claim, in the order returned  
AND each card displays:
- the full sentence text
- every token from the claim's `numbers` array
- a text input labelled "Source"
- a red UNSOURCED stamp

### REQ-UI-5 — Stamp dismissal

WHEN the user types a non-whitespace value into a card's source input  
THEN the UNSOURCED stamp on that card is hidden  
AND the stamp reappears if the input is cleared back to whitespace-only.

### REQ-UI-6 — Export lock

WHEN any card has an empty or whitespace-only source input  
THEN the Export button is disabled and not activatable by keyboard or pointer.

WHEN every card has a non-whitespace source value  
THEN the Export button is enabled.

### REQ-UI-7 — Export content

WHEN the user activates the enabled Export button  
THEN the browser downloads a JSON file  
AND the file is an array of objects, one per card, each containing:
- `sentence` — the sentence text
- `numbers` — the token array
- `source` — the source field value

### REQ-UI-8 — No cards state

WHEN no extraction has been run, or the last extraction returned no claims  
THEN the Export button is absent or disabled  
AND no cards are shown.

---

## Accessibility and motion requirements

### REQ-UI-9 — Keyboard order

WHEN a user navigates by keyboard  
THEN focus order follows: textarea → Extract button → card 1 source input → card 2 source input → … → Export button  
AND no interactive element is reachable out of that order via Tab.

### REQ-UI-10 — Reduced motion

WHEN the user's system preference is `prefers-reduced-motion: reduce`  
THEN no CSS transitions or animations run  
AND the stamp appears and disappears instantly.

### REQ-UI-11 — Contrast

WHEN the page is rendered  
THEN all text on cards meets WCAG AA contrast against its background  
AND the UNSOURCED stamp text meets WCAG AA contrast against the stamp background  
AND the disabled Export button text remains distinguishable from the background.

---

## Constraints

- Static HTML only. No framework, no build step, no runtime dependency.
- `claims.js` is imported via `<script type="module">`.
- No network requests and no use of `localStorage` or `sessionStorage`.
- All logic and styles live in `index.html` (inline `<style>` and `<script type="module">`).

---

## Out of scope

- Authentication or multi-user support.
- Saving or restoring previous sessions.
- Editing or re-extracting individual claims without re-running Extract.
- Server-side rendering.
