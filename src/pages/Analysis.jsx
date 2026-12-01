import { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cpu,
  HardDrive,
  Play,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import ResumeUpload from '../components/ResumeUpload.jsx';
import JobDescriptionInput from '../components/JobDescriptionInput.jsx';
import FilePreview from '../components/FilePreview.jsx';
import AnalysisDashboard from '../components/AnalysisDashboard.jsx';
import {
  IMPORTANCE_WEIGHTS,
  extractJobSkills,
  extractResumeSkills,
} from '../utils/skillExtractor.js';
import { normalizeSkill } from '../utils/skillNormalizer.js';
import { matchSkills } from '../utils/matchingEngine.js';
import { calculateMatchScore } from '../utils/scoreCalculator.js';
import { rankMissingSkills } from '../utils/priorityCalculator.js';
import { generateRecommendations } from '../utils/recommendationEngine.js';
import { SAMPLE_DATA } from '../utils/sampleData.js';

export default function Analysis({
  activeAnalysis,
  onAnalysisComplete,
  onClearActiveAnalysis,
  initialUseSample = false,
  storageWarning,
}) {
  const fileInputRef = useRef(null);

  const [resumeText, setResumeText] = useState(() =>
    initialUseSample ? SAMPLE_DATA.resumeText : ''
  );
  const [jobTitle, setJobTitle] = useState(() =>
    initialUseSample ? SAMPLE_DATA.jobTitle : ''
  );
  const [companyName, setCompanyName] = useState(() =>
    initialUseSample ? SAMPLE_DATA.companyName : ''
  );
  const [jobDescription, setJobDescription] = useState(() =>
    initialUseSample ? SAMPLE_DATA.jobDescription : ''
  );
  const [requiredSkillsText, setRequiredSkillsText] = useState('');
  const [preferredSkillsText, setPreferredSkillsText] = useState('');

  const [fileInfo, setFileInfo] = useState(null);
  const [extractionState, setExtractionState] = useState({
    status: 'idle',
    progress: 0,
    message: '',
    error: null,
  });

  // Manual edits/overrides on extracted job skills & manual additions
  const [jobImportanceOverrides, setJobImportanceOverrides] = useState({});
  const [removedJobSkills, setRemovedJobSkills] = useState({});
  const [manualJobSkills, setManualJobSkills] = useState([]);
  const [newJobSkillInput, setNewJobSkillInput] = useState('');
  const [newJobSkillImportance, setNewJobSkillImportance] = useState('mandatory');

  const [manualResumeSkills, setManualResumeSkills] = useState([]);
  const [removedResumeSkills, setRemovedResumeSkills] = useState({});
  const [newResumeSkillInput, setNewResumeSkillInput] = useState('');

  const [validationError, setValidationError] = useState(null);

  const loadSampleData = () => {
    onClearActiveAnalysis?.();
    setFileInfo(null);
    setExtractionState({ status: 'idle', progress: 0, message: '', error: null });
    setJobTitle(SAMPLE_DATA.jobTitle);
    setCompanyName(SAMPLE_DATA.companyName);
    setResumeText(SAMPLE_DATA.resumeText);
    setJobDescription(SAMPLE_DATA.jobDescription);
    setRequiredSkillsText(SAMPLE_DATA.requiredSkillsText);
    setPreferredSkillsText(SAMPLE_DATA.preferredSkillsText);
    setJobImportanceOverrides({});
    setRemovedJobSkills({});
    setManualJobSkills([]);
    setManualResumeSkills([]);
    setRemovedResumeSkills({});
    setValidationError(null);
  };

  // Live extracted resume skills + manual edits
  const extractedResumeSkills = useMemo(() => {
    const base = extractResumeSkills(resumeText);
    const mergedMap = new Map();

    for (const skill of base) {
      const key = skill.name.toLowerCase();
      if (!removedResumeSkills[key]) {
        mergedMap.set(key, skill);
      }
    }

    for (const custom of manualResumeSkills) {
      const key = custom.name.toLowerCase();
      if (!removedResumeSkills[key] && !mergedMap.has(key)) {
        mergedMap.set(key, custom);
      }
    }

    return Array.from(mergedMap.values());
  }, [resumeText, manualResumeSkills, removedResumeSkills]);

  // Live extracted job skills + user overrides/additions
  const extractedJobSkills = useMemo(() => {
    const base = extractJobSkills({
      jobDescription,
      requiredSkillsText,
      preferredSkillsText,
    });

    const mergedMap = new Map();

    for (const skill of base) {
      const key = skill.name.toLowerCase();
      if (removedJobSkills[key]) continue;
      const overrideImp = jobImportanceOverrides[key];
      const importance = overrideImp || skill.importance;
      mergedMap.set(key, {
        ...skill,
        importance,
        weight: IMPORTANCE_WEIGHTS[importance] || 5,
      });
    }

    for (const custom of manualJobSkills) {
      const key = custom.name.toLowerCase();
      if (removedJobSkills[key]) continue;
      const overrideImp = jobImportanceOverrides[key] || custom.importance;
      mergedMap.set(key, {
        ...custom,
        importance: overrideImp,
        weight: IMPORTANCE_WEIGHTS[overrideImp] || 5,
      });
    }

    const order = { mandatory: 0, preferred: 1, optional: 2 };
    return Array.from(mergedMap.values()).sort(
      (a, b) => (order[a.importance] ?? 2) - (order[b.importance] ?? 2)
    );
  }, [
    jobDescription,
    requiredSkillsText,
    preferredSkillsText,
    jobImportanceOverrides,
    removedJobSkills,
    manualJobSkills,
  ]);

  const handleAddManualJobSkill = (e) => {
    e.preventDefault();
    const raw = newJobSkillInput.trim();
    if (!raw) return;

    const { canonical, category } = normalizeSkill(raw);
    const key = canonical.toLowerCase();

    setRemovedJobSkills((prev) => {
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });

    setJobImportanceOverrides((prev) => ({
      ...prev,
      [key]: newJobSkillImportance,
    }));

    setManualJobSkills((prev) => {
      if (prev.some((s) => s.name.toLowerCase() === key)) return prev;
      return [
        ...prev,
        {
          name: canonical,
          category,
          importance: newJobSkillImportance,
          weight: IMPORTANCE_WEIGHTS[newJobSkillImportance] || 5,
          frequency: 1,
          contextReason: 'Added manually by user',
        },
      ];
    });

    setNewJobSkillInput('');
  };

  const handleAddManualResumeSkill = (e) => {
    e.preventDefault();
    const raw = newResumeSkillInput.trim();
    if (!raw) return;

    const { canonical, category } = normalizeSkill(raw);
    const key = canonical.toLowerCase();

    setRemovedResumeSkills((prev) => {
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });

    setManualResumeSkills((prev) => {
      if (prev.some((s) => s.name.toLowerCase() === key)) return prev;
      return [
        ...prev,
        {
          name: canonical,
          category,
          count: 1,
          matchedAliases: [raw],
        },
      ];
    });

    setNewResumeSkillInput('');
  };

  const handleClearJobSection = () => {
    setJobTitle('');
    setCompanyName('');
    setJobDescription('');
    setRequiredSkillsText('');
    setPreferredSkillsText('');
    setJobImportanceOverrides({});
    setRemovedJobSkills({});
    setManualJobSkills([]);
    setValidationError(null);
  };

  const handleResetAllForNew = () => {
    onClearActiveAnalysis?.();
    setResumeText('');
    setFileInfo(null);
    setExtractionState({ status: 'idle', progress: 0, message: '', error: null });
    handleClearJobSection();
    setManualResumeSkills([]);
    setRemovedResumeSkills({});
  };

  const handleRunAnalysis = () => {
    setValidationError(null);

    if (extractionState.status === 'extracting') {
      setValidationError('Please wait for file text extraction to finish before analyzing.');
      return;
    }

    if (!resumeText.trim()) {
      setValidationError(
        'Your resume input is empty. Please upload a valid file or paste your resume text before running analysis.'
      );
      return;
    }

    const hasJobContent =
      jobDescription.trim() ||
      requiredSkillsText.trim() ||
      preferredSkillsText.trim() ||
      extractedJobSkills.length > 0;

    if (!hasJobContent) {
      setValidationError(
        'Your job description is empty. Please paste a job description or enter at least one required/preferred skill.'
      );
      return;
    }

    const matchResult = matchSkills(extractedResumeSkills, extractedJobSkills);
    const scoreSummary = calculateMatchScore(matchResult);
    const rankedMissingSkills = rankMissingSkills(matchResult.missingSkills);
    const recommendations = generateRecommendations({
      matchedSkills: matchResult.matchedSkills,
      rankedMissingSkills,
      additionalSkills: matchResult.additionalSkills,
      scoreSummary,
      normalizedResumeSkills: matchResult.normalizedResumeSkills,
      normalizedJobSkills: matchResult.normalizedJobSkills,
    });

    const analysisRecord = {
      id: `cm_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
      jobTitle: jobTitle.trim() || 'Untitled Role',
      companyName: companyName.trim(),
      resumeText: resumeText.trim(),
      jobDescription: jobDescription.trim(),
      scoreSummary,
      matchedSkills: matchResult.matchedSkills,
      missingSkills: matchResult.missingSkills,
      rankedMissingSkills,
      additionalSkills: matchResult.additionalSkills,
      normalizedJobSkills: matchResult.normalizedJobSkills,
      normalizedResumeSkills: matchResult.normalizedResumeSkills,
      recommendations,
    };

    onAnalysisComplete(analysisRecord);
  };

  // If viewing an analysis result (from fresh run or from History)
  if (activeAnalysis) {
    return (
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {storageWarning && (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800">
            {storageWarning}
          </div>
        )}
        <AnalysisDashboard
          analysis={activeAnalysis}
          onBackToEditor={() => {
            // Hydrate editor with viewed record text if editor is currently empty
            if (!resumeText && activeAnalysis.resumeText) {
              setResumeText(activeAnalysis.resumeText);
            }
            if (!jobDescription && activeAnalysis.jobDescription) {
              setJobDescription(activeAnalysis.jobDescription);
            }
            if (!jobTitle && activeAnalysis.jobTitle && activeAnalysis.jobTitle !== 'Untitled Role') {
              setJobTitle(activeAnalysis.jobTitle);
            }
            if (!companyName && activeAnalysis.companyName) {
              setCompanyName(activeAnalysis.companyName);
            }
            onClearActiveAnalysis();
          }}
          onStartNew={handleResetAllForNew}
        />
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      {/* Page Title Banner */}
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Resume &amp; Job Compatibility Analyzer
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Upload or paste your resume, add the target job posting, review extracted skills, and run analysis.
          </p>
        </div>

        <button
          type="button"
          onClick={loadSampleData}
          className="inline-flex items-center gap-1.5 self-start rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100 sm:self-auto"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Load Sample Resume &amp; JD</span>
        </button>
      </div>

      {validationError && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-rose-600" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Two-Column Desktop Layout, Single-Column Mobile */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Inputs */}
        <div className="space-y-6 lg:col-span-7">
          <ResumeUpload
            resumeText={resumeText}
            onResumeTextChange={(val) => {
              setResumeText(val);
              setValidationError(null);
            }}
            fileInfo={fileInfo}
            onFileInfoChange={(info) => {
              setFileInfo(info);
              // Reset manual resume skill removals when a brand new file is uploaded
              if (info) {
                setRemovedResumeSkills({});
              }
            }}
            extractionState={extractionState}
            onExtractionStateChange={setExtractionState}
            fileInputRef={fileInputRef}
          />

          <JobDescriptionInput
            jobTitle={jobTitle}
            onJobTitleChange={setJobTitle}
            companyName={companyName}
            onCompanyNameChange={setCompanyName}
            jobDescription={jobDescription}
            onJobDescriptionChange={(val) => {
              setJobDescription(val);
              setValidationError(null);
            }}
            requiredSkillsText={requiredSkillsText}
            onRequiredSkillsTextChange={setRequiredSkillsText}
            preferredSkillsText={preferredSkillsText}
            onPreferredSkillsTextChange={setPreferredSkillsText}
            onClearAll={handleClearJobSection}
          />
        </div>

        {/* Right Column: Upload Status, Live Extracted Skills Preview, Analyze Button */}
        <div className="space-y-6 lg:col-span-5">
          <div className="space-y-6 lg:sticky lg:top-20">
            {/* Upload Status & File Preview */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h2 className="mb-3 text-sm font-bold text-slate-900">
                Upload Status &amp; Document Preview
              </h2>
              <FilePreview
                fileInfo={fileInfo}
                extractionState={extractionState}
                onRemove={() => {
                  setFileInfo(null);
                  setExtractionState({
                    status: 'idle',
                    progress: 0,
                    message: '',
                    error: null,
                  });
                }}
                onReplaceClick={() => fileInputRef.current?.click()}
              />
            </section>

            {/* Live Extracted Skill Preview */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center gap-2">
                <Cpu className="h-4.5 w-4.5 text-indigo-600" />
                <h2 className="text-sm font-bold text-slate-900">
                  Extracted Skills Preview
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Aliases are automatically normalized (e.g., JS &rarr; JavaScript). You can add skills or adjust job weights below before analyzing.
              </p>

              {/* Resume Skills Preview */}
              <div className="mt-4 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    Resume Skills ({extractedResumeSkills.length})
                  </span>
                </div>

                {extractedResumeSkills.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-400">
                    No recognized skills extracted from resume text yet.
                  </p>
                ) : (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {extractedResumeSkills.map((skill) => (
                      <span
                        key={skill.name}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-800"
                      >
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                        <span>{skill.name}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setRemovedResumeSkills((prev) => ({
                              ...prev,
                              [skill.name.toLowerCase()]: true,
                            }))
                          }
                          className="ml-0.5 text-emerald-600 hover:text-rose-600"
                          aria-label={`Remove ${skill.name} from resume skills`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <form onSubmit={handleAddManualResumeSkill} className="mt-2.5 flex gap-2">
                  <input
                    type="text"
                    value={newResumeSkillInput}
                    onChange={(e) => setNewResumeSkillInput(e.target.value)}
                    placeholder="Add resume skill..."
                    className="min-w-0 flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add
                  </button>
                </form>
              </div>

              {/* Job Skills Preview + Editable Importance */}
              <div className="mt-4 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    Job Description Skills ({extractedJobSkills.length})
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Mandatory 5&times; • Preferred 3&times; • Optional 1&times;
                  </span>
                </div>

                {extractedJobSkills.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-400">
                    Paste a job description or add skills manually below.
                  </p>
                ) : (
                  <div className="mt-2.5 max-h-60 space-y-2 overflow-y-auto pr-1">
                    {extractedJobSkills.map((skill) => (
                      <div
                        key={skill.name}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-1.5"
                      >
                        <div className="min-w-0">
                          <span className="block truncate text-xs font-semibold text-slate-800">
                            {skill.name}
                          </span>
                          <span className="text-[10px] text-slate-400">{skill.category}</span>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <select
                            value={skill.importance}
                            onChange={(e) =>
                              setJobImportanceOverrides((prev) => ({
                                ...prev,
                                [skill.name.toLowerCase()]: e.target.value,
                              }))
                            }
                            aria-label={`Importance for ${skill.name}`}
                            className={`rounded-md border px-2 py-1 text-[11px] font-semibold focus:outline-none ${
                              skill.importance === 'mandatory'
                                ? 'border-rose-200 bg-rose-50 text-rose-700'
                                : skill.importance === 'preferred'
                                  ? 'border-amber-200 bg-amber-50 text-amber-800'
                                  : 'border-slate-200 bg-white text-slate-600'
                            }`}
                          >
                            <option value="mandatory">Mandatory (5&times;)</option>
                            <option value="preferred">Preferred (3&times;)</option>
                            <option value="optional">Optional (1&times;)</option>
                          </select>

                          <button
                            type="button"
                            onClick={() =>
                              setRemovedJobSkills((prev) => ({
                                ...prev,
                                [skill.name.toLowerCase()]: true,
                              }))
                            }
                            className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            aria-label={`Remove ${skill.name} from job requirements`}
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <form onSubmit={handleAddManualJobSkill} className="mt-3 flex gap-1.5">
                  <input
                    type="text"
                    value={newJobSkillInput}
                    onChange={(e) => setNewJobSkillInput(e.target.value)}
                    placeholder="Add job skill..."
                    className="min-w-0 flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                  />
                  <select
                    value={newJobSkillImportance}
                    onChange={(e) => setNewJobSkillImportance(e.target.value)}
                    aria-label="New job skill importance"
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 focus:outline-none"
                  >
                    <option value="mandatory">Mandatory</option>
                    <option value="preferred">Preferred</option>
                    <option value="optional">Optional</option>
                  </select>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add
                  </button>
                </form>
              </div>
            </section>

            {/* Primary Analyze CTA */}
            <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-600 to-blue-700 p-5 text-white shadow-md">
              <button
                type="button"
                onClick={handleRunAnalysis}
                disabled={extractionState.status === 'extracting'}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-bold text-indigo-700 shadow-sm transition-all hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Play className="h-4 w-4 fill-indigo-700" />
                <span>Analyze Resume Compatibility</span>
              </button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-indigo-100">
                <HardDrive className="h-3.5 w-3.5 shrink-0" />
                <span>
                  Processed locally in your browser. Results are saved to LocalStorage.
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
