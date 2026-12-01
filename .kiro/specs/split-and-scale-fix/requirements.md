# Requirements — split-and-scale-fix

## Bug 1 — Sentence splitter rejects periods that follow a digit

### Bug condition
`splitSentences` uses `TERM_RE = /([!?]|(?<!\d)\.(?!\d))["')]?/g`.
The negative lookbehind `(?<!\d)` prevents any period preceded by a digit
from being treated as a sentence terminator, even when that period ends a
sentence.  For example:

```
'Revenue grew 12% in 2023. The city has 4.5 million people.'
```

The period after `2023` is preceded by `3` (a digit), so TERM_RE skips it.
The two sentences are never split; both are returned as a single sentence,
causing both numbers to land in one claim instead of two.

### Expected behaviour after fix
A period is treated as a **decimal point** only when a digit follows it
immediately (lookahead `(?=\d)`).  A period that is preceded by a digit but
**not** followed by one is a sentence terminator, just as a period after any
other character is.

| Input period | Followed by digit? | Treatment |
|---|---|---|
| `2023.` (end of sentence) | No (space / end) | sentence terminator ✓ |
| `4.5` (decimal) | Yes (`5`) | decimal point — not a split ✓ |
| `...` (ellipsis) | Yes (next `.`) | already guarded by existing ellipsis check ✓ |

Existing ellipsis skipping (`text[m.index - 1] === '.'`) is unchanged.

### Unchanged behaviour
- Splitting on `!` and `?` is unaffected.
- `'Hello world. Goodbye.'` still produces two sentences.
- `'Pi is 3.14159.'` is not split at the decimal point.
- Ellipses do not trigger a split.

---

## Bug 2 — Scale words are not absorbed into numeric tokens

### Bug condition
`tokenise` matches numbers with TOKEN_RE, which does not look ahead for
scale words.  The input:

```
'1.2 million units'
```

returns `['1.2']`.  The scale word `million` is discarded.  Similarly,
`'$3 billion'` returns `['$3']`.

Scale words (`thousand`, `million`, `billion`, `trillion`,
case-insensitive) that appear directly after a numeric token (optionally
separated by a single space) are part of the quantity and must be included
in the token.

### Expected behaviour after fix
Each TOKEN_RE alternative that can precede a scale word gains an optional
non-capturing group `(?:\\s*(?:thousand|million|billion|trillion))?` (case-
insensitive flag added to TOKEN_RE).

| Input | Token before | Token after |
|---|---|---|
| `1.2 million units` | `1.2` | `1.2 million` |
| `$3 billion revenue` | `$3` | `$3 billion` |
| `4,500 thousand` | `4,500` | `4,500 thousand` |
| `3.14159` | `3.14159` | `3.14159` (no scale word — unchanged) |
| `12.5%` | `12.5%` | `12.5%` (percentage — unchanged) |

### Unchanged behaviour
- Tokens not followed by a scale word are unaffected.
- Dates, percentages, and ISO dates are not modified.
- Existing tests in `test/claims.test.js` continue to pass.
