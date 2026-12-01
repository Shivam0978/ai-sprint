/**
 * Weighted Score Calculator for CareerMatch.
 * Computes: (Sum of weights of matched job skills / Sum of weights of all job skills) * 100
 * Guards safely against zero required skills / division by zero.
 */

export const COMPATIBILITY_DISCLAIMER =
  'This is a skill-based compatibility score computed from normalized skill overlap and requirement weights, not an official ATS score or probability of selection.';

/**
 * Determine compatibility tier & explanation from percentage score.
 *
 * @param {number} score
 * @param {number} totalJobSkills
 * @returns {{ label: string, tier: 'strong'|'good'|'partial'|'low'|'none', summary: string }}
 */
export function getCompatibilityCategory(score, totalJobSkills) {
  if (totalJobSkills === 0) {
    return {
      label: 'No Job Skills Detected',
      tier: 'none',
      summary:
        'No recognized technical or domain skills were found in the job description. Add required or preferred skills manually to calculate a weighted compatibility score.',
    };
  }

  if (score >= 80) {
    return {
      label: 'Strong Match',
      tier: 'strong',
      summary:
        'Your resume covers most of the weighted job requirements. Focus on emphasizing measurable outcomes for your matched core skills.',
    };
  }
  if (score >= 60) {
    return {
      label: 'Good Match',
      tier: 'good',
      summary:
        'Your profile aligns well with many key requirements. Addressing a few prioritized missing skills can make your application much stronger.',
    };
  }
  if (score >= 40) {
    return {
      label: 'Partial Match',
      tier: 'partial',
      summary:
        'You share foundational skills with the role, but several weighted requirements are missing from your resume.',
    };
  }
  return {
    label: 'Low Match',
    tier: 'low',
    summary:
      'There is a noticeable gap between your current resume skills and the job requirements. Review the high-priority missing skills below.',
  };
}

/**
 * Calculate weighted compatibility metrics from matching results.
 *
 * @param {{
 *   matchedSkills: Array,
 *   missingSkills: Array,
 *   additionalSkills: Array,
 *   normalizedJobSkills: Array
 * }} matchResult
 * @returns {object}
 */
export function calculateMatchScore(matchResult) {
  const matchedSkills = matchResult?.matchedSkills || [];
  const missingSkills = matchResult?.missingSkills || [];
  const additionalSkills = matchResult?.additionalSkills || [];
  const normalizedJobSkills = matchResult?.normalizedJobSkills || [];

  const matchedWeight = matchedSkills.reduce((sum, s) => sum + (Number(s.weight) || 0), 0);
  const totalWeight = normalizedJobSkills.reduce((sum, s) => sum + (Number(s.weight) || 0), 0);

  // Guard against division by zero
  const rawPercentage = totalWeight > 0 ? (matchedWeight / totalWeight) * 100 : 0;
  const matchPercentage = Math.round(rawPercentage);

  const categoryInfo = getCompatibilityCategory(matchPercentage, normalizedJobSkills.length);

  // Build category-level comparison breakdown
  const categoryStatsMap = new Map();
  for (const skill of normalizedJobSkills) {
    const cat = skill.category || 'Other';
    if (!categoryStatsMap.has(cat)) {
      categoryStatsMap.set(cat, { category: cat, required: 0, matched: 0, missing: 0 });
    }
    const entry = categoryStatsMap.get(cat);
    entry.required += 1;
    if (matchedSkills.some((m) => m.name.toLowerCase() === skill.name.toLowerCase())) {
      entry.matched += 1;
    } else {
      entry.missing += 1;
    }
  }

  return {
    matchPercentage,
    rawPercentage: Number(rawPercentage.toFixed(1)),
    matchedWeight,
    totalWeight,
    matchedCount: matchedSkills.length,
    missingCount: missingSkills.length,
    totalRequiredCount: normalizedJobSkills.length,
    additionalCount: additionalSkills.length,
    categoryLabel: categoryInfo.label,
    categoryTier: categoryInfo.tier,
    explanation: categoryInfo.summary,
    disclaimer: COMPATIBILITY_DISCLAIMER,
    categoryBreakdown: Array.from(categoryStatsMap.values()),
  };
}
