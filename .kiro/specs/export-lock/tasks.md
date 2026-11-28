# Tasks: export-lock

Each task ships with passing `node --test` tests before the next task begins.  
All tests live in `test/lock.test.js` and import from `../lock.js`.

---

## Task 1 — Scaffold `lock.js` and `isBlank` helper

**Work:**
- Create `lock.js` with no external dependencies.
- Implement the internal `isBlank(value)` helper: returns `true` for `null`,
  `undefined`, `""`, and strings that are entirely whitespace; `false` otherwise.
- Export `exportState` and `export` as named exports (the second as the property
  name `export` on `module.exports`; the internal function may be named `exportCards`).
- Both functions may be stubs at this stage as long as the module loads and
  `isBlank` is exercised through `exportState`.

**Tests:**
```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exportState } from '../lock.js';

test('empty array is not locked', () => {
  assert.deepEqual(exportState([]), { locked: false, unsourcedCount: 0 });
});

test('all sourced cards: not locked', () => {
  const cards = [
    { sentence: 'Revenue was $1M.', numbers: ['$1M'], source: 'Reuters' },
    { sentence: 'Growth was 10%.', numbers: ['10%'], source: 'Bloomberg' },
  ];
  assert.deepEqual(exportState(cards), { locked: false, unsourcedCount: 0 });
});
```

---

## Task 2 — `exportState`: unsourced card detection

**Work:**
- Complete `exportState(cards)` so it counts cards where `isBlank(c.source)` is
  `true` and returns `{ locked: true, unsourcedCount: N }` when `N > 0`.

**Tests:**
```js
test('one unsourced card: locked with count 1', () => {
  const cards = [
    { sentence: 'Price is $50.', numbers: ['$50'], source: '' },
    { sentence: 'Tax is 5%.', numbers: ['5%'], source: 'IRS' },
  ];
  assert.deepEqual(exportState(cards), { locked: true, unsourcedCount: 1 });
});

test('all unsourced: count equals array length', () => {
  const cards = [
    { sentence: 'A is 1.', numbers: ['1'], source: null },
    { sentence: 'B is 2.', numbers: ['2'], source: undefined },
    { sentence: 'C is 3.', numbers: ['3'], source: '   ' },
  ];
  assert.deepEqual(exportState(cards), { locked: true, unsourcedCount: 3 });
});

test('whitespace-only source counts as unsourced', () => {
  const cards = [{ sentence: 'X is 7.', numbers: ['7'], source: '\t\n ' }];
  assert.deepEqual(exportState(cards), { locked: true, unsourcedCount: 1 });
});

test('source with leading/trailing spaces but non-blank content: sourced', () => {
  const cards = [{ sentence: 'X is 7.', numbers: ['7'], source: '  AP  ' }];
  assert.deepEqual(exportState(cards), { locked: false, unsourcedCount: 0 });
});
```

---

## Task 3 — `export`: throws when locked

**Work:**
- Implement `exportCards` (exported as `export`) so it calls `exportState` and
  throws an `Error` when `locked` is `true`.
- The error message must mention the unsourced count (exact wording is not
  tested; only that it throws).

**Tests:**
```js
import lock from '../lock.js'; // default import not required; use named

test('export throws when one card is unsourced', () => {
  const cards = [{ sentence: 'Sales up 20%.', numbers: ['20%'], source: '' }];
  assert.throws(() => lock.export(cards), { name: 'Error' });
});

test('export throws when multiple cards are unsourced', () => {
  const cards = [
    { sentence: 'A is 1.', numbers: ['1'], source: null },
    { sentence: 'B is 2.', numbers: ['2'], source: 'WSJ' },
    { sentence: 'C is 3.', numbers: ['3'], source: undefined },
  ];
  assert.throws(() => lock.export(cards), { name: 'Error' });
});

test('export does not throw when all cards are sourced', () => {
  const cards = [{ sentence: 'Sales up 20%.', numbers: ['20%'], source: 'Reuters' }];
  assert.doesNotThrow(() => lock.export(cards));
});
```

---

## Task 4 — `export`: plain-text line format

**Work:**
- Complete `exportCards` to return a string where each card is formatted as:
  `<sentence> [<numbers joined by ", ">] — <source>`
  with lines joined by `\n`.
- Empty array returns `""`.

**Tests:**
```js
test('single card formats correctly', () => {
  const cards = [{ sentence: 'Revenue was $1M.', numbers: ['$1M'], source: 'Reuters' }];
  assert.equal(lock.export(cards), 'Revenue was $1M. [$1M] — Reuters');
});

test('multiple numbers joined by comma-space', () => {
  const cards = [{
    sentence: 'Sales rose 20% to $1,500 in 2022.',
    numbers: ['20%', '$1,500', '2022'],
    source: 'Bloomberg',
  }];
  assert.equal(
    lock.export(cards),
    'Sales rose 20% to $1,500 in 2022. [20%, $1,500, 2022] — Bloomberg'
  );
});

test('multiple cards joined by newline in input order', () => {
  const cards = [
    { sentence: 'Tax is 5%.', numbers: ['5%'], source: 'IRS' },
    { sentence: 'Rate is 3.5%.', numbers: ['3.5%'], source: 'Fed' },
  ];
  const lines = lock.export(cards).split('\n');
  assert.equal(lines.length, 2);
  assert.ok(lines[0].startsWith('Tax is 5%.'));
  assert.ok(lines[1].startsWith('Rate is 3.5%.'));
});

test('empty array returns empty string', () => {
  assert.equal(lock.export([]), '');
});
```

---

## Task 5 — Immutability and purity

**Work:**
- Verify that neither `exportState` nor `export` mutates the input array or
  any card object.

**Tests:**
```js
test('exportState does not mutate cards', () => {
  const cards = [{ sentence: 'X is 1.', numbers: ['1'], source: '' }];
  const before = JSON.stringify(cards);
  exportState(cards);
  assert.equal(JSON.stringify(cards), before);
});

test('export does not mutate cards', () => {
  const cards = [{ sentence: 'X is 1.', numbers: ['1'], source: 'AP' }];
  const before = JSON.stringify(cards);
  lock.export(cards);
  assert.equal(JSON.stringify(cards), before);
});
```

---

## Task 6 — Edge cases

**Work:**
- Handle cards whose `numbers` array is empty (no crash; still formats).
- Handle cards whose `sentence` is an empty string.
- Confirm `exportState` and `export` never throw on well-formed input.

**Tests:**
```js
test('card with empty numbers array formats without crash', () => {
  const cards = [{ sentence: 'No tokens.', numbers: [], source: 'AP' }];
  assert.doesNotThrow(() => lock.export(cards));
  assert.equal(lock.export(cards), 'No tokens. [] — AP');
});

test('card with empty sentence formats without crash', () => {
  const cards = [{ sentence: '', numbers: ['42'], source: 'Reuters' }];
  assert.doesNotThrow(() => lock.export(cards));
});

test('exportState never throws on empty source values', () => {
  const values = [null, undefined, '', '   ', '\t', '\n'];
  for (const source of values) {
    assert.doesNotThrow(() => exportState([{ sentence: 'X is 1.', numbers: ['1'], source }]));
  }
});
```
