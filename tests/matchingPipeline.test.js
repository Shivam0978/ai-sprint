import test from 'node:test';
import assert from 'node:assert/strict';

import { preprocessText } from '../src/utils/textPreprocessor.js';
import { normalizeSkill, deduplicateNormalizedSkills } from '../src/utils/skillNormalizer.js';
import { extractResumeSkills, extractJobSkills } from '../src/utils/skillExtractor.js';
import { matchSkills } from '../src/utils/matchingEngine.js';
import { calculateMatchScore } from '../src/utils/scoreCalculator.js';
import { rankMissingSkills } from '../src/utils/priorityCalculator.js';
import { generateRecommendations } from '../src/utils/recommendationEngine.js';
import { detectFileKind, formatFileSize, extractResumeFromFile } from '../src/utils/textExtractor.js';
import { sanitizeHistoryRecord } from '../src/hooks/useLocalStorage.js';
import { SAMPLE_DATA } from '../src/utils/sampleData.js';

test('Prompt scenario: JS/ReactJS/NodeJS/Mongo DB/Git vs JS/React/Node.js/MongoDB/Docker/AWS', () => {
  const resume = 'Experienced in JavaScript, ReactJS, NodeJS, Mongo DB and Git.';
  const jd = 'Looking for a developer skilled in JS, React, Node.js, MongoDB, Docker and AWS.';

  const resumeSkills = extractResumeSkills(resume);
  const jobSkills = extractJobSkills({ jobDescription: jd });
  const result = matchSkills(resumeSkills, jobSkills);

  const matchedNames = result.matchedSkills.map((s) => s.name).sort();
  const missingNames = result.missingSkills.map((s) => s.name).sort();
  const additionalNames = result.additionalSkills.map((s) => s.name).sort();

  assert.deepEqual(matchedNames, ['JavaScript', 'MongoDB', 'Node.js', 'React']);
  assert.deepEqual(missingNames, ['AWS', 'Docker']);
  assert.deepEqual(additionalNames, ['Git']);
});

test('Java must not match JavaScript and JS must match JavaScript', () => {
  const resumeSkills = extractResumeSkills('Proficient in JS and TypeScript.');
  const names = resumeSkills.map((s) => s.name);

  assert.ok(names.includes('JavaScript'));
  assert.ok(!names.includes('Java'));

  const javaOnly = extractResumeSkills('Strong Java and Spring Boot engineer.');
  assert.ok(javaOnly.some((s) => s.name === 'Java'));
  assert.ok(!javaOnly.some((s) => s.name === 'JavaScript'));
});

test('Technical symbols C++, C#, .NET, Node.js, CI/CD are preserved and matched accurately', () => {
  const raw = 'Built services using C++, C#, .NET, Node.js, and CI/CD pipelines.';
  const prep = preprocessText(raw);

  assert.ok(prep.preservedExpressions.includes('c++'));
  assert.ok(prep.preservedExpressions.includes('c#'));
  assert.ok(prep.preservedExpressions.includes('.net'));
  assert.ok(prep.preservedExpressions.includes('node.js'));
  assert.ok(prep.preservedExpressions.includes('ci/cd'));

  const extracted = extractResumeSkills(raw).map((s) => s.name);
  assert.ok(extracted.includes('C++'));
  assert.ok(extracted.includes('C#'));
  assert.ok(extracted.includes('.NET'));
  assert.ok(extracted.includes('Node.js'));
  assert.ok(extracted.includes('CI/CD'));
  // C must NOT falsely trigger from C++ or C# or CI/CD
  assert.ok(!extracted.includes('C'));

  // C/C++ should extract both C and C++
  const slashExtracted = extractResumeSkills('Proficient in C/C++ and HTML/CSS.').map((s) => s.name);
  assert.ok(slashExtracted.includes('C'));
  assert.ok(slashExtracted.includes('C++'));
  assert.ok(slashExtracted.includes('HTML'));
  assert.ok(slashExtracted.includes('CSS'));
});

test('Duplicate skill aliases and case variations collapse to a single canonical skill', () => {
  const resumeSkills = extractResumeSkills('Skilled in js, JS, JavaScript, ES6, reactjs, React.js, REACT, html5, HTML, css3');
  const names = resumeSkills.map((s) => s.name);

  assert.equal(names.filter((n) => n === 'JavaScript').length, 1);
  assert.equal(names.filter((n) => n === 'React').length, 1);
  assert.equal(names.filter((n) => n === 'HTML').length, 1);
  assert.equal(names.filter((n) => n === 'CSS').length, 1);

  const deduped = deduplicateNormalizedSkills(['JS', 'javascript', 'NodeJS', 'Node JS', 'node.js']);
  assert.deepEqual(deduped, ['JavaScript', 'Node.js']);

  assert.equal(normalizeSkill('Mongo DB').canonical, 'MongoDB');
  assert.equal(normalizeSkill('postgresql').canonical, 'PostgreSQL');
});

test('False positive prose words do not falsely extract unrelated tech skills', () => {
  const prose =
    'We express interest in candidates who Go to great lengths with the rest of the team on iOS devices and R&D initiatives.';
  const extracted = extractResumeSkills(prose).map((s) => s.name);

  assert.ok(!extracted.includes('Express.js'));
  assert.ok(!extracted.includes('REST API'));
  assert.ok(!extracted.includes('Go'));
  assert.ok(!extracted.includes('R'));
  assert.ok(!extracted.includes('Operating Systems'));
});

test('Weighted score calculation matches exact formula and avoids division by zero', () => {
  const jobSkills = [
    { name: 'JavaScript', category: 'Programming Languages', importance: 'mandatory', weight: 5 },
    { name: 'React', category: 'Frontend', importance: 'mandatory', weight: 5 },
    { name: 'Node.js', category: 'Backend', importance: 'mandatory', weight: 5 },
    { name: 'MongoDB', category: 'Databases', importance: 'preferred', weight: 3 },
    { name: 'Docker', category: 'Tools & Platforms', importance: 'optional', weight: 2 },
  ];
  const resumeSkills = [{ name: 'JavaScript' }, { name: 'React' }, { name: 'MongoDB' }];

  const matchResult = matchSkills(resumeSkills, jobSkills);
  const score = calculateMatchScore(matchResult);

  assert.equal(score.matchedWeight, 13);
  assert.equal(score.totalWeight, 20);
  assert.equal(score.matchPercentage, 65);
  assert.equal(score.categoryLabel, 'Good Match');

  // Division by zero guard
  const emptyMatch = matchSkills([{ name: 'React' }], []);
  const emptyScore = calculateMatchScore(emptyMatch);
  assert.equal(emptyScore.matchPercentage, 0);
  assert.equal(emptyScore.totalWeight, 0);
  assert.ok(!Number.isNaN(emptyScore.matchPercentage));
});

test('Job skill categorization and missing skills priority ranking', () => {
  const jd = `
    Required Skills:
    - Python and SQL
    Preferred Qualifications:
    - Docker and Kubernetes
    Optional:
    - GraphQL familiarity
  `;
  const jobSkills = extractJobSkills({ jobDescription: jd });
  const byName = new Map(jobSkills.map((s) => [s.name, s]));

  assert.equal(byName.get('Python').importance, 'mandatory');
  assert.equal(byName.get('SQL').importance, 'mandatory');
  assert.equal(byName.get('Docker').importance, 'preferred');
  assert.equal(byName.get('Kubernetes').importance, 'preferred');
  assert.equal(byName.get('GraphQL').importance, 'optional');

  const matchResult = matchSkills([], jobSkills);
  const ranked = rankMissingSkills(matchResult.missingSkills);

  assert.equal(ranked[0].priorityLevel, 'High Priority');
  assert.equal(ranked[2].priorityLevel, 'Medium Priority');
  assert.equal(ranked[4].priorityLevel, 'Low Priority');
});

test('Recommendations are grounded and handle edge cases (empty/no matches/perfect match)', () => {
  const emptyRecs = generateRecommendations({
    matchedSkills: [],
    rankedMissingSkills: [],
    additionalSkills: [],
    scoreSummary: { matchPercentage: 0 },
    normalizedResumeSkills: [],
    normalizedJobSkills: [],
  });
  assert.ok(emptyRecs.length > 0);

  const resumeSkills = extractResumeSkills('Experienced in React');
  const jobSkills = extractJobSkills({
    requiredSkillsText: 'React, Node.js',
    preferredSkillsText: 'Docker',
  });
  const matchResult = matchSkills(resumeSkills, jobSkills);
  const score = calculateMatchScore(matchResult);
  const ranked = rankMissingSkills(matchResult.missingSkills);
  const recs = generateRecommendations({
    matchedSkills: matchResult.matchedSkills,
    rankedMissingSkills: ranked,
    additionalSkills: matchResult.additionalSkills,
    scoreSummary: score,
    normalizedResumeSkills: matchResult.normalizedResumeSkills,
    normalizedJobSkills: matchResult.normalizedJobSkills,
  });

  assert.ok(recs.some((r) => r.type === 'learn' && r.relatedSkills.includes('Node.js')));
  assert.ok(recs.some((r) => r.type === 'highlight' && r.relatedSkills.includes('React')));
});

test('Very long resume & JD texts process cleanly without errors', () => {
  const longBlock = 'JavaScript React Node.js MongoDB Docker AWS Python '.repeat(600);
  const rSkills = extractResumeSkills(longBlock);
  const jSkills = extractJobSkills({ jobDescription: longBlock });
  const match = matchSkills(rSkills, jSkills);
  const score = calculateMatchScore(match);

  assert.equal(score.matchPercentage, 100);
  assert.equal(match.matchedSkills.length, 7);
});

test('File detection, size formatting, empty/unsupported file errors, and history sanitization', async () => {
  assert.equal(detectFileKind({ name: 'resume.PDF', type: 'application/pdf' }), 'pdf');
  assert.equal(detectFileKind({ name: 'scan.webp', type: 'image/webp' }), 'image');
  assert.equal(detectFileKind({ name: 'cv.txt', type: 'text/plain' }), 'txt');
  assert.equal(detectFileKind({ name: 'malware.exe', type: '' }), 'unsupported');
  assert.equal(formatFileSize(1024), '1.0 KB');

  await assert.rejects(
    () => extractResumeFromFile({ name: 'bad.docx', type: '', size: 100 }),
    /Unsupported file format/
  );
  await assert.rejects(
    () => extractResumeFromFile({ name: 'empty.txt', type: 'text/plain', size: 0 }),
    /is empty/
  );

  // Malformed history records safely rejected or sanitized
  assert.equal(sanitizeHistoryRecord(null), null);
  assert.equal(sanitizeHistoryRecord({ foo: 'bar' }), null);
  const valid = sanitizeHistoryRecord({
    id: 'test-1',
    scoreSummary: { matchPercentage: 140, matchedCount: 2 },
  });
  assert.equal(valid.scoreSummary.matchPercentage, 100);
  assert.equal(valid.jobTitle, 'Untitled Role');
});

test('TXT File extraction, corrupted PDF graceful rejection, and end-to-end sample pipeline', async () => {
  const txtFile = new File(
    ['Experienced in Python, FastAPI, PostgreSQL, and Docker.'],
    'sample-resume.txt',
    { type: 'text/plain' }
  );
  const extractedTxt = await extractResumeFromFile(txtFile);
  assert.equal(extractedTxt.kind, 'txt');
  assert.ok(extractedTxt.text.includes('FastAPI'));

  const corruptedPdf = new File(['not a real pdf binary'], 'broken.pdf', {
    type: 'application/pdf',
  });
  await assert.rejects(
    () => extractResumeFromFile(corruptedPdf),
    /Could not parse this PDF file/
  );

  // Full end-to-end pipeline on SAMPLE_DATA
  const rSkills = extractResumeSkills(SAMPLE_DATA.resumeText);
  const jSkills = extractJobSkills({ jobDescription: SAMPLE_DATA.jobDescription });
  const match = matchSkills(rSkills, jSkills);
  const score = calculateMatchScore(match);
  const ranked = rankMissingSkills(match.missingSkills);
  const recs = generateRecommendations({
    matchedSkills: match.matchedSkills,
    rankedMissingSkills: ranked,
    additionalSkills: match.additionalSkills,
    scoreSummary: score,
    normalizedResumeSkills: match.normalizedResumeSkills,
    normalizedJobSkills: match.normalizedJobSkills,
  });

  assert.ok(score.matchPercentage > 0 && score.matchPercentage < 100);
  assert.ok(match.matchedSkills.some((s) => s.name === 'JavaScript'));
  assert.ok(match.matchedSkills.some((s) => s.name === 'MongoDB'));
  assert.ok(match.missingSkills.some((s) => s.name === 'Docker'));
  assert.equal(ranked[0].priorityLevel, 'High Priority');
  assert.ok(recs.length >= 3);
});
