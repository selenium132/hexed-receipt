# Haunt UI — Design

## Principles

1. **State-driven decoration** — every visual effect has exactly one state it encodes.  
   Fog opacity = `--haunt`. Vignette strength = `--haunt`. Flame speed = `--haunt`.  
2. **Text is sacred** — ghost effects use `text-shadow`, `transform`, and animation; never
   `opacity`, `filter: blur`, or colour fading on the sentence text itself.
3. **Static HTML** — no build step. All logic lives in the existing `claims.js` / `lock.js`
   modules plus an inline `<script type="module">` in `index.html`.

---

## CSS architecture

### Custom property: `--haunt`

Set by JS on `document.body.style.setProperty('--haunt', value)` as a plain decimal string
(`"0"` to `"1"`). CSS consumes it with `calc()` / `opacity` / `animation-duration`.

### Fog layer

```
#fog {
  position: fixed; inset: 0;
  pointer-events: none;
  z-index: 0;                          /* behind main (z-index: 1) */
  background: radial-gradient(ellipse at 50% 60%,
    transparent 30%, rgba(80,0,10,0.9) 100%);
  opacity: calc(var(--haunt, 0) * 0.72);
  transition: opacity 0.6s ease;
}
```

`main` gets `position: relative; z-index: 1` so cards sit above the fog.

### Vignette pulse

Implemented as a second fixed layer `#vignette`:

```
#vignette {
  position: fixed; inset: 0;
  pointer-events: none;
  z-index: 0;
  box-shadow: inset 0 0 120px rgba(179,0,27,0.0);  /* base */
  animation: vignette-pulse 4s ease-in-out infinite;
  opacity: var(--haunt, 0);
  transition: opacity 0.6s ease;
}
@keyframes vignette-pulse {
  0%,100% { box-shadow: inset 0 0 80px  rgba(179,0,27,0.45); }
  50%     { box-shadow: inset 0 0 160px rgba(179,0,27,0.75); }
}
```

### Ghost card effects

`.card:not(.sourced)` (ghost state):

- **Float**: `animation: ghost-float 3s ease-in-out infinite`  
  `@keyframes ghost-float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }`
- **Afterimage**: `text-shadow` on `.sentence`:  
  `animation: afterimage-drift 4s ease-in-out infinite`  
  Keyframes shift offsets like `1px 2px 0 rgba(179,0,27,0.5), -1px -1px 0 rgba(179,0,27,0.35)`,
  keeping the text itself full-contrast (`color: var(--text)` unchanged).
- **Number chips**: `.card:not(.sourced) .numbers li` → `background: #b3001b; color: #f5f0e8;`  
  (red chip, light text — passes 4.5:1).

### Binding transition (`card.sourced`)

When `.sourced` class is added:

```css
.card.sourced .sentence {
  text-shadow: none;
  transition: text-shadow 0.4s ease;
}
.card.sourced {
  animation: none;        /* float stops immediately */
}
```

The UNSOURCED stamp is hidden; a `.bound-stamp` span (always present in DOM, hidden by default)
becomes visible and plays a stamp-down animation:

```css
.bound-stamp {
  /* same position/style as .stamp but dark-ink */
  background: var(--ink);
  color: var(--paper);
  opacity: 0;
  pointer-events: none;
}
.card.sourced .bound-stamp {
  opacity: 1;
  animation: stamp-down 0.25s cubic-bezier(0.3,1.5,0.7,1) forwards;
}
@keyframes stamp-down {
  0%   { transform: rotate(-8deg) scale(1.4) translateY(-8px); opacity: 0; }
  100% { transform: rotate(-8deg) scale(1)   translateY(0);    opacity: 1; }
}
```

The existing `.stamp` (UNSOURCED) disappears with the same `opacity: 0; transition` it already has.

### Candle SVG

Inline SVG sits in `<h1>` before the text node. It is `aria-hidden="true"`.

Structure:
- `<rect>` candle body (pale wax colour)
- `<ellipse>` candle flame (amber/red gradient)
- `<path>` smoke wisp (initially `opacity: 0`)

Flame flicker: `animation: flame-flicker <duration> ease-in-out infinite`  
Duration driven by `--haunt`:  
`animation-duration: calc(0.4s + (1 - var(--haunt, 0)) * 1.6s)` — fast at high haunt, slow at low.

At `--haunt = 0`: flame opacity becomes 0, smoke wisp opacity becomes 1 via a CSS rule using
`@property` or by toggling a `.haunted` class on `<body>` from JS.

Because `@property` requires a build tool for broad support, we toggle `.all-sourced` on `<body>`
when `--haunt = 0` and use that as the selector for smoke/no-flame.

### Reduced motion

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation: none !important;
    transition: none !important;
  }
}
```

Colour + stamp text differentiate states; no motion required.

---

## JS changes (index.html script block only)

Three new helpers, all called from the existing `updateExport()` → renamed to `updateUI()`:

```
function hauntLevel() {
  if (cards.length === 0) return 0;
  const { unsourcedCount } = exportState(cards);
  return unsourcedCount / cards.length;
}

function updateHaunt() {
  document.body.style.setProperty('--haunt', hauntLevel());
}

function updateStatus() {
  // sets statusEl.textContent and body.classList for all-sourced
}

function updateExportBtn() {
  // replaces existing updateExport() logic with new copy text
}
```

`updateUI()` calls all three in sequence plus existing DOM updates.

The `cardsEl.addEventListener('input', …)` handler also calls `updateHaunt()` and `updateStatus()`.

---

## DOM additions

| Element | Purpose |
|---|---|
| `<div id="fog">` | Fixed fog layer, before `<main>` |
| `<div id="vignette">` | Fixed vignette pulse layer, before `<main>` |
| `<p id="status" aria-live="polite">` | Header status line, inside `<main>` after `<h1>` |
| Inline SVG in `<h1>` | Candle |
| `.bound-stamp` span in each card | BOUND stamp |

All existing element IDs (`paste-input`, `extract-btn`, `cards`, `export-btn`, `export-output`)
are preserved unchanged.

---

## Contrast audit

| State | Element | Foreground | Background | Ratio |
|---|---|---|---|---|
| Ghost | sentence text | `#1a1008` | `#f5f0e8` | 15.7:1 ✓ |
| Ghost | number chip | `#f5f0e8` | `#b3001b` | 5.1:1 ✓ |
| Sourced | number chip | `#6b6050` | `#e8e0d0` | 4.6:1 ✓ |
| Bound stamp | text | `#f5f0e8` | `#1a1008` | 15.7:1 ✓ |
| Unsourced stamp | text | `#f5f0e8` | `#c0001a` | 5.1:1 ✓ |
