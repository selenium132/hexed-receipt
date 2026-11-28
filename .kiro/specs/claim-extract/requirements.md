# Requirements: claim-extract

## Overview

`extractClaims(text)` is a pure function that scans a plain-text string and returns one claim object per sentence containing at least one number or date. It is the extraction layer for Hexed Receipt: it finds what must be sourced but does not judge whether any claim is true.

---

## Functional requirements

### REQ-1 — Sentence scanning

WHEN the caller passes a non-empty string  
THEN the function splits the input into sentences and examines each one independently.

### REQ-2 — Claim per sentence

WHEN a sentence contains at least one recognised number or date token  
THEN the function emits exactly one claim object for that sentence,  
AND that object contains:
- `sentence` — the full sentence text, trimmed of leading/trailing whitespace
- `start` — the zero-based character offset in the input where the sentence begins
- `end` — the zero-based character offset one past the last character of the sentence
- `numbers` — a non-empty array of every recognised token string found in the sentence, in order of appearance

### REQ-3 — Multiple tokens, one claim

WHEN a sentence contains more than one recognised token  
THEN all tokens appear in `numbers` in left-to-right order  
AND only one claim object is emitted for that sentence.

### REQ-4 — Empty result for token-free input

WHEN the input contains no sentence with a recognised token  
THEN the function returns an empty array `[]`  
AND does not throw.

### REQ-5 — Null / undefined / empty input

WHEN the input is `null`, `undefined`, or the empty string `""`  
THEN the function returns `[]`  
AND does not throw.

### REQ-6 — Offset fidelity

WHEN the caller slices `text` from `claim.start` to `claim.end`  
THEN the result equals `text.slice(claim.start, claim.end)`  
AND that slice contains `claim.sentence` (possibly with surrounding whitespace from separators).

---

## Token recognition

### REQ-7 — Integers

WHEN a sentence contains a bare integer (e.g. `42`, `1,000`, `1,000,000`)  
THEN it is recognised as a token.  
Thousands-separated integers (digit groups of 1–3 separated by commas) are treated as one token.

### REQ-8 — Decimals

WHEN a sentence contains a decimal number (e.g. `3.14`, `0.5`, `1,234.56`)  
THEN it is recognised as one token.

### REQ-9 — Percentages

WHEN a sentence contains a percentage (e.g. `45%`, `0.5%`)  
THEN the entire token including `%` is recognised as one token.

### REQ-10 — Currency amounts

WHEN a sentence contains an amount preceded or followed by a currency symbol or code  
THEN the currency marker and the numeric part together are recognised as one token.  
Recognised markers: `$`, `€`, `£`, `¥`, `USD`, `EUR`, `GBP`, `JPY`  
Examples: `$1,200.00`, `€45`, `¥500`, `1200 USD`, `300 EUR`.

### REQ-11 — Years

WHEN a sentence contains a standalone four-digit year in the range 1900–2099  
THEN it is recognised as one token (e.g. `2024`, `1999`).  
A year is standalone when it is not part of a longer digit sequence.

### REQ-12 — Month-day-year dates

WHEN a sentence contains a date in a month-day-year textual form  
THEN it is recognised as one token.  
Recognised forms:
- `January 1, 2024` / `Jan 1, 2024` (full or three-letter month abbreviation, optional comma)
- `1/15/2024`, `01-15-2024` (numeric month/day/year with `/` or `-` separator)

### REQ-13 — ISO dates

WHEN a sentence contains an ISO 8601 calendar date (`YYYY-MM-DD`)  
THEN it is recognised as one token (e.g. `2024-03-15`).

---

## Out of scope

- **Truth judgement.** The function does not evaluate whether a claim is accurate.
- **Network or storage.** The function is pure; it makes no I/O calls.
- **HTML or markdown parsing.** Input is treated as plain text.
- **Sentence boundary edge cases beyond standard punctuation.** Abbreviations, ellipses, and dialogue are handled on a best-effort basis.
