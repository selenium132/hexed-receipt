# Hexed Receipt

Paste an AI answer into a post and its numbers go out under your name with no source. Hexed Receipt turns every sentence with a number or date into a ghost card. Name a source and the ghost is bound. Export stays sealed until every card has one.

Open https://hexed-receipt.pages.dev, paste a paragraph such as `Revenue grew 12% in 2023.`, then press Extract. No login, no network calls. The page does not check whether a claim is true.

## What Kiro made (all in `/.kiro`)

- `specs/` (5): `claim-extract`, `export-lock`, `receipt-ui`, `haunt-ui`, and the bugfix spec `split-and-scale-fix`. The code and the tests came from their task lists.
- `steering/` (product.md, tech.md): every effect must map to a state; static HTML, `node --test`.

Tests: `npm test` (63 tests). License: MIT.

## Kiro spec to running code

The `/.kiro` folder is part of this repo and is the source of the code.

| Kiro spec | Code |
|---|---|
| `.kiro/specs/claim-extract/` | `claims.js` |
| `.kiro/specs/export-lock/` | `lock.js` |
| `.kiro/specs/receipt-ui/` | `index.html` (cards, keyboard order) |
| `.kiro/specs/haunt-ui/` | `index.html` (fog, ghost and bound states, candle, status line) |
| `.kiro/specs/split-and-scale-fix/` | `claims.js` (bugfix: split after a year, keep "million") |
| `.kiro/steering/` | product and tech rules the specs follow |

## License

MIT. Author: Kanemochi (pen name).
