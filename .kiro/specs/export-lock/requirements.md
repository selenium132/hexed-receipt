# Requirements: export-lock

## Overview

`lock.js` provides two pure functions that govern whether a set of receipt cards can be exported. `exportState(cards)` inspects the cards and reports whether the export is locked and how many cards lack a source. `export(cards)` produces the plain-text export or throws if any card is unsourced. Neither function makes network calls or touches storage.

---

## Functional requirements

### REQ-1 — Export state: fully sourced

WHEN every card in the array has a non-blank `source` field  
THEN `exportState(cards)` returns `{ locked: false, unsourcedCount: 0 }`.

### REQ-2 — Export state: unsourced cards present

WHEN at least one card has a blank or whitespace-only `source` field  
THEN `exportState(cards)` returns `{ locked: true, unsourcedCount: N }`  
WHERE `N` is the number of cards whose source is blank or whitespace-only.

### REQ-3 — Blank source definition

WHEN a card's `source` field is `undefined`, `null`, the empty string `""`, or a string containing only whitespace characters  
THEN that card counts as unsourced for the purposes of REQ-2 and REQ-5.

### REQ-4 — Empty card array

WHEN the `cards` array is empty  
THEN `exportState(cards)` returns `{ locked: false, unsourcedCount: 0 }`  
AND `export(cards)` returns an empty string.

### REQ-5 — Export: locked state throws

WHEN `export(cards)` is called and at least one card is unsourced  
THEN the function throws an error  
AND does not return a value.

### REQ-6 — Export: plain-text format

WHEN `export(cards)` is called and no card is unsourced  
THEN the function returns a string in which each card is represented as one line:  
`<sentence> [<numbers joined by ", ">] — <source>`  
AND the lines are joined by newline characters (`\n`).

### REQ-7 — Export line order

WHEN `export(cards)` produces output  
THEN the lines appear in the same order as the input `cards` array.

### REQ-8 — Pure functions, no side effects

WHEN either function is called  
THEN it does not modify the input array or its elements, make network requests, read or write storage, or produce output other than its return value or a thrown error.

---

## Card shape

Each card object is expected to have:

| Field      | Type       | Description |
|------------|------------|-------------|
| `sentence` | `string`   | The original claim sentence |
| `numbers`  | `string[]` | Recognised tokens from the sentence |
| `source`   | `string \| undefined \| null` | User-provided source attribution |

`exportState` and `export` only inspect `source`, `sentence`, and `numbers`. They do not require or validate other fields.

---

## Out of scope

- **Truth judgement.** These functions do not evaluate whether claims are accurate.
- **UI rendering.** Output is plain text; formatting for HTML is handled elsewhere.
- **Persistence.** No reading or writing to any storage medium.
