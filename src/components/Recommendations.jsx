import { BookOpen, Briefcase, Lightbulb, Star } from 'lucide-react';

export default function Recommendations({ recommendations = [] }) {
  const typeMeta = {
    learn: {
      icon: BookOpen,
      badge: 'bg-rose-50 text-rose-700 border-rose-200',
      iconWrap: 'bg-rose-50 text-rose-600',
    },
    highlight: {
      icon: Star,
      badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      iconWrap: 'bg-emerald-50 text-emerald-600',
    },
    experience: {
      icon: Briefcase,
      badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      iconWrap: 'bg-indigo-50 text-indigo-600',
    },
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <Lightbulb className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Actionable Recommendations
          </h3>
          <p className="text-xs text-slate-500">
            Grounded strictly in your matched and missing skills—only claim skills you genuinely hold.
          </p>
        </div>
      </div>

      {recommendations.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">
          Run an analysis to generate personalized recommendations.
        </p>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {recommendations.map((rec) => {
            const meta = typeMeta[rec.type] || typeMeta.experience;
            const Icon = meta.icon;

            return (
              <article
                key={rec.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition-shadow hover:shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-lg ${meta.iconWrap}`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.badge}`}
                      >
                        {rec.typeLabel}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                      {rec.priority} impact
                    </span>
                  </div>

                  <h4 className="mt-3 text-sm font-bold text-slate-900">{rec.title}</h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {rec.description}
                  </p>
                </div>

                {rec.relatedSkills && rec.relatedSkills.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-200/70 pt-3">
                    {rec.relatedSkills.map((skillName) => (
                      <span
                        key={skillName}
                        className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200"
                      >
                        {skillName}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
