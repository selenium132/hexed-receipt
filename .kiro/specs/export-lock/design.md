# Design: export-lock

## Module

**File:** `lock.js`  
**Exports:** `exportState(cards)` and `export(cards)` — named exports, CommonJS-compatible and usable from a script tag.  
**Dependencies:** none (no imports, no network, no storage).

---

## Public API

```js
/**
 * Inspect a card array and return whether the export is locked.
 *
 * A card is unsourced when its `source` field is null, undefined, "",
 * or contains only whitespace characters.
 *
 * @param {Array<{ sentence: string, numbers: string[], source?: string|null }>} cards
 * @returns {{ locked: boolean, unsourcedCount: number }}
 */
function exportState(cards) { … }

/**
 * Produce a plain-text export of the cards.
 *
 * Throws if any card is unsourced (same definition as exportState).
 * Each card becomes one line:
 *   <sentence> [<numbers joined by ", ">] — <source>
 * Lines are joined with "\n".
 *
 * @param {Array<{ sentence: string, numbers: string[], source?: string|null }>} cards
 * @returns {string}
 * @throws {Error} if exportState(cards).locked is true
 */
function exportCards(cards) { … }
```

The exported name for the second function is `export` on the module object (i.e. `module.exports.export = exportCards` or `export { exportCards as export }`). Because `export` is a reserved word, the internal implementation name is `exportCards`; callers import it as the property `export`.

---

## Internal logic

### `exportState(cards)`

```
1. unsourcedCount = cards.filter(c => isBlank(c.source)).length
2. return { locked: unsourcedCount > 0, unsourcedCount }
```

### `isBlank(value)`

```
returns true  when value is null, undefined, or value.trim() === ""
returns false otherwise
```

### `exportCards(cards)`

```
1. const state = exportState(cards)
2. if (state.locked) throw new Error(`Export locked: ${state.unsourcedCount} unsourced card(s)`)
3. return cards.map(c => `${c.sentence} [${c.numbers.join(', ')}] — ${c.source}`).join('\n')
```

The em dash (`—`) in the line format is U+2014 (the same character used in the product design language).

---

## Blank-source definition (canonical)

| `source` value | Blank? |
|----------------|--------|
| `undefined`    | yes |
| `null`         | yes |
| `""`           | yes |
| `"   "`        | yes (whitespace only) |
| `"\t\n"`       | yes (whitespace only) |
| `"Reuters"`    | no |
| `"  Reuters "` | no (non-blank after trim) |

---

## File layout

```
lock.js              ← implementation
test/lock.test.js    ← node --test suite
```

No build step. `node --test test/lock.test.js` runs all tests directly.

---

## Offset contract with claims.js

`lock.js` does not import `claims.js`. It operates on whatever card array the UI layer assembles (which may come from `extractClaims`). The card shape is a superset of the claim shape from `claims.js` with an additional `source` field.
