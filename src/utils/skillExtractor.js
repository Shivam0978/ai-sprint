/**
 * Skill Extraction Engine for CareerMatch.
 * Uses boundary-aware & phrase-aware matching, compound shorthand expansion,
 * and contextual section analysis for job requirement importance classification.
 */

import {
  DEFAULT_SKILL_DICTIONARY,
  COMPOUND_SKILL_EXPANSIONS,
} from './skillDictionary.js';
import { normalizeSkill } from './skillNormalizer.js';
import { normalizeTextKeepLines } from './textPreprocessor.js';

export const IMPORTANCE_WEIGHTS = {
  mandatory: 5,
  preferred: 3,
  optional: 1,
};

const MANDATORY_PATTERNS = [
  /\b(required|mandatory|must[- ]have|essential|minimum qualifications?|core requirements?|key requirements?|non-negotiable|strong proficiency|proven experience|you must have|requirements?:)\b/i,
];

const PREFERRED_PATTERNS = [
  /\b(preferred|nice[- ]to[- ]have|desirable|good to have|bonus|advantageous|would be a plus|is a plus|as a plus|plus if|strongly preferred|preferred qualifications?|preferred skills?)\b/i,
];

const OPTIONAL_PATTERNS = [
  /\b(optional|familiarity with|exposure to|awareness of|basic understanding|helpful if)\b/i,
];

const SECTION_HEADER_PATTERNS = [
  { importance: 'mandatory', regex: /^(?:required|mandatory|must[- ]have|minimum|core|essential|basic)\s*(?:skills|qualifications|requirements|experience)?\s*:?$/i },
  { importance: 'preferred', regex: /^(?:preferred|nice[- ]to[- ]have|bonus|desired|desirable|good to have|additional)\s*(?:skills|qualifications|requirements|experience)?\s*:?$/i },
  { importance: 'optional', regex: /^(?:optional|helpful|familiarity)\s*(?:skills|qualifications|requirements)?\s*:?$/i },
];

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Build a boundary-aware regex for an alias string.
 * Handles special technical characters (+, #, ., /) safely.
 */
function buildAliasRegex(alias, caseSensitive = false) {
  const escaped = escapeRegex(alias).replace(/\s+/g, '\\s+');

  // Left boundary: cannot be preceded by alphanumeric, _, +, #, ., or -
  // Note: '/' is allowed so slash-separated skills like 'C/C++' and 'HTML/CSS' match both sides
  const leftBoundary = alias.startsWith('.')
    ? '(?<![A-Za-z0-9_+#-])'
    : '(?<![A-Za-z0-9_+#.-])';

  // Right boundary: cannot be followed by alphanumeric, _, +, #, -, or '.<letter/digit>'
  // Note: '/' is allowed on the right (so 'HTML/CSS' and 'C/C++' match both sides)
  let rightBoundary = '(?![A-Za-z0-9_+#-]|(?:\\.[A-Za-z0-9]))';

  // Extra guard for 'Go' so English phrases like "Go to", "Go ahead" do not falsely match
  if (alias === 'Go') {
    rightBoundary =
      '(?![A-Za-z0-9_+#-]|(?:\\.[A-Za-z0-9])|\\s+(?:to|through|on|ahead|beyond|above|into|back|live)\\b)';
  }

  // Extra guard for 'R' so 'R&D' does not falsely match
  if (alias === 'R') {
    rightBoundary = '(?![A-Za-z0-9_+#&.-])';
  }

  // Extra guard for 'Express' in prose like "Express interest"
  if (alias === 'Express') {
    rightBoundary = '(?![A-Za-z0-9_+#-]|\\s+(?:interest|desire|concern|yourself|thoughts|opinions)\\b)';
  }

  // Extra guard for 'Spark' in prose like "Spark creativity"
  if (alias === 'Spark') {
    rightBoundary = '(?![A-Za-z0-9_+#-]|\\s+(?:interest|creativity|innovation|curiosity)\\b)';
  }

  const flags = caseSensitive ? 'g' : 'gi';
  return new RegExp(`${leftBoundary}${escaped}${rightBoundary}`, flags);
}

/**
 * Compile matchers sorted from longest alias to shortest to avoid partial shadowing.
 */
function compileMatchers(dictionary = DEFAULT_SKILL_DICTIONARY) {
  const matchers = [];

  for (const entry of dictionary) {
    const allAliases = [
      ...(entry.aliases || []).map((a) => ({ alias: a, caseSensitive: false })),
      ...(entry.caseSensitiveAliases || []).map((a) => ({ alias: a, caseSensitive: true })),
    ];

    for (const { alias, caseSensitive } of allAliases) {
      if (!alias) continue;
      matchers.push({
        canonical: entry.name,
        category: entry.category,
        alias,
        caseSensitive,
        regex: buildAliasRegex(alias, caseSensitive),
        length: alias.length,
      });
    }
  }

  // Longest aliases first
  matchers.sort((a, b) => b.length - a.length);
  return matchers;
}

const DEFAULT_MATCHERS = compileMatchers(DEFAULT_SKILL_DICTIONARY);

/**
 * Scan a single piece of text and return canonical skill matches with hit counts.
 *
 * @param {string} text
 * @param {Array} dictionary
 * @returns {Map<string, { name: string, category: string, count: number, matchedAliases: Set<string> }>}
 */
function scanTextForSkills(text, dictionary = DEFAULT_SKILL_DICTIONARY) {
  const results = new Map();
  if (typeof text !== 'string' || !text.trim()) {
    return results;
  }

  const normalizedText = normalizeTextKeepLines(text);
  const matchers =
    dictionary === DEFAULT_SKILL_DICTIONARY
      ? DEFAULT_MATCHERS
      : compileMatchers(dictionary);

  for (const matcher of matchers) {
    matcher.regex.lastIndex = 0;
    const matches = normalizedText.match(matcher.regex);
    if (matches && matches.length > 0) {
      const key = matcher.canonical.toLowerCase();
      if (!results.has(key)) {
        results.set(key, {
          name: matcher.canonical,
          category: matcher.category,
          count: 0,
          matchedAliases: new Set(),
        });
      }
      const record = results.get(key);
      record.count += matches.length;
      for (const m of matches) {
        record.matchedAliases.add(m);
      }
    }
  }

  // Compound shorthand expansions (e.g. DSA -> Data Structures, Algorithms)
  for (const [shorthand, targets] of Object.entries(COMPOUND_SKILL_EXPANSIONS)) {
    const regex = buildAliasRegex(shorthand, false);
    const matches = normalizedText.match(regex);
    if (matches && matches.length > 0) {
      for (const targetCanonical of targets) {
        const { canonical, category } = normalizeSkill(targetCanonical);
        const key = canonical.toLowerCase();
        if (!results.has(key)) {
          results.set(key, {
            name: canonical,
            category,
            count: 0,
            matchedAliases: new Set(),
          });
        }
        const record = results.get(key);
        record.count += matches.length;
        record.matchedAliases.add(matches[0]);
      }
    }
  }

  return results;
}

/**
 * Extract normalized, deduplicated skills from resume text.
 *
 * @param {string} resumeText
 * @param {Array} dictionary
 * @returns {Array<{ name: string, category: string, count: number, matchedAliases: string[] }>}
 */
export function extractResumeSkills(resumeText, dictionary = DEFAULT_SKILL_DICTIONARY) {
  const scanned = scanTextForSkills(resumeText, dictionary);
  return Array.from(scanned.values()).map((item) => ({
    name: item.name,
    category: item.category,
    count: item.count,
    matchedAliases: Array.from(item.matchedAliases),
  }));
}

/**
 * Detect explicit importance signal in a line or text snippet.
 *
 * @param {string} line
 * @returns {'mandatory'|'preferred'|'optional'|null}
 */
function detectLineImportance(line) {
  if (!line) return null;
  if (OPTIONAL_PATTERNS.some((p) => p.test(line))) return 'optional';
  if (PREFERRED_PATTERNS.some((p) => p.test(line))) return 'preferred';
  if (MANDATORY_PATTERNS.some((p) => p.test(line))) return 'mandatory';
  return null;
}

/**
 * Parse a comma/semicolon/newline separated list of explicit skills entered by the user.
 * Supports both known dictionary skills and custom user-entered skills.
 *
 * @param {string} rawList
 * @returns {Array<{ name: string, category: string }>}
 */
export function parseExplicitSkillList(rawList) {
  if (typeof rawList !== 'string' || !rawList.trim()) return [];

  const parts = rawList
    .split(/[,;\n|]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const seen = new Set();
  const skills = [];

  for (const part of parts) {
    // Also extract known skills inside a phrase like "React and TypeScript"
    const extracted = extractResumeSkills(part);
    if (extracted.length > 0 && part.length > 28) {
      for (const ext of extracted) {
        const key = ext.name.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          skills.push({ name: ext.name, category: ext.category });
        }
      }
      continue;
    }

    // Handle slash-separated pairs like "HTML/CSS" except preserved ones like "CI/CD" or "UI/UX"
    const { canonical, category, isKnown } = normalizeSkill(part);
    if (isKnown) {
      const key = canonical.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        skills.push({ name: canonical, category });
      }
    } else if (part.includes('/') && !/^(ci\/cd|ui\/ux|ux\/ui|tcp\/ip|pl\/sql|oauth\s*\/\s*jwt)$/i.test(part)) {
      const subParts = part.split('/').map((p) => p.trim()).filter(Boolean);
      for (const sub of subParts) {
        const subNorm = normalizeSkill(sub);
        const key = subNorm.canonical.toLowerCase();
        if (subNorm.canonical && !seen.has(key)) {
          seen.add(key);
          skills.push({ name: subNorm.canonical, category: subNorm.category });
        }
      }
    } else {
      const key = canonical.toLowerCase();
      if (canonical && !seen.has(key)) {
        seen.add(key);
        skills.push({ name: canonical, category });
      }
    }
  }

  return skills;
}

/**
 * Extract and classify skills from job description inputs:
 * - jobDescription: freeform JD text
 * - requiredSkillsText: optional explicit required skills input
 * - preferredSkillsText: optional explicit preferred skills input
 *
 * Uses section headers, line-level context keywords, and frequency (without letting
 * repetition alone override explicit classification).
 *
 * @param {{
 *   jobDescription?: string,
 *   requiredSkillsText?: string,
 *   preferredSkillsText?: string
 * }} inputs
 * @returns {Array<{
 *   name: string,
 *   category: string,
 *   importance: 'mandatory'|'preferred'|'optional',
 *   weight: number,
 *   frequency: number,
 *   contextReason: string
 * }>}
 */
export function extractJobSkills({
  jobDescription = '',
  requiredSkillsText = '',
  preferredSkillsText = '',
} = {}) {
  const skillMap = new Map();

  // Track line-by-line context in the job description
  const normalizedLines = normalizeTextKeepLines(jobDescription)
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  let activeSectionImportance = null;
  let hasAnyExplicitCues = false;

  for (let lineIdx = 0; lineIdx < normalizedLines.length; lineIdx++) {
    const line = normalizedLines[lineIdx];

    // Check if this line is a section header
    const cleanHeader = line.replace(/[:\-–—]+$/, '').trim();
    const matchedHeader = SECTION_HEADER_PATTERNS.find((h) => h.regex.test(cleanHeader));
    if (matchedHeader) {
      activeSectionImportance = matchedHeader.importance;
      hasAnyExplicitCues = true;
      continue;
    }

    // Also detect inline section switches like "Preferred Skills: Docker, AWS"
    const inlineCue = detectLineImportance(line);
    if (inlineCue) {
      hasAnyExplicitCues = true;
    }

    const effectiveCue = inlineCue || activeSectionImportance;
    const lineSkills = scanTextForSkills(line);

    for (const [key, item] of lineSkills.entries()) {
      if (!skillMap.has(key)) {
        skillMap.set(key, {
          name: item.name,
          category: item.category,
          frequency: 0,
          mandatoryHits: 0,
          preferredHits: 0,
          optionalHits: 0,
          firstAppearanceIndex: lineIdx,
          explicitSource: null,
        });
      }

      const record = skillMap.get(key);
      record.frequency += item.count;

      if (effectiveCue === 'mandatory') record.mandatoryHits += 1;
      else if (effectiveCue === 'preferred') record.preferredHits += 1;
      else if (effectiveCue === 'optional') record.optionalHits += 1;
    }
  }

  // Merge explicit Required Skills field (always overrides to mandatory)
  for (const req of parseExplicitSkillList(requiredSkillsText)) {
    const key = req.name.toLowerCase();
    if (!skillMap.has(key)) {
      skillMap.set(key, {
        name: req.name,
        category: req.category,
        frequency: 1,
        mandatoryHits: 1,
        preferredHits: 0,
        optionalHits: 0,
        firstAppearanceIndex: -1,
        explicitSource: 'required_field',
      });
    } else {
      const record = skillMap.get(key);
      record.explicitSource = 'required_field';
      record.mandatoryHits += 1;
    }
  }

  // Merge explicit Preferred Skills field (sets preferred unless already marked mandatory in required field)
  for (const pref of parseExplicitSkillList(preferredSkillsText)) {
    const key = pref.name.toLowerCase();
    if (!skillMap.has(key)) {
      skillMap.set(key, {
        name: pref.name,
        category: pref.category,
        frequency: 1,
        mandatoryHits: 0,
        preferredHits: 1,
        optionalHits: 0,
        firstAppearanceIndex: -1,
        explicitSource: 'preferred_field',
      });
    } else {
      const record = skillMap.get(key);
      if (record.explicitSource !== 'required_field') {
        record.explicitSource = 'preferred_field';
        record.preferredHits += 1;
      }
    }
  }

  // Resolve final importance & weight
  const results = [];
  for (const record of skillMap.values()) {
    let importance = 'mandatory';
    let contextReason = 'Default requirement from job description';

    if (record.explicitSource === 'required_field') {
      importance = 'mandatory';
      contextReason = 'Explicitly listed under Required Skills';
    } else if (record.explicitSource === 'preferred_field') {
      importance = 'preferred';
      contextReason = 'Explicitly listed under Preferred Skills';
    } else if (record.mandatoryHits > 0) {
      importance = 'mandatory';
      contextReason = 'Mentioned in a required/mandatory context';
    } else if (record.preferredHits > 0) {
      importance = 'preferred';
      contextReason = 'Mentioned in a preferred/nice-to-have context';
    } else if (record.optionalHits > 0) {
      importance = 'optional';
      contextReason = 'Mentioned as optional or familiarity';
    } else if (!hasAnyExplicitCues) {
      // No explicit cues anywhere in JD -> reasonable default:
      // Core skills appearing in the first 70% or repeated >=2 times default to mandatory;
      // trailing single-mention skills can still be mandatory or preferred, keep default clear and editable.
      importance = 'mandatory';
      contextReason = 'Core skill extracted from job description (editable)';
    } else {
      // JD has explicit cues elsewhere, so uncategorized skills default to preferred
      importance = 'preferred';
      contextReason = 'General skill mentioned outside required section';
    }

    results.push({
      name: record.name,
      category: record.category,
      importance,
      weight: IMPORTANCE_WEIGHTS[importance] || IMPORTANCE_WEIGHTS.mandatory,
      frequency: record.frequency,
      contextReason,
    });
  }

  // Sort deterministic order: mandatory -> preferred -> optional, then frequency desc
  const rankOrder = { mandatory: 0, preferred: 1, optional: 2 };
  results.sort((a, b) => {
    const diff = rankOrder[a.importance] - rankOrder[b.importance];
    if (diff !== 0) return diff;
    return b.frequency - a.frequency;
  });

  return results;
}
