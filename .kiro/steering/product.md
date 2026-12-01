# Hexed Receipt: product steering
- Every number or date claim in pasted text becomes a receipt card. A card with no named source is UNSOURCED. Export stays locked until none remain.
- The tool never judges whether a claim is true. It only forces a source field to be filled.
- Design language (Costume Contest, revised 2026-12-01): a haunted ledger. Ink background, paper cards, one red (#b3001b family) for the hex. An unsourced claim is a ghost: it haunts the page until a source binds it. Spookiness must carry meaning: how haunted the page looks is a direct readout of how many claims are still unsourced. Every effect maps to state (unsourced vs sourced vs all sourced); no decoration that means nothing.
- Readability rules stay hard: card text contrast is at least 4.5:1 in every state (haunt the card with afterimages, glow and motion, never by blurring or fading the words). Keyboard order follows the cards. Status changes are announced in an aria-live region.
- Respect prefers-reduced-motion. No network, no storage.
