# Tasks: claim-extract

Each task ships with a passing `node --test` test before the next task begins.  
All tests live in `test/claims.test.js` and import from `../claims.js`.

---

## Task 1 — Scaffold module and guard clause ✅

**Work:**
- Create `claims.js` exporting `extractClaims` via `module.exports`.
- Return `[]` for `null`, `undefined`, and `""` without throwing.
- Create `test/claims.test.js` with the Node built-in runner.

**Test:**
```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractClaims } from '../claims.js';

test('returns [] for null', () => assert.deepEqual(extractClaims(null), []));
test('returns [] for undefined', () => assert.deepEqual(extractClaims(undefined), []));
test('returns [] for empty string', () => assert.deepEqual(extractClaims(''), []));
```

---

## Task 2 — Sentence splitter ✅

**Work:**
- Implement `splitSentences(text)` (internal helper) that returns
  `Array<{ text: string, start: number, end: number }>`.
- `start`/`end` are zero-based offsets into the original input.
- Handle trailing text with no terminal punctuation as a final sentence.

**Test:**
```js
test('splits two sentences', () => {
  const result = splitSentences('Hello world. Goodbye.');
  assert.equal(result.length, 2);
  assert.equal(result[0].text.trim(), 'Hello world.');
  assert.equal(result[1].text.trim(), 'Goodbye.');
});

test('single sentence no punctuation', () => {
  const result = splitSentences('No period');
  assert.equal(result.length, 1);
  assert.equal(result[0].start, 0);
});

test('offsets are consistent', () => {
  const src = 'First sentence. Second sentence.';
  const result = splitSentences(src);
  for (const s of result) {
    assert.ok(src.slice(s.start, s.end).includes(s.text.trim()));
  }
});
```

*(Export `splitSentences` for testing only, or test it indirectly via `extractClaims`.)*

---

## Task 3 — Token regex: integers and decimals ✅

**Work:**
- Implement `tokenise(sentenceText)` (internal helper) using a single combined
  regex applied with the `g` flag.
- For this task: recognise integers (bare and thousands-separated) and decimals.

**Test:**
```js
test('extracts bare integer', () => {
  const [c] = extractClaims('There are 42 items.');
  assert.deepEqual(c.numbers, ['42']);
});

test('extracts thousands-separated integer', () => {
  const [c] = extractClaims('The budget is 1,000,000 dollars.');
  assert.ok(c.numbers.includes('1,000,000'));
});

test('extracts decimal', () => {
  const [c] = extractClaims('Pi is approximately 3.14159.');
  assert.ok(c.numbers.includes('3.14159'));
});

test('no tokens returns []', () => {
  assert.deepEqual(extractClaims('No numbers here.'), []);
});
```

---

## Task 4 — Token regex: percentages and currency ✅

**Work:**
- Extend the combined regex to recognise percentages (`45%`, `0.5%`) and
  currency amounts with symbol prefix (`$`, `€`, `£`, `¥`) or code suffix
  (`USD`, `EUR`, `GBP`, `JPY`).
- More-specific patterns must precede the integer fallback.

**Test:**
```js
test('extracts percentage', () => {
  const [c] = extractClaims('Growth was 12.5% last year.');
  assert.ok(c.numbers.includes('12.5%'));
});

test('extracts symbol-prefix currency', () => {
  const [c] = extractClaims('The price is $1,200.00.');
  assert.ok(c.numbers.includes('$1,200.00'));
});

test('extracts euro amount', () => {
  const [c] = extractClaims('Cost: €450.');
  assert.ok(c.numbers.includes('€450'));
});

test('extracts code-suffix currency', () => {
  const [c] = extractClaims('Transfer 500 JPY to the account.');
  assert.ok(c.numbers.some(n => n.includes('JPY')));
});
```

---

## Task 5 — Token regex: dates (ISO, numeric, named) ✅

**Work:**
- Extend the combined regex to recognise:
  - ISO dates: `2024-03-15`
  - Numeric dates: `03/15/2024`, `3-15-2024`
  - Named dates: `March 15, 2024` / `Mar 15 2024`
- ISO and named-date patterns must precede the integer/year fallback.

**Test:**
```js
test('extracts ISO date', () => {
  const [c] = extractClaims('The event is on 2024-03-15.');
  assert.ok(c.numbers.includes('2024-03-15'));
});

test('extracts numeric date with slash', () => {
  const [c] = extractClaims('Filed on 03/15/2024.');
  assert.ok(c.numbers.some(n => n.includes('03/15/2024') || n.includes('15/2024')));
});

test('extracts named date', () => {
  const [c] = extractClaims('Born January 1, 2000.');
  assert.ok(c.numbers.some(n => n.startsWith('January') || n.startsWith('Jan')));
});

test('extracts abbreviated month date', () => {
  const [c] = extractClaims('Deadline: Feb 28 2025.');
  assert.ok(c.numbers.some(n => n.startsWith('Feb')));
});
```

---

## Task 6 — Standalone year recognition (1900–2099) ✅

**Work:**
- Verify that four-digit years in range 1900–2099 are captured by the existing
  integer or date patterns. No new pattern needed if the integer pattern already
  handles them; add a word-boundary guard if bare years are being swallowed by
  surrounding digits.

**Test:**
```js
test('recognises standalone year 2024', () => {
  const [c] = extractClaims('Founded in 2024.');
  assert.ok(c.numbers.includes('2024'));
});

test('recognises year 1999', () => {
  const [c] = extractClaims('The report covers 1999.');
  assert.ok(c.numbers.includes('1999'));
});

test('year inside ISO date is not double-counted', () => {
  const [c] = extractClaims('Date: 2024-01-01.');
  const isoMatches = c.numbers.filter(n => n === '2024-01-01');
  assert.equal(isoMatches.length, 1);
  assert.ok(!c.numbers.includes('2024') || c.numbers[0] === '2024-01-01');
});
```

---

## Task 7 — Claim object shape and multiple tokens per sentence ✅

**Work:**
- Confirm that `extractClaims` assembles the full claim shape:
  `{ sentence, start, end, numbers }`.
- Confirm that a sentence with several tokens yields exactly one claim listing
  all tokens.

**Test:**
```js
test('claim has correct shape', () => {
  const src = 'Revenue was $5M in 2023.';
  const [c] = extractClaims(src);
  assert.ok(typeof c.sentence === 'string');
  assert.ok(typeof c.start === 'number');
  assert.ok(typeof c.end === 'number');
  assert.ok(Array.isArray(c.numbers) && c.numbers.length > 0);
});

test('multiple tokens in one sentence → one claim', () => {
  const [c] = extractClaims('Sales rose 20% to $1,500 in 2022.');
  assert.equal(extractClaims('Sales rose 20% to $1,500 in 2022.').length, 1);
  assert.ok(c.numbers.length >= 3);
});

test('two numeric sentences → two claims', () => {
  const result = extractClaims('Tax is 5%. Profit was $200.');
  assert.equal(result.length, 2);
});
```

---

## Task 8 — Offset fidelity (property test with seeded generator) ✅

**Work:**
- Add a seeded pseudo-random generator (LCG, no external library) to build
  synthetic inputs by shuffling sentence templates with and without tokens.
- For every claim returned, assert the offset contract holds.

**Test:**
```js
test('property: slice(start, end) contains sentence for 500 random inputs', () => {
  // Seeded LCG
  let seed = 0xdeadbeef;
  const rand = () => { seed = (seed * 1664525 + 1013904223) & 0xffffffff; return (seed >>> 0) / 0xffffffff; };
  const pick = arr => arr[Math.floor(rand() * arr.length)];

  const numericTemplates = [
    'Revenue was $1,200 in 2023.',
    'Growth hit 45% last quarter.',
    'The ISO date 2024-03-15 matters.',
    'Filed on 01/15/2001.',
    'Born January 1, 1990.',
    'Price: €500.',
    'Transfer 300 JPY.',
    'Score: 99.9.',
  ];
  const plainTemplates = [
    'No figures here.',
    'Everything looks fine.',
    'The sky is blue.',
  ];

  for (let i = 0; i < 500; i++) {
    const sentences = Array.from({ length: Math.floor(rand() * 5) + 1 }, () =>
      rand() > 0.4 ? pick(numericTemplates) : pick(plainTemplates)
    );
    const text = sentences.join(' ');
    const claims = extractClaims(text);
    for (const c of claims) {
      const slice = text.slice(c.start, c.end);
      assert.ok(
        slice.includes(c.sentence),
        `slice "${slice}" does not contain sentence "${c.sentence}" (input: "${text}")`
      );
    }
  }
});
```

---

## Task 9 — Edge cases and robustness ✅

**Work:**
- Handle input that is all whitespace, only punctuation, mixed newlines, and
  very long single sentences without throwing.

**Test:**
```js
test('whitespace-only input returns []', () => {
  assert.deepEqual(extractClaims('   \n\t  '), []);
});

test('punctuation-only input returns []', () => {
  assert.deepEqual(extractClaims('...!!!???'), []);
});

test('newline-separated sentences', () => {
  const result = extractClaims('Line one has 5 items.\nLine two has no numbers.');
  assert.equal(result.length, 1);
  assert.ok(result[0].numbers.includes('5'));
});

test('very long sentence does not throw', () => {
  const long = 'word '.repeat(10000) + '42 at the end.';
  assert.doesNotThrow(() => extractClaims(long));
  const [c] = extractClaims(long);
  assert.ok(c.numbers.includes('42'));
});
```
