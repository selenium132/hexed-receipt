# Tasks — split-and-scale-fix

## Task 1 — Fix TERM_RE in splitSentences (Bug 1)

**File:** `claims.js`

Remove the negative lookbehind `(?<!\d)` from the period alternative in
`TERM_RE`, leaving the negative lookahead `(?!\d)` intact.

Before:
```js
const TERM_RE = /([!?]|(?<!\d)\.(?!\d))["')]?/g;
```

After:
```js
const TERM_RE = /([!?]|\.(?!\d))["')]?/g;
```

Acceptance: `splitSentences('Revenue grew 12% in 2023. The city has 4.5 million people.')` returns an array of length 2.

---

## Task 2 — Extend TOKEN_RE with scale-word suffix (Bug 2)

**File:** `claims.js`

1. Define a constant `SCALE = '(?:\\s*(?:thousand|million|billion|trillion))?'`.
2. Append `SCALE` to alternatives 4, 5, 7, and 8 (currency-symbol, currency-code, decimal, integer).
3. Add the `'i'` flag to TOKEN_RE so scale words match case-insensitively.

Acceptance:
- `tokenise('1.2 million units')` returns `['1.2 million']`.
- `tokenise('$3 billion revenue')` returns `['$3 billion']`.

---

## Task 3 — Add regression tests

**File:** `test/split-and-scale.test.js` (new)

Write tests covering the nine scenarios listed in design.md §Regression test
plan.  Import `extractClaims`, `splitSentences`, and `tokenise` from
`../claims.js`.  Export `tokenise` from `claims.js` if not already exported.

---

## Task 4 — Export tokenise

**File:** `claims.js`

Add `tokenise` to the named export so regression tests can call it directly.

Before:
```js
export { extractClaims, splitSentences };
```

After:
```js
export { extractClaims, splitSentences, tokenise };
```

---

## Task 5 — Run tests and verify

Run `npm test`.  All tests (existing + new) must pass.

---

## Task 6 — Add word boundary after scale words (Bug 3)

**File:** `claims.js`

The `SCALE` constant matched scale words as a prefix, so `'3 millionaires'`
produced the token `'3 million'`.  Fix by appending `\\b` inside the
non-capturing group so the scale word must end at a word boundary.

Before:
```js
const SCALE = '(?:\\s*(?:thousand|million|billion|trillion))?';
```

After:
```js
const SCALE = '(?:\\s*(?:thousand|million|billion|trillion)\\b)?';
```

Acceptance:
- `tokenise('3 millionaires')` returns `['3']`.
- `tokenise('1.2 million units')` still returns `['1.2 million']`.

**Regression tests added:** `test/split-and-scale.test.js` — three new cases
under the "Bug 3" heading.
