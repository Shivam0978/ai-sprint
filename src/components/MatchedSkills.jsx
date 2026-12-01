import { CheckCircle2, FolderGit2 } from 'lucide-react';

export default function MatchedSkills({ matchedSkills = [], additionalSkills = [] }) {
  // Group matched skills by category
  const groupedMatched = matchedSkills.reduce((acc, skill) => {
    const cat = skill.category || 'Other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill);
    return acc;
  }, {});

  const categories = Object.keys(groupedMatched);

  return (
    <div className="space-y-6">
      {/* Matched Skills Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Matched Skills ({matchedSkills.length})
              </h3>
              <p className="text-xs text-slate-500">
                Normalized skills present in both your resume and the job description.
              </p>
            </div>
          </div>
        </div>

        {matchedSkills.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-center text-sm text-slate-500">
            No overlapping skills were found between your resume and the detected job requirements.
          </div>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {categories.map((cat) => (
              <div
                key={cat}
                className="rounded-xl border border-emerald-100 bg-emerald-50/35 p-4"
              >
                <p className="text-xs font-bold tracking-wide text-emerald-800 uppercase">
                  {cat}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {groupedMatched[cat].map((skill) => (
                    <span
                      key={skill.name}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-xs font-semibold text-emerald-800 shadow-2xs"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      <span>{skill.name}</span>
                      <span className="rounded bg-emerald-100 px-1 py-0.5 text-[10px] font-bold text-emerald-700">
                        +{skill.weight}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Additional Resume Skills Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
            <FolderGit2 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Additional Resume Skills ({additionalSkills.length})
            </h3>
            <p className="text-xs text-slate-500">
              Skills identified in your resume that were not listed in this job description.
            </p>
          </div>
        </div>

        {additionalSkills.length === 0 ? (
          <p className="mt-4 text-xs text-slate-500">
            No extra resume skills outside the job description were detected.
          </p>
        ) : (
          <div className="mt-4 flex flex-wrap gap-2">
            {additionalSkills.map((skill) => (
              <span
                key={skill.name}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50/70 px-3 py-1.5 text-xs font-semibold text-sky-800"
              >
                <span>{skill.name}</span>
                <span className="text-[10px] font-medium text-sky-600">
                  ({skill.category})
                </span>
              </span>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
