# Design — split-and-scale-fix

Both fixes are confined to `claims.js`.  No new files are created outside
`test/`; no HTML, CSS, or other module is touched.

---

## Fix 1 — TERM_RE: drop the digit lookbehind, keep the digit lookahead

**Current regex fragment for period:**
```
(?<!\d)\.(?!\d)
```

**Problem:** `(?<!\d)` rejects the period in `2023.` because `3` precedes it.

**Fix:** Remove the negative lookbehind; keep only the negative lookahead.
```
\.(?!\d)
```

The lookahead `(?!\d)` already prevents `4.5` from matching as a sentence
boundary (the character after the period is `5`, a digit).  The ellipsis
guard further downstream handles `...`.

**Updated TERM_RE:**
```js
const TERM_RE = /([!?]|\.(?!\d))["')]?/g;
```

No other logic in `splitSentences` changes.

---

## Fix 2 — TOKEN_RE: append optional scale-word suffix

Scale words must be appended to numeric patterns that represent magnitudes.
Percentage, date, and pure-currency-code alternatives do not take scale
words (a percentage is already a complete quantity; ISO dates are not
magnitudes).

The scale-word suffix added to relevant alternatives:
```
(?:\s*(?:thousand|million|billion|trillion))?
```

The flag `'gi'` is added to TOKEN_RE so the suffix match is
case-insensitive (`Million`, `BILLION`, etc. are accepted).

**Alternatives that receive the suffix** (by pattern index in the array):

| # | Pattern | Suffix? | Rationale |
|---|---|---|---|
| 1 | ISO date `\d{4}-\d{2}-\d{2}` | No | Not a magnitude |
| 2 | Named date | No | Not a magnitude |
| 3 | Numeric date | No | Not a magnitude |
| 4 | Currency symbol prefix `[$€£¥]…` | Yes | `$3 billion` |
| 5 | Currency code suffix `… USD` | Yes | `500 USD million` is unusual but harmless |
| 6 | Percentage `…%` | No | Already a complete quantity |
| 7 | Decimal `\d…\.\d+` | Yes | `1.2 million` |
| 8 | Integer `\d[\d,]*` | Yes | `4,500 thousand` |

The order of alternatives in TOKEN_RE is unchanged (most-specific first).

**Updated TOKEN_RE construction (conceptual):**
```js
const SCALE = '(?:\\s*(?:thousand|million|billion|trillion))?';

// Alternative 4 (currency symbol)
'[$€£¥]\\s*\\d[\\d,]*(?:\\.\\d+)?' + SCALE,
// Alternative 5 (currency code)
'\\d[\\d,]*(?:\\.\\d+)?\\s*(?:USD|EUR|GBP|JPY)\\b' + SCALE,
// Alternative 7 (decimal)
'\\d[\\d,]*\\.\\d+' + SCALE,
// Alternative 8 (integer)
'\\d[\\d,]*' + SCALE,
```

`TOKEN_RE.lastIndex = 0` in `tokenise` is unchanged.  `m[0].trim()` already
trims any leading/trailing whitespace from the matched string; because the
scale suffix begins with `\s*` (optional), trimming the right side of the
token with `.trimEnd()` is preferred to keep the value clean — but since
`\s*` is non-greedy in its absence and the scale word contains no trailing
space, `trim()` is sufficient.

---

## Regression test plan (see tasks.md)

New test file `test/split-and-scale.test.js` covering:

1. **Bug 1 exact example** — `'Revenue grew 12% in 2023. The city has 4.5 million people.'` splits into two sentences.
2. **Bug 1: decimal in mid-sentence** — `4.5` inside a sentence does not cause a spurious split.
3. **Bug 1: ellipsis** — `'Wait... Really?'` does not split at the ellipsis dots.
4. **Bug 2 exact example (plain)** — `tokenise('1.2 million units')` returns `['1.2 million']`.
5. **Bug 2 exact example (currency)** — `tokenise('$3 billion revenue')` returns `['$3 billion']`.
6. **Bug 2: case-insensitive** — `'4 Million people'` token is `'4 Million'`.
7. **Bug 2: no scale word unchanged** — `'3.14159'` token stays `'3.14159'`.
8. **Bug 2: percentage unchanged** — `'12.5%'` token stays `'12.5%'`.
9. **End-to-end split+scale** — `extractClaims` on the Bug 1 example produces two claims, the second containing `'4.5 million'`.
