# Tasks: receipt-ui

## Overview

Implement `index.html` as specified in `design.md`. Each task maps to a testable slice of the UI. Complete them in order; later tasks build on earlier ones.

---

## Task 1 — Scaffold HTML and colour palette

Create `index.html` with:
- Valid HTML5 boilerplate (`<!doctype html>`, `<meta charset>`, `<meta name="viewport">`).
- An inline `<style>` block defining the CSS custom properties from the design colour palette (`--ink`, `--paper`, `--paper-edge`, `--text`, `--stamp`, `--stamp-text`, `--muted`, `--border`).
- `body` background set to `var(--ink)`.
- The static markup skeleton: `<main>`, the paste section with `<textarea id="paste-input">` and `<button id="extract-btn">`, `<section id="cards" aria-live="polite">`, and `<button id="export-btn" disabled>`.
- `<h1>Hexed Receipt</h1>` styled in `var(--paper)`.
- No JS yet.

**Acceptance:** opening the file in a browser shows the ink background, the heading in paper colour, the textarea, and both buttons.

---

## Task 2 — Card styles and stamp

Add CSS for `.card`, `.sentence`, `.numbers`, `.source-input`, and `.stamp`:
- `.card`: `background: var(--paper)`, padding, border-radius, `position: relative`.
- `.card::after`: decorative torn-edge via `clip-path` polygon on the bottom edge (purely visual, no layout impact).
- `.stamp`: `position: absolute`, `background: var(--stamp)`, `color: var(--stamp-text)`, bold, uppercase, rotated `−8deg`, visible by default.
- `.card.sourced .stamp`: `opacity: 0; pointer-events: none`.
- Motion:
  ```css
  @media (prefers-reduced-motion: no-preference) {
    .stamp { transition: opacity 0.2s ease, transform 0.2s ease; }
  }
  ```
- Focus rings: `:focus-visible` outline on all interactive elements using `var(--stamp)` at 2 px offset.

**Acceptance:** a hand-written test card with and without class `sourced` shows/hides the stamp correctly; with `prefers-reduced-motion: reduce` emulated in devtools there is no animation.

---

## Task 3 — Extract logic

Add `<script type="module">` at the bottom of `<body>`:
- Import `extractClaims` from `./claims.js`.
- On `#extract-btn` click: call `extractClaims(pasteInput.value)`, build a `cards` array from the results (each entry adds `source: ''`), call `renderCards()`.
- `renderCards()`: clear `#cards`; for each card build an `<article class="card" data-index="n">` using `createElement` and `.textContent` (no raw `innerHTML` for claim data); append to `#cards`; move focus to the first `.source-input` if one exists.
- Each card contains: `.sentence` paragraph, `.numbers` `<ul>` with one `<li>` per token, a `<label>` wrapping a `.source-input`, and `.stamp`.
- After rendering, call `updateExport()`.

**Acceptance:** pasting "Revenue grew 42% in Q3 2024. Costs rose by $1.2 million." and clicking Extract produces two cards; each shows the sentence and the recognised tokens; the UNSOURCED stamp is visible on both.

---

## Task 4 — Source input and stamp dismissal

Add a delegated `input` listener on `#cards`:
- Identify the card by `closest('.card').dataset.index`.
- Update `cards[idx].source` with the input value.
- Toggle class `sourced` on the card: present when `value.trim().length > 0`, absent otherwise.
- Call `updateExport()`.

**Acceptance:** typing into a card's source field hides its stamp; clearing the field restores the stamp; two cards each dismiss independently.

---

## Task 5 — Export button state and download

Implement `updateExport()`:
- `exportBtn.disabled = !(cards.length > 0 && cards.every(c => c.source.trim().length > 0))`.

Add a click listener on `#export-btn`:
- Guard: return if `disabled`.
- Build output array `[{ sentence, numbers, source }, …]`.
- Create a `Blob` with `type: 'application/json'`, build an object URL, trigger download as `receipt.json`, revoke the URL.

**Acceptance:** Export is disabled while any source is empty; enabling all sources enables it; clicking downloads a valid JSON file containing the expected fields.

---

## Task 6 — Keyboard order verification

Confirm (by manual tab-through) that the tab sequence is:
1. `#paste-input`
2. `#extract-btn`
3. `.source-input` cards in order
4. `#export-btn`

No `tabindex` attributes should be needed; if the tab order is wrong, adjust DOM insertion order rather than adding `tabindex`.

**Acceptance:** tabbing through the page with two or more cards visits every source input before reaching Export; no element is skipped or reachable out of order.

---

## Task 7 — Accessibility and contrast audit

Check:
- All text on `.card` (sentence, tokens, source label, source input text) meets WCAG AA contrast (4.5 : 1 for normal text, 3 : 1 for large text) against `var(--paper)`.
- `.stamp` text meets WCAG AA against `var(--stamp)`.
- Disabled Export button text is visually distinguishable (acceptable to drop below AA for disabled controls per WCAG 1.4.3 exception, but must not be invisible).
- `aria-live="polite"` is present on `#cards`.
- Every `<label>` is associated with its input.
- The stamp has `aria-hidden="true"`.

Fix any failures before closing this task.

**Acceptance:** no WCAG AA contrast failures on any card text; `aria-hidden` and `aria-live` attributes are in place.
