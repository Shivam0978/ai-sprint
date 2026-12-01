/**
 * Missing Skills Priority Ranking Engine for CareerMatch.
 * Ranks missing skills strictly by:
 * 1. Mandatory (High Priority)
 * 2. Preferred (Medium Priority)
 * 3. Optional (Low Priority)
 * Within the same tier, uses weight, JD frequency, and contextual cues as secondary factors.
 */

const IMPORTANCE_ORDER = {
  mandatory: 0,
  preferred: 1,
  optional: 2,
};

const PRIORITY_META = {
  mandatory: {
    label: 'High Priority',
    badgeTone: 'high',
  },
  preferred: {
    label: 'Medium Priority',
    badgeTone: 'medium',
  },
  optional: {
    label: 'Low Priority',
    badgeTone: 'low',
  },
};

function buildPriorityReason(skill) {
  const freqNote =
    skill.frequency > 1
      ? ` and is referenced ${skill.frequency} times in the job posting`
      : '';

  if (skill.importance === 'mandatory') {
    return `Marked as a mandatory requirement (weight ${skill.weight})${freqNote}.`;
  }
  if (skill.importance === 'preferred') {
    return `Listed as a preferred / nice-to-have skill (weight ${skill.weight})${freqNote}.`;
  }
  return `Listed as an optional or familiarity skill (weight ${skill.weight})${freqNote}.`;
}

/**
 * Rank missing skills by importance tier and contextual secondary factors.
 *
 * @param {Array} missingSkills
 * @returns {Array}
 */
export function rankMissingSkills(missingSkills = []) {
  const sorted = [...missingSkills].sort((a, b) => {
    const orderA = IMPORTANCE_ORDER[a.importance] ?? 2;
    const orderB = IMPORTANCE_ORDER[b.importance] ?? 2;
    if (orderA !== orderB) return orderA - orderB;

    // Secondary: weight descending
    const weightDiff = (b.weight || 0) - (a.weight || 0);
    if (weightDiff !== 0) return weightDiff;

    // Tertiary: JD frequency descending
    const freqDiff = (b.frequency || 0) - (a.frequency || 0);
    if (freqDiff !== 0) return freqDiff;

    return a.name.localeCompare(b.name);
  });

  return sorted.map((skill, index) => {
    const meta = PRIORITY_META[skill.importance] || PRIORITY_META.optional;
    return {
      ...skill,
      priorityRank: index + 1,
      priorityLevel: meta.label,
      priorityTone: meta.badgeTone,
      reason: buildPriorityReason(skill),
    };
  });
}
