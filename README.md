# Hexed Receipt

Paste a paragraph. Every sentence with a number or date becomes a ghost card: red afterimage, UNSOURCED stamp, floating. Type a source and the ghost is bound: it settles and takes a dark BOUND stamp. The fog, the red edge of the page and the candle all follow one number, the share of claims still unsourced. Export stays sealed until it reaches zero.

Live: https://hexed-receipt.pages.dev/

Kiroween 2026 entry, Costume Contest category. Built with Kiro CLI.

## Try it

Serve the folder over HTTP (ES modules do not load from `file://`) and open `index.html`:

```
npx http-server .
```

1. Paste text such as `Revenue grew 12% in 2023. The city has 4.5 million people.`
2. Press Extract.
3. Fill in a source on each card. Export unlocks when none is blank.

## Tests

```
npm test
```

`node --test` runs every file in `test/` (63 tests). No dependencies.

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
