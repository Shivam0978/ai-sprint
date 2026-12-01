/**
 * Text preprocessing utilities for CareerMatch.
 * Preserves technical symbols such as C++, C#, .NET, Node.js, and CI/CD
 * while normalizing whitespace, punctuation, and unicode artifacts.
 */

const TECHNICAL_EXPRESSIONS = [
  'c++',
  'c#',
  'f#',
  '.net',
  'asp.net',
  'node.js',
  'next.js',
  'nuxt.js',
  'vue.js',
  'react.js',
  'angular.js',
  'express.js',
  'nest.js',
  'three.js',
  'd3.js',
  'chart.js',
  'socket.io',
  'ci/cd',
  'ui/ux',
  'tcp/ip',
  'pl/sql',
  'scikit-learn',
  'spring boot',
  'tailwind css',
  'a/b testing',
];

/**
 * Normalize raw text into clean lines while keeping technical tokens intact.
 * Useful for sentence/section-aware analysis (e.g., job requirement classification).
 *
 * @param {string} rawText
 * @returns {string}
 */
export function normalizeTextKeepLines(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    return '';
  }

  return rawText
    // Replace zero-width and non-breaking spaces
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\u00A0/g, ' ')
    // Normalize smart quotes and dashes
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    // Replace common bullet symbols with newline + space so items remain separated
    .replace(/[•▪◦●■◆▸▹➢➤★☆✓✔]/g, '\n')
    // Normalize CRLF -> LF
    .replace(/\r\n?/g, '\n')
    // Collapse horizontal whitespace on each line
    .split('\n')
    .map((line) => line.replace(/[ \t\f\v]+/g, ' ').trim())
    .filter((line, idx, arr) => line !== '' || (idx > 0 && arr[idx - 1] !== ''))
    .join('\n')
    .trim();
}

/**
 * Strip irrelevant surrounding punctuation from a token while preserving
 * meaningful technical characters (+, #, ., /, -) when integral to a skill.
 *
 * @param {string} token
 * @returns {string}
 */
export function cleanToken(token) {
  if (!token) return '';

  // Remove leading punctuation except '.' for '.net'
  let cleaned = token.replace(/^[^\w.+/#-]+/, '');
  // Remove leading '.' unless followed by 'net'
  if (cleaned.startsWith('.') && !/^\.net\b/i.test(cleaned)) {
    cleaned = cleaned.replace(/^\.+/, '');
  }

  // Remove trailing punctuation except '+' or '#' (for C++, C#, F#)
  cleaned = cleaned.replace(/[^\w+#]+$/, '');

  return cleaned;
}

/**
 * Preprocess document text for skill extraction and tokenization.
 *
 * @param {string} rawText
 * @returns {{
 *   originalText: string,
 *   cleanText: string,
 *   lowercaseText: string,
 *   lines: string[],
 *   tokens: string[],
 *   uniqueTokens: string[],
 *   preservedExpressions: string[]
 * }}
 */
export function preprocessText(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    return {
      originalText: '',
      cleanText: '',
      lowercaseText: '',
      lines: [],
      tokens: [],
      uniqueTokens: [],
      preservedExpressions: [],
    };
  }

  const lineNormalized = normalizeTextKeepLines(rawText);
  const lines = lineNormalized
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  // Remove irrelevant punctuation (e.g., quotes, brackets, parens, ?, !, *, @, ~)
  // while keeping alphanumeric, spaces, +, #, ., /, -, _, :, ,, ;
  const cleanText = lineNormalized
    .replace(/[()[\]{}"'?!*~@^`=<>$%&\\|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const lowercaseText = cleanText.toLowerCase();

  // Tokenize while keeping technical punctuation inside tokens
  const rawTokens = lowercaseText.split(/[\s,;]+/).filter(Boolean);
  const tokens = rawTokens.map(cleanToken).filter(Boolean);

  const uniqueTokens = Array.from(new Set(tokens));

  const preservedExpressions = TECHNICAL_EXPRESSIONS.filter((expr) => {
    const escaped = expr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(`(?<![a-z0-9_+#.])${escaped}(?![a-z0-9_+#])`, 'i');
    return pattern.test(lowercaseText);
  });

  return {
    originalText: rawText,
    cleanText,
    lowercaseText,
    lines,
    tokens,
    uniqueTokens,
    preservedExpressions,
  };
}

/**
 * Split text into logical segments/sentences for contextual analysis.
 *
 * @param {string} rawText
 * @returns {string[]}
 */
export function splitIntoSegments(rawText) {
  const normalized = normalizeTextKeepLines(rawText);
  if (!normalized) return [];

  const segments = [];
  for (const line of normalized.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    // Split on sentence-ending periods (avoid splitting '.net' or 'node.js')
    const parts = trimmed.split(/(?<!\b(?:node|next|nuxt|vue|react|angular|express|nest|three|d3|chart|e|i))(?<!\s)\.\s+(?=[A-Z0-9])/);
    for (const part of parts) {
      const p = part.trim();
      if (p) segments.push(p);
    }
  }
  return segments;
}
