// lock.js — pure ES module, no dependencies

/**
 * Returns true when value is null, undefined, empty string, or whitespace-only.
 * @param {*} value
 * @returns {boolean}
 */
function isBlank(value) {
  if (value == null) return true;
  if (typeof value !== 'string') return false;
  return value.trim().length === 0;
}

/**
 * Inspect cards and report whether export is blocked.
 *
 * @param {Array<{ sentence: string, numbers: string[], source?: string|null }>} cards
 * @returns {{ locked: boolean, unsourcedCount: number }}
 */
function exportState(cards) {
  let unsourcedCount = 0;
  for (const card of cards) {
    if (isBlank(card.source)) unsourcedCount++;
  }
  return { locked: unsourcedCount > 0, unsourcedCount };
}

/**
 * Render cards to a plain-text string, one line per card:
 *   <sentence> [<numbers>] — <source>
 *
 * Throws an Error when any card has a blank source.
 *
 * @param {Array<{ sentence: string, numbers: string[], source: string }>} cards
 * @returns {string}
 */
function exportCards(cards) {
  const state = exportState(cards);
  if (state.locked) {
    throw new Error(
      `Export blocked: ${state.unsourcedCount} unsourced card${state.unsourcedCount === 1 ? '' : 's'} remaining.`
    );
  }
  if (cards.length === 0) return '';
  return cards
    .map(c => `${c.sentence} [${c.numbers.join(', ')}] \u2014 ${c.source}`)
    .join('\n');
}

export { exportState };
export default { export: exportCards };
// Also expose as a named export so callers can do: import lock from '../lock.js'
// and lock.export(cards). The named `export` keyword is reserved, so the
// function is attached to the default object only.
