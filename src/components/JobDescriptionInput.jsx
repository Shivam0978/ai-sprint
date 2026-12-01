import { Building2, Briefcase, Eraser, ListChecks, Sparkles } from 'lucide-react';

export default function JobDescriptionInput({
  jobTitle,
  onJobTitleChange,
  companyName,
  onCompanyNameChange,
  jobDescription,
  onJobDescriptionChange,
  requiredSkillsText,
  onRequiredSkillsTextChange,
  preferredSkillsText,
  onPreferredSkillsTextChange,
  onClearAll,
}) {
  const wordCount = jobDescription.trim()
    ? jobDescription.trim().split(/\s+/).length
    : 0;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900">2. Job Description</h2>
          <p className="text-xs text-slate-500">
            Paste the target job posting and optionally specify required or preferred skills.
          </p>
        </div>

        <button
          type="button"
          onClick={onClearAll}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-rose-600"
        >
          <Eraser className="h-3.5 w-3.5" />
          <span>Clear All</span>
        </button>
      </div>

      {/* Optional Job Title & Company */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="job-title-input"
            className="mb-1 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700"
          >
            <Briefcase className="h-3.5 w-3.5 text-indigo-600" />
            <span>Job Title (Optional)</span>
          </label>
          <input
            id="job-title-input"
            type="text"
            value={jobTitle}
            onChange={(e) => onJobTitleChange(e.target.value)}
            placeholder="e.g., Full Stack Developer"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="company-name-input"
            className="mb-1 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700"
          >
            <Building2 className="h-3.5 w-3.5 text-indigo-600" />
            <span>Company Name (Optional)</span>
          </label>
          <input
            id="company-name-input"
            type="text"
            value={companyName}
            onChange={(e) => onCompanyNameChange(e.target.value)}
            placeholder="e.g., Acme Cloud Inc."
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
          />
        </div>
      </div>

      {/* Main Job Description Editor */}
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="job-description-editor"
            className="text-xs font-semibold text-slate-700"
          >
            Complete Job Description
          </label>
          <span className="text-[11px] text-slate-400">
            {wordCount} words • {jobDescription.length.toLocaleString()} chars
          </span>
        </div>

        <textarea
          id="job-description-editor"
          rows={8}
          value={jobDescription}
          onChange={(e) => onJobDescriptionChange(e.target.value)}
          placeholder="Paste the complete job posting, responsibilities, required qualifications, and preferred skills..."
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
        />
      </div>

      {/* Explicit Required & Preferred Skills Inputs */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="required-skills-input"
            className="mb-1 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700"
          >
            <ListChecks className="h-3.5 w-3.5 text-rose-600" />
            <span>Required Skills (Optional)</span>
          </label>
          <input
            id="required-skills-input"
            type="text"
            value={requiredSkillsText}
            onChange={(e) => onRequiredSkillsTextChange(e.target.value)}
            placeholder="Comma-separated, e.g., React, Node.js, PostgreSQL"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="preferred-skills-input"
            className="mb-1 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
            <span>Preferred Skills (Optional)</span>
          </label>
          <input
            id="preferred-skills-input"
            type="text"
            value={preferredSkillsText}
            onChange={(e) => onPreferredSkillsTextChange(e.target.value)}
            placeholder="Comma-separated, e.g., Docker, AWS, GraphQL"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
          />
        </div>
      </div>
    </section>
  );
}
