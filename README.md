# Hexed Receipt

Paste a paragraph. Every sentence with a number or date becomes a card with a red UNSOURCED stamp. Type a source on a card and its stamp lifts. Export stays locked until every card has a source.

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

`node --test` runs `test/claims.test.js` and `test/lock.test.js`. No dependencies.

## Kiro spec to running code

The `/.kiro` folder is part of this repo and is the source of the code.

| Kiro spec | Code |
|---|---|
| `.kiro/specs/claim-extract/` | `claims.js` |
| `.kiro/specs/export-lock/` | `lock.js` |
| `.kiro/specs/receipt-ui/` | `index.html` |
| `.kiro/steering/` | product and tech rules the specs follow |

## License

MIT. Author: Kanemochi (pen name).
