# Design: receipt-ui

## File

**File:** `index.html`  
**Delivery:** single static file, no build step.  
**JS entry point:** `<script type="module">` inline at the bottom of `<body>`, imports `extractClaims` from `./claims.js`.  
**Styles:** inline `<style>` in `<head>`.

---

## Page structure

```
<body>
  <main>
    <h1>Hexed Receipt</h1>

    <!-- Input area -->
    <section aria-label="Paste text">
      <label for="paste-input">Paste text</label>
      <textarea id="paste-input" rows="6"></textarea>
      <button id="extract-btn">Extract</button>
    </section>

    <!-- Cards container — populated by JS -->
    <section id="cards" aria-label="Receipt cards" aria-live="polite"></section>

    <!-- Export -->
    <button id="export-btn" disabled>Export JSON</button>
  </main>
</body>
```

`aria-live="polite"` on `#cards` announces card count changes to screen readers without interrupting.

---

## Card HTML (generated per claim)

```html
<article class="card" data-index="n">
  <p class="sentence">…sentence text…</p>
  <ul class="numbers" aria-label="Numbers found">
    <li>…token…</li>
    …
  </ul>
  <label>
    Source
    <input
      type="text"
      class="source-input"
      aria-label="Source for claim n"
      required
    />
  </label>
  <span class="stamp" aria-hidden="true">UNSOURCED</span>
</article>
```

The stamp is decorative (`aria-hidden`); sourced state is communicated to assistive technology through the `required` attribute and standard validity cues on the input, not through the stamp.

---

## Visual design

### Colour palette

| Token          | Value       | Usage |
|----------------|-------------|-------|
| `--ink`        | `#1a1008`   | Page background |
| `--paper`      | `#f5f0e8`   | Card background |
| `--paper-edge` | `#e8e0d0`   | Torn-edge decoration colour |
| `--text`       | `#1a1008`   | Body text on cards |
| `--stamp`      | `#c0001a`   | UNSOURCED stamp |
| `--stamp-text` | `#f5f0e8`   | Text inside stamp |
| `--muted`      | `#6b6050`   | Token pills, placeholder text |
| `--border`     | `#c8bfac`   | Input borders |

No gradients. No other accent colours.

### Typography

- System font stack: `Georgia, 'Times New Roman', serif` for headings and sentences; `system-ui, sans-serif` for inputs and buttons.
- `h1`: large, paper colour, centered.
- `.sentence`: normal weight, `--text` on `--paper`.
- `.stamp`: bold, uppercase, rotated ~−8 deg, `--stamp` background, `--stamp-text` text. Visible when `.card` does not have class `sourced`; hidden (opacity 0, pointer-events none) when `.sourced` is present.

### Card decoration

A CSS `::after` pseudo-element on `.card` renders a jagged bottom edge using a `clip-path` polygon to suggest torn paper. This is purely decorative and does not affect layout flow or hit targets.

### Motion

```css
@media (prefers-reduced-motion: no-preference) {
  .stamp {
    transition: opacity 0.2s ease, transform 0.2s ease;
  }
}
```

Outside that media query the stamp changes instantly — no transition property is set at all, so no animation runs even in browsers that ignore `prefers-reduced-motion`.

---

## JavaScript logic

### Module imports

```js
import { extractClaims } from './claims.js';
```

### State

A module-level array `cards` holds the current claim objects augmented with their source values:

```js
// { sentence, numbers, source: '' }
let cards = [];
```

### Extract flow

```
extractBtn.addEventListener('click', () => {
  const text = pasteInput.value;
  const claims = extractClaims(text);
  cards = claims.map(c => ({ ...c, source: '' }));
  renderCards();
  updateExport();
});
```

### renderCards

Clears `#cards`, then for each entry in `cards` builds the card HTML using `document.createElement` (no `innerHTML` with unsanitised claim data — sentence text is set via `.textContent`), appends to `#cards`.

After rendering, focus is moved to the first source input if cards exist, keeping keyboard flow intact.

### Source input handler (delegated)

```
cardsEl.addEventListener('input', e => {
  if (!e.target.matches('.source-input')) return;
  const idx = Number(e.target.closest('.card').dataset.index);
  cards[idx].source = e.target.value;
  const sourced = e.target.value.trim().length > 0;
  e.target.closest('.card').classList.toggle('sourced', sourced);
  updateExport();
});
```

### updateExport

```
function updateExport() {
  const allSourced = cards.length > 0 &&
    cards.every(c => c.source.trim().length > 0);
  exportBtn.disabled = !allSourced;
}
```

### Export flow

```
exportBtn.addEventListener('click', () => {
  if (exportBtn.disabled) return;          // guard
  const data = cards.map(({ sentence, numbers, source }) =>
    ({ sentence, numbers, source }));
  const blob = new Blob(
    [JSON.stringify(data, null, 2)],
    { type: 'application/json' }
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'receipt.json';
  a.click();
  URL.revokeObjectURL(url);
});
```

---

## Keyboard order

Tab sequence at runtime:

1. `#paste-input` (textarea)
2. `#extract-btn`
3. `.source-input` on card 0
4. `.source-input` on card 1
5. …
6. `#export-btn`

Cards are appended to the DOM in claim order. `#export-btn` is placed in the DOM after `#cards`, so natural tab order is correct without `tabindex` manipulation.

The Extract button does not receive focus after click; focus moves to the first source input (if any cards rendered) or stays on Extract (if no claims found).

---

## Accessibility notes

- All interactive elements have visible focus rings (`:focus-visible` outline, `--stamp` colour at 2 px offset).
- `<label>` elements are explicitly associated with their inputs.
- The stamp `aria-hidden="true"` keeps screen readers from reading "UNSOURCED" redundantly; the `required` attribute on the input conveys the obligation.
- `aria-live="polite"` on `#cards` announces when cards appear or are cleared.
- Disabled Export button uses the native `disabled` attribute (not `aria-disabled`) so it is correctly skipped in tab order.

---

## File layout

```
index.html          ← entire UI (styles + markup + script module)
claims.js           ← extractClaims, splitSentences (existing)
```

No additional files are introduced by this feature.
