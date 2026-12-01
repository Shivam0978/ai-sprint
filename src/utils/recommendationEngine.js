/**
 * Actionable Recommendation Engine for CareerMatch.
 * Generates grounded, non-fabricated recommendations categorized into:
 * - "Skills to Learn" (missing mandatory/preferred/optional skills)
 * - "Existing Skills to Highlight" (matched skills to surface more clearly)
 * - "Relevant Projects or Experience" (framing real candidate skills effectively)
 *
 * Strict rule: Never fabricate qualifications or advise claiming unpossessed skills.
 */

/**
 * Generate structured recommendations from analysis results.
 *
 * @param {{
 *   matchedSkills: Array,
 *   rankedMissingSkills: Array,
 *   additionalSkills: Array,
 *   scoreSummary: object,
 *   normalizedResumeSkills: Array,
 *   normalizedJobSkills: Array
 * }} params
 * @returns {Array<{
 *   id: string,
 *   type: 'learn'|'highlight'|'experience',
 *   typeLabel: string,
 *   priority: 'high'|'medium'|'low',
 *   title: string,
 *   description: string,
 *   relatedSkills: string[]
 * }>}
 */
export function generateRecommendations({
  matchedSkills = [],
  rankedMissingSkills = [],
  additionalSkills = [],
  scoreSummary = {},
  normalizedResumeSkills = [],
  normalizedJobSkills = [],
} = {}) {
  const recommendations = [];

  // Edge case: No recognized job skills
  if (normalizedJobSkills.length === 0) {
    recommendations.push({
      id: 'rec-no-job-skills',
      type: 'experience',
      typeLabel: 'Input Guidance',
      priority: 'high',
      title: 'Add or verify job requirements',
      description:
        'No predefined skills were detected in the job description. Paste the full technical requirements section or add skills manually in the Required/Preferred fields.',
      relatedSkills: [],
    });
    return recommendations;
  }

  // Edge case: No recognized resume skills
  if (normalizedResumeSkills.length === 0) {
    recommendations.push({
      id: 'rec-no-resume-skills',
      type: 'highlight',
      typeLabel: 'Existing Skills to Highlight',
      priority: 'high',
      title: 'Include a clear technical skills section',
      description:
        'No recognized skills were detected in your resume text. Ensure your genuine technical tools, languages, and frameworks are clearly listed as plain text rather than inside graphics or icons.',
      relatedSkills: [],
    });
  }

  // 1. Skills to Learn: Mandatory missing skills (top items)
  const missingMandatory = rankedMissingSkills.filter((s) => s.importance === 'mandatory');
  const missingPreferred = rankedMissingSkills.filter((s) => s.importance === 'preferred');
  const missingOptional = rankedMissingSkills.filter((s) => s.importance === 'optional');

  for (const skill of missingMandatory.slice(0, 4)) {
    recommendations.push({
      id: `rec-learn-mandatory-${skill.name.toLowerCase()}`,
      type: 'learn',
      typeLabel: 'Skills to Learn',
      priority: 'high',
      title: `Build proficiency in ${skill.name}`,
      description: `Your resume is missing ${skill.name}, which is marked as mandatory in this job description. If you already have genuine experience with ${skill.name}, make sure it is explicitly named; otherwise, prioritize learning it or building a hands-on project with it.`,
      relatedSkills: [skill.name],
    });
  }

  if (missingMandatory.length > 4) {
    const remainingNames = missingMandatory.slice(4).map((s) => s.name);
    recommendations.push({
      id: 'rec-learn-mandatory-more',
      type: 'learn',
      typeLabel: 'Skills to Learn',
      priority: 'high',
      title: `Address ${remainingNames.length} additional mandatory skill gap${remainingNames.length > 1 ? 's' : ''}`,
      description: `Other mandatory requirements not found in your resume include ${remainingNames.join(', ')}. Review whether you have relevant coursework or project exposure to any of these, or plan targeted upskilling.`,
      relatedSkills: remainingNames,
    });
  }

  for (const skill of missingPreferred.slice(0, 3)) {
    recommendations.push({
      id: `rec-learn-preferred-${skill.name.toLowerCase()}`,
      type: 'learn',
      typeLabel: 'Skills to Learn',
      priority: 'medium',
      title: `Consider learning ${skill.name}`,
      description: `${skill.name} is listed as a preferred skill (${skill.category}). Gaining practical familiarity with ${skill.name} can differentiate your application if you already cover the core requirements.`,
      relatedSkills: [skill.name],
    });
  }

  if (missingOptional.length > 0 && missingMandatory.length === 0 && missingPreferred.length === 0) {
    const optNames = missingOptional.slice(0, 3).map((s) => s.name);
    recommendations.push({
      id: 'rec-learn-optional',
      type: 'learn',
      typeLabel: 'Skills to Learn',
      priority: 'low',
      title: `Optional bonus skills: ${optNames.join(', ')}`,
      description: `You cover all mandatory and preferred skills. Exploring ${optNames.join(', ')} can provide extra breadth if time permits.`,
      relatedSkills: optNames,
    });
  }

  // 2. Existing Skills to Highlight: Matched skills with single mention or high job weight
  const highImpactMatched = matchedSkills.filter(
    (s) => s.importance === 'mandatory' || (s.resumeFrequency || 1) === 1
  );

  if (highImpactMatched.length > 0) {
    const highlightTargets = highImpactMatched.slice(0, 4).map((s) => s.name);
    const firstSkill = highImpactMatched[0].name;
    recommendations.push({
      id: 'rec-highlight-matched',
      type: 'highlight',
      typeLabel: 'Existing Skills to Highlight',
      priority: 'medium',
      title: `Highlight your ${firstSkill} and core matched experience`,
      description: `Your resume already includes ${highlightTargets.join(', ')}. Highlight your ${firstSkill} experience more clearly near the top of your resume and connect each matched skill to concrete deliverables.`,
      relatedSkills: highlightTargets,
    });
  }

  // 3. Relevant Projects or Experience to Mention (only grounded in existing matched/additional skills)
  if (matchedSkills.length > 0) {
    const topMatched = matchedSkills.slice(0, 3).map((s) => s.name);
    recommendations.push({
      id: 'rec-experience-projects',
      type: 'experience',
      typeLabel: 'Projects & Experience',
      priority: 'medium',
      title: `Showcase projects demonstrating ${topMatched.join(', ')}`,
      description: `Add or expand bullet points on relevant projects demonstrating ${topMatched[0]}${topMatched.length > 1 ? ` and ${topMatched.slice(1).join(', ')}` : ''} if you have practical experience, emphasizing scale, architecture, or measurable outcomes.`,
      relatedSkills: topMatched,
    });
  }

  // Note transferable additional skills if present
  if (additionalSkills.length > 0 && rankedMissingSkills.length > 0) {
    const extraSample = additionalSkills.slice(0, 4).map((s) => s.name);
    recommendations.push({
      id: 'rec-experience-transferable',
      type: 'experience',
      typeLabel: 'Projects & Experience',
      priority: 'low',
      title: 'Position transferable technical strengths',
      description: `Your resume demonstrates additional skills (${extraSample.join(', ')}) not explicitly listed in the job post. Keep concise examples where those tools demonstrate fast learning or adjacent architectural capability.`,
      relatedSkills: extraSample,
    });
  }

  // Perfect match celebration
  if (rankedMissingSkills.length === 0 && matchedSkills.length > 0 && scoreSummary.matchPercentage === 100) {
    recommendations.unshift({
      id: 'rec-strong-alignment',
      type: 'highlight',
      typeLabel: 'Existing Skills to Highlight',
      priority: 'high',
      title: 'All extracted job requirements are covered',
      description:
        'Every skill identified in this job description appears in your resume. Tailor your summary and project bullets to mirror the role’s top priorities using your genuine experience.',
      relatedSkills: matchedSkills.slice(0, 5).map((s) => s.name),
    });
  }

  return recommendations;
}
