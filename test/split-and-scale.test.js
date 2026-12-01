import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractClaims, splitSentences, tokenise } from '../claims.js';

// ── Bug 1: sentence ending in a digit-period should split ────────────────────

test('Bug1 exact example: two sentences split correctly', () => {
  const result = splitSentences('Revenue grew 12% in 2023. The city has 4.5 million people.');
  assert.equal(result.length, 2);
  assert.ok(result[0].text.includes('2023'));
  assert.ok(result[1].text.includes('4.5'));
});

test('Bug1: decimal in mid-sentence does not cause spurious split', () => {
  const result = splitSentences('The city has 4.5 million people.');
  assert.equal(result.length, 1);
});

test('Bug1: sentence ending with plain digit-period splits from following sentence', () => {
  const result = splitSentences('The year was 2023. Next came 2024.');
  assert.equal(result.length, 2);
});

test('Bug1: ellipsis does not trigger a sentence split', () => {
  const result = splitSentences('Wait... Really?');
  // The ellipsis dots should not create extra sentences; 'Really?' is the terminal
  assert.ok(result.length <= 2);
  // There should be no empty-text entries
  for (const s of result) assert.ok(s.text.trim().length > 0);
});

test('Bug1: Pi sentence is not split at decimal point', () => {
  const result = splitSentences('Pi is approximately 3.14159.');
  assert.equal(result.length, 1);
});

// ── Bug 2: scale words must be absorbed into numeric tokens ──────────────────

test('Bug2 exact example (plain): 1.2 million units → token is "1.2 million"', () => {
  const tokens = tokenise('1.2 million units');
  assert.equal(tokens.length, 1);
  assert.equal(tokens[0].toLowerCase(), '1.2 million');
});

test('Bug2 exact example (currency): $3 billion revenue → token is "$3 billion"', () => {
  const tokens = tokenise('$3 billion revenue');
  assert.equal(tokens.length, 1);
  assert.equal(tokens[0].toLowerCase(), '$3 billion');
});

test('Bug2: case-insensitive scale word', () => {
  const tokens = tokenise('4 Million people');
  assert.equal(tokens.length, 1);
  assert.equal(tokens[0].toLowerCase(), '4 million');
});

test('Bug2: thousand suffix', () => {
  const tokens = tokenise('4,500 thousand');
  assert.equal(tokens.length, 1);
  assert.equal(tokens[0].toLowerCase(), '4,500 thousand');
});

test('Bug2: trillion suffix', () => {
  const tokens = tokenise('1 trillion dollars');
  assert.ok(tokens[0].toLowerCase().startsWith('1 trillion'));
});

test('Bug2: no scale word — decimal token unchanged', () => {
  const tokens = tokenise('3.14159');
  assert.equal(tokens.length, 1);
  assert.equal(tokens[0], '3.14159');
});

test('Bug2: percentage token unchanged (no scale absorbed)', () => {
  const tokens = tokenise('12.5%');
  assert.equal(tokens.length, 1);
  assert.equal(tokens[0], '12.5%');
});

// ── Bug 3: scale word must not match inside a longer word ────────────────────

test('Bug3: "3 millionaires" yields token "3", not "3 million"', () => {
  const tokens = tokenise('3 millionaires');
  assert.equal(tokens.length, 1);
  assert.equal(tokens[0], '3');
});

test('Bug3: "1.2 million units" still yields "1.2 million" (word boundary present)', () => {
  const tokens = tokenise('1.2 million units');
  assert.equal(tokens.length, 1);
  assert.equal(tokens[0].toLowerCase(), '1.2 million');
});

test('Bug3: "5 billions" does not absorb "billions" (no word boundary after "billion")', () => {
  const tokens = tokenise('5 billions');
  // "billions" has no word boundary after "billion" before the 's', so scale is not absorbed
  assert.equal(tokens.length, 1);
  assert.equal(tokens[0], '5');
});

// ── End-to-end: split + scale together ───────────────────────────────────────

test('End-to-end: Bug1 example produces two claims, second has "4.5 million"', () => {
  const claims = extractClaims('Revenue grew 12% in 2023. The city has 4.5 million people.');
  assert.equal(claims.length, 2);
  const second = claims[1];
  assert.ok(
    second.numbers.some(n => n.toLowerCase() === '4.5 million'),
    `Expected "4.5 million" in numbers, got: ${JSON.stringify(second.numbers)}`
  );
});
