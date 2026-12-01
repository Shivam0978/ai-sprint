/**
 * Centralized skill normalization and alias resolution engine.
 * Ensures case-insensitive canonicalization without conflating distinct technologies
 * (e.g., Java vs JavaScript, C vs C++ vs C#).
 */

import { DEFAULT_SKILL_DICTIONARY, buildSkillDictionary } from './skillDictionary.js';

const ALIAS_MAP = new Map();
const CANONICAL_META_MAP = new Map();

function indexDictionary(dictionary) {
  ALIAS_MAP.clear();
  CANONICAL_META_MAP.clear();

  for (const entry of dictionary) {
    const canonical = entry.name;
    CANONICAL_META_MAP.set(canonical.toLowerCase(), {
      name: canonical,
      category: entry.category || 'Other',
    });

    // Always index canonical name itself (lowercase)
    ALIAS_MAP.set(canonical.toLowerCase(), canonical);

    for (const alias of entry.aliases || []) {
      const normAlias = normalizeAliasKey(alias);
      if (normAlias && !ALIAS_MAP.has(normAlias)) {
        ALIAS_MAP.set(normAlias, canonical);
      }
    }

    for (const csAlias of entry.caseSensitiveAliases || []) {
      const normCs = normalizeAliasKey(csAlias);
      if (normCs && !ALIAS_MAP.has(normCs)) {
        ALIAS_MAP.set(normCs, canonical);
      }
    }
  }
}

/**
 * Normalize raw skill string into lookup key.
 * Collapses extra spaces, strips leading/trailing irrelevant punctuation.
 *
 * @param {string} rawSkill
 * @returns {string}
 */
export function normalizeAliasKey(rawSkill) {
  if (typeof rawSkill !== 'string') return '';
  return rawSkill
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/^[^\w.+/#-]+/, '')
    .replace(/[^\w+#]+$/, (match) => (match.startsWith('.') ? '' : ''));
}

// Initialize default lookup tables immediately
indexDictionary(DEFAULT_SKILL_DICTIONARY);

/**
 * Normalize a single skill name or alias to its canonical representation.
 * If the skill is recognized in the alias dictionary, returns the canonical skill name.
 * Otherwise, returns a cleanly formatted version of the custom skill name.
 *
 * @param {string} rawSkill
 * @param {Array} customDictionary
 * @returns {{ canonical: string, category: string, isKnown: boolean }}
 */
export function normalizeSkill(rawSkill, customDictionary = null) {
  if (typeof rawSkill !== 'string' || !rawSkill.trim()) {
    return { canonical: '', category: 'Other', isKnown: false };
  }

  if (customDictionary) {
    indexDictionary(customDictionary);
  }

  const trimmed = rawSkill.trim().replace(/\s+/g, ' ');
  const key = normalizeAliasKey(trimmed);

  // Direct alias lookup
  if (ALIAS_MAP.has(key)) {
    const canonical = ALIAS_MAP.get(key);
    const meta = CANONICAL_META_MAP.get(canonical.toLowerCase());
    return {
      canonical,
      category: meta ? meta.category : 'Other',
      isKnown: true,
    };
  }

  // Try compact form (remove spaces/hyphens/dots, e.g., "Node JS" -> "nodejs", "Mongo DB" -> "mongodb")
  const compactKey = key.replace(/[\s.-]+/g, '');
  if (ALIAS_MAP.has(compactKey)) {
    const canonical = ALIAS_MAP.get(compactKey);
    const meta = CANONICAL_META_MAP.get(canonical.toLowerCase());
    return {
      canonical,
      category: meta ? meta.category : 'Other',
      isKnown: true,
    };
  }

  // Fallback for user-added custom skills not in the dictionary
  return {
    canonical: trimmed,
    category: 'Other',
    isKnown: false,
  };
}

/**
 * Deduplicate and normalize an array of skill strings or skill objects.
 * Guarantees multiple aliases of the same skill (e.g., "JS" and "JavaScript") collapse to one entry.
 *
 * @param {Array<string|{name: string, [key: string]: any}>} skills
 * @returns {Array<string>}
 */
export function deduplicateNormalizedSkills(skills) {
  if (!Array.isArray(skills)) return [];
  const seen = new Set();
  const result = [];

  for (const item of skills) {
    const rawName = typeof item === 'string' ? item : item?.name;
    if (!rawName) continue;
    const { canonical } = normalizeSkill(rawName);
    if (!canonical) continue;
    const lowerKey = canonical.toLowerCase();
    if (!seen.has(lowerKey)) {
      seen.add(lowerKey);
      result.push(canonical);
    }
  }

  return result;
}

/**
 * Get the category of a canonical or aliased skill.
 *
 * @param {string} skillName
 * @returns {string}
 */
export function getSkillCategory(skillName) {
  const { category } = normalizeSkill(skillName);
  return category;
}

/**
 * Register additional custom skills into the active normalizer dictionary.
 *
 * @param {Array} customSkills
 */
export function registerCustomSkills(customSkills = []) {
  const merged = buildSkillDictionary(customSkills);
  indexDictionary(merged);
}
