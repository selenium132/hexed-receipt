// claims.js — pure ES module, no dependencies

// --- Sentence splitter ---

/**
 * Split text into sentences, returning offset info for each.
 * @param {string} text
 * @returns {Array<{ text: string, start: number, end: number }>}
 */
function splitSentences(text) {
  // Find sentence boundary positions: index of the character AFTER the
  // terminal punctuation (and optional closing quote/paren).
  //
  // A period is a sentence terminator only when:
  //   - It is NOT preceded by a digit AND followed by a digit (decimal point).
  //   - It is NOT part of an ellipsis (...).
  // We collect the end positions of each sentence boundary, then slice.

  const boundaries = []; // positions where one sentence ends and the next begins

  // Regex: find candidate sentence terminators.
  // Group 1: everything up to and including the terminator + optional closer.
  // We use a lookahead to verify the period is not a decimal point.
  const TERM_RE = /([!?]|\.(?!\d))["')]?/g;

  let m;
  while ((m = TERM_RE.exec(text)) !== null) {
    // Position right after the terminator match
    const afterTerminator = m.index + m[0].length;
    // Skip if this is an ellipsis (the dot is immediately preceded by another dot)
    if (m[0].startsWith('.') && m.index > 0 && text[m.index - 1] === '.') {
      continue;
    }
    boundaries.push(afterTerminator);
  }

  if (boundaries.length === 0) {
    // No sentence terminators at all
    if (text.trim().length > 0) {
      return [{ text, start: 0, end: text.length }];
    }
    return [];
  }

  const results = [];
  let pos = 0;

  for (const boundary of boundaries) {
    const raw = text.slice(pos, boundary);
    if (raw.trim().length > 0) {
      // end is the boundary (after the terminator), start is pos (may include
      // leading whitespace from inter-sentence spacing)
      results.push({ text: raw, start: pos, end: boundary });
    }
    // Skip whitespace to find the start of the next sentence
    pos = boundary;
    while (pos < text.length && /\s/.test(text[pos])) pos++;
  }

  // Trailing text after last boundary
  if (pos < text.length) {
    const remaining = text.slice(pos);
    if (remaining.trim().length > 0) {
      results.push({ text: remaining, start: pos, end: text.length });
    }
  }

  return results;
}

// --- Token regex ---

const MONTHS_FULL =
  'January|February|March|April|May|June|July|August|September|October|November|December';
const MONTHS_ABBR = 'Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec';

// Optional scale-word suffix for magnitude tokens.
// \b ensures the scale word is not a prefix of a longer word (e.g. "millionaires").
const SCALE = '(?:\\s*(?:thousand|million|billion|trillion)\\b)?';

// Patterns ordered most-specific first (see design.md priority table)
const TOKEN_RE = new RegExp(
  [
    // 1. ISO date: 2024-03-15
    '\\d{4}-\\d{2}-\\d{2}',
    // 2. Named date: March 15, 2024 or Mar 15 2024
    `(?:${MONTHS_FULL}|${MONTHS_ABBR})\\s+\\d{1,2}(?:,\\s*|\\s+)(?:1[89]\\d{2}|20\\d{2})`,
    // 3. Numeric date: 03/15/2024 or 3-15-2024 (m/d/yyyy or m-d-yyyy)
    '\\d{1,2}[/\\-]\\d{1,2}[/\\-]\\d{4}',
    // 4. Currency symbol prefix: $1,200.00  €450  £50  ¥500  (+ optional scale word)
    '[$€£¥]\\s*\\d[\\d,]*(?:\\.\\d+)?' + SCALE,
    // 5. Currency code suffix: 1,200 USD  300 EUR  etc.  (+ optional scale word)
    '\\d[\\d,]*(?:\\.\\d+)?\\s*(?:USD|EUR|GBP|JPY)\\b' + SCALE,
    // 6. Percentage: 12.5%  45%
    '\\d[\\d,]*(?:\\.\\d+)?%',
    // 7. Decimal: 3.14  1,234.56  (+ optional scale word)
    '\\d[\\d,]*\\.\\d+' + SCALE,
    // 8. Integer / thousands-separated (also covers standalone years)  (+ optional scale word)
    '\\d[\\d,]*' + SCALE,
  ].join('|'),
  'gi'
);

/**
 * Extract all recognised tokens from a sentence string.
 * @param {string} sentenceText
 * @returns {string[]}
 */
function tokenise(sentenceText) {
  TOKEN_RE.lastIndex = 0;
  const tokens = [];
  let m;
  while ((m = TOKEN_RE.exec(sentenceText)) !== null) {
    tokens.push(m[0].trim());
  }
  return tokens;
}

// --- Public API ---

/**
 * Scan plain text and return one claim per sentence that contains a
 * recognised number or date token.
 *
 * @param {string|null|undefined} text
 * @returns {Array<{
 *   sentence: string,
 *   start:    number,
 *   end:      number,
 *   numbers:  string[]
 * }>}
 */
function extractClaims(text) {
  if (text == null || text === '') return [];

  const sentences = splitSentences(text);
  const claims = [];

  for (const s of sentences) {
    const tokens = tokenise(s.text);
    if (tokens.length > 0) {
      claims.push({
        sentence: s.text.trim(),
        start: s.start,
        end: s.end,
        numbers: tokens,
      });
    }
  }

  return claims;
}

export { extractClaims, splitSentences, tokenise };
