/**
 * Matching Engine for CareerMatch.
 * Compares normalized resume skills against normalized job-description skills
 * using Set-based deduplication.
 */

import { normalizeSkill } from './skillNormalizer.js';
import { IMPORTANCE_WEIGHTS } from './skillExtractor.js';

/**
 * Normalize a list of skill objects or strings into a deduplicated Map keyed by lowercase canonical name.
 *
 * @param {Array} skills
 * @param {boolean} isJobList
 * @returns {Map<string, object>}
 */
function buildCanonicalSkillMap(skills = [], isJobList = false) {
  const map = new Map();

  for (const item of skills) {
    if (!item) continue;
    const rawName = typeof item === 'string' ? item : item.name;
    if (!rawName || !rawName.trim()) continue;

    const { canonical, category, isKnown } = normalizeSkill(rawName);
    const key = canonical.toLowerCase();

    if (map.has(key)) {
      const existing = map.get(key);
      existing.frequency = Math.max(existing.frequency, item.frequency || item.count || 1);
      if (isJobList && item.importance) {
        const newWeight = IMPORTANCE_WEIGHTS[item.importance] || item.weight || 3;
        if (newWeight > existing.weight) {
          existing.importance = item.importance;
          existing.weight = newWeight;
        }
      }
      continue;
    }

    const importance = isJobList
      ? item.importance || 'mandatory'
      : undefined;
    const weight = isJobList
      ? Number(item.weight) || IMPORTANCE_WEIGHTS[importance] || 5
      : undefined;

    map.set(key, {
      name: canonical,
      category: item.category && item.category !== 'Other' ? item.category : (isKnown ? category : (item.category || 'Other')),
      frequency: item.frequency || item.count || 1,
      matchedAliases: item.matchedAliases || [rawName],
      ...(isJobList
        ? {
            importance,
            weight,
            contextReason: item.contextReason || 'Extracted from job description',
          }
        : {}),
    });
  }

  return map;
}

/**
 * Compare normalized resume skills and normalized job skills.
 *
 * @param {Array} resumeSkills
 * @param {Array} jobSkills
 * @returns {{
 *   matchedSkills: Array,
 *   missingSkills: Array,
 *   additionalSkills: Array,
 *   normalizedResumeSkills: Array,
 *   normalizedJobSkills: Array
 * }}
 */
export function matchSkills(resumeSkills = [], jobSkills = []) {
  const resumeMap = buildCanonicalSkillMap(resumeSkills, false);
  const jobMap = buildCanonicalSkillMap(jobSkills, true);

  const resumeKeys = new Set(resumeMap.keys());
  const jobKeys = new Set(jobMap.keys());

  const matchedSkills = [];
  const missingSkills = [];
  const additionalSkills = [];

  for (const [key, jobSkill] of jobMap.entries()) {
    if (resumeKeys.has(key)) {
      const resumeSkill = resumeMap.get(key);
      matchedSkills.push({
        ...jobSkill,
        resumeFrequency: resumeSkill.frequency,
        matchedAliases: resumeSkill.matchedAliases,
        status: 'matched',
      });
    } else {
      missingSkills.push({
        ...jobSkill,
        resumeFrequency: 0,
        status: 'missing',
      });
    }
  }

  for (const [key, resumeSkill] of resumeMap.entries()) {
    if (!jobKeys.has(key)) {
      additionalSkills.push({
        ...resumeSkill,
        status: 'additional',
      });
    }
  }

  return {
    matchedSkills,
    missingSkills,
    additionalSkills,
    normalizedResumeSkills: Array.from(resumeMap.values()),
    normalizedJobSkills: Array.from(jobMap.values()),
  };
}
