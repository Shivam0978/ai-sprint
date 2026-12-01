import { ArrowUpRight, CheckCircle2, Flag } from 'lucide-react';

export default function SkillPriority({ rankedMissingSkills = [] }) {
  const priorityStyles = {
    high: {
      badge: 'bg-rose-100 text-rose-800 border-rose-200',
      rank: 'bg-rose-600 text-white',
    },
    medium: {
      badge: 'bg-amber-100 text-amber-800 border-amber-200',
      rank: 'bg-amber-500 text-white',
    },
    low: {
      badge: 'bg-slate-100 text-slate-700 border-slate-200',
      rank: 'bg-slate-500 text-white',
    },
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
          <Flag className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Missing Skills Priority Ranking
          </h3>
          <p className="text-xs text-slate-500">
            Ordered by Mandatory first, Preferred second, and Optional last—with contextual weight and frequency.
          </p>
        </div>
      </div>

      {rankedMissingSkills.length === 0 ? (
        <div className="mt-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>No skill gaps to prioritize—every extracted requirement matched your resume.</span>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {rankedMissingSkills.map((skill) => {
            const style = priorityStyles[skill.priorityTone] || priorityStyles.low;
            return (
              <div
                key={skill.name}
                className="flex flex-col gap-3 rounded-xl border border-slate-200/90 bg-slate-50/60 p-4 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${style.rank}`}
                  >
                    #{skill.priorityRank}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{skill.name}</span>
                      <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200">
                        {skill.category}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {skill.reason}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 self-start sm:self-center">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold ${style.badge}`}
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    {skill.priorityLevel}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
