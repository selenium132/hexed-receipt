# Haunt UI — Tasks

All implementation is in `index.html` only. No changes to `claims.js`, `lock.js`, or any test file.

---

## Task 1 — `--haunt` custom property + fog + vignette (REQ-1)

- [ ] Add `<div id="fog">` and `<div id="vignette">` as fixed full-page layers before `<main>`.
- [ ] Give `main` `position: relative; z-index: 1` so it floats above the layers.
- [ ] Style `#fog` with a dark radial gradient and `opacity: calc(var(--haunt, 0) * 0.72)`.
- [ ] Style `#vignette` with an `inset box-shadow` animation keyed to `--haunt` via `opacity`.
- [ ] In the script, compute `--haunt = unsourced / total` (0 when no cards) and call
      `document.body.style.setProperty('--haunt', value)` on every state change.

## Task 2 — Ghost card effects (REQ-2)

- [ ] Add `ghost-float` keyframe animation to `.card:not(.sourced)`.
- [ ] Add `afterimage-drift` text-shadow animation to `.card:not(.sourced) .sentence`.
- [ ] Style `.card:not(.sourced) .numbers li` with ember-red background (`#b3001b`) and
      light text (`#f5f0e8`) — verify 4.5:1 contrast.
- [ ] Confirm sentence text colour is never faded or blurred.

## Task 3 — Binding transition (REQ-3)

- [ ] Add `.bound-stamp` span to the card render function (alongside existing `.stamp`).
- [ ] Style `.bound-stamp` as dark-ink (`background: var(--ink); color: var(--paper)`),
      hidden by default.
- [ ] On `.sourced`: show `.bound-stamp` with `stamp-down` animation; hide `.stamp`.
- [ ] On removal of `.sourced`: revert immediately (no residual `animation` state).
- [ ] Add `afterimage-collapse` transition: `.card.sourced .sentence { text-shadow: none; transition: text-shadow 0.4s ease; }`.

## Task 4 — Status line (REQ-4)

- [ ] Add `<p id="status" aria-live="polite">` inside `<main>`, after `<h1>`, initially empty.
- [ ] In `updateUI()`: set `statusEl.textContent` based on unsourcedCount and cards.length.
- [ ] Hide status when `cards.length === 0` (empty string or `hidden` attribute).

## Task 5 — Export button copy (REQ-5)

- [ ] Replace locked export button text with
      `"Sealed: name N more sources"` / `"Sealed: name 1 more source"`.
- [ ] Replace unlocked text with `"Lift the hex: export"`.
- [ ] Preserve disabled logic from `lock.js` exactly.

## Task 6 — Candle SVG (REQ-6)

- [ ] Remove `h1::before` ghost-emoji pseudo-element from CSS.
- [ ] Add `aria-hidden="true"` inline SVG candle as first child of `<h1>`.
- [ ] Animate flame flicker; tie `animation-duration` to `--haunt`.
- [ ] At `--haunt = 0` (`.all-sourced` on `<body>`): hide flame, show smoke wisp.
- [ ] In JS: toggle `body.classList.toggle('all-sourced', haunt === 0 && cards.length > 0)`.

## Task 7 — Reduced motion (REQ-7)

- [ ] Add `@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; } }`.
- [ ] Verify ghost/bound/all-sourced states are still distinct by colour and stamp text.

## Task 8 — Responsive + offline check (REQ-8)

- [ ] Confirm no external `<link>` or `src` loading remote resources.
- [ ] Add `max-width: 100%` / `word-break` guards to cards at narrow widths.
- [ ] Run `npm test` and confirm all existing tests still pass.
