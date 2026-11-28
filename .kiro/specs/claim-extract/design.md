# Design: claim-extract

## Module

**File:** `claims.js`  
**Export:** `extractClaims(text)` — a single named export, CommonJS (`module.exports = { extractClaims }`).  
**Dependencies:** none (no `require` calls beyond builtins; no network; no storage).

---

## Public API

```js
/**
 * Scan plain text and return one claim per sentence that contains a
 * recognised number or date token.
 *
 * @param {string|null|undefined} text
 * @returns {Array<{
 *   sentence: string,
 *   start:    number,
 *   end:      number,
 *   numbers:  string[]
 * }>}
 */
function extractClaims(text) { … }
```

Return value guarantees:
- Always an array; never throws.
- One element per sentence that contains at least one token.
- Sentences with no token are absent from the result.
- `numbers` is non-empty on every returned object.

---

## Internal pipeline

```
extractClaims(text)
  │
  ├─ 1. guard  — return [] for null / undefined / ""
  │
  ├─ 2. splitSentences(text) → Array<{ text, start, end }>
  │       Split on sentence-ending punctuation (.  !  ?) followed by
  │       whitespace or end-of-string.  Each item carries the raw
  │       substring and its [start, end) offsets in the original input.
  │
  ├─ 3. for each sentence:
  │       tokenise(sentence.text) → string[]
  │       Applies TOKEN_RE (see below) in one pass; returns matched
  │       strings in source order.
  │
  └─ 4. if tokens.length > 0:
          emit { sentence: sentence.text.trim(),
                 start:    sentence.start,
                 end:      sentence.end,
                 numbers:  tokens }
```

---

## Token regex

All token patterns are combined into a single alternation, applied with `exec` in a loop (flag `g`). Order matters: longer/more-specific patterns must precede shorter ones.

| Priority | Pattern name        | Example match       | Notes |
|----------|---------------------|---------------------|-------|
| 1        | ISO date            | `2024-03-15`        | `\d{4}-\d{2}-\d{2}` — must precede bare year |
| 2        | Named date          | `March 15, 2024`    | Full or 3-letter month, optional comma, then year 1900-2099 |
| 3        | Numeric date        | `03/15/2024`        | `\d{1,2}[/\-]\d{1,2}[/\-]\d{4}` |
| 4        | Currency (symbol prefix) | `$1,200.00`  | `[$€£¥]\s*\d[\d,]*(\.\d+)?` |
| 5        | Currency (code suffix)   | `1,200 USD`  | `\d[\d,]*(\.\d+)?\s*(USD\|EUR\|GBP\|JPY)\b` |
| 6        | Percentage          | `45.5%`             | Decimal-or-integer followed immediately by `%` |
| 7        | Decimal             | `3.14`              | `\d[\d,]*\.\d+` — must precede bare integer |
| 8        | Integer / thousands | `1,000`             | `\d[\d,]*` — final fallback for digit sequences |

Years (1900–2099) are matched by patterns 1–3 as part of a date, and by pattern 8 as a plain integer when standalone. No separate year-only pattern is needed; the integer pattern captures `2024` and callers that need to know it is a year can inspect it, but `extractClaims` treats it as a number regardless.

---

## Sentence splitting

```
splitSentences(text) → Array<{ text: string, start: number, end: number }>
```

Strategy: find every run of non-terminator characters followed by `.`, `!`, or `?` (and optional closing `"` or `)`), then capture any trailing whitespace into the separator so that `start` of the next sentence begins at the first non-whitespace character of that sentence.

Edge cases handled:
- Trailing text with no terminator is treated as a final sentence.
- Multiple consecutive terminators (e.g. `...`) are collapsed.
- The `end` offset is the position after the terminator (and its closing bracket/quote if present), before any whitespace; `start` of the next sentence is after all whitespace.

---

## Offset contract

For every claim `c` returned by `extractClaims(text)`:

```
text.slice(c.start, c.end)   // contains c.sentence
c.sentence === text.slice(c.start, c.end).trim()
```

The property test in `tasks.md` verifies this for randomly generated inputs.

---

## File layout

```
claims.js          ← implementation
test/claims.test.js ← node --test suite
```

No build step. `node --test test/claims.test.js` runs all tests directly.
