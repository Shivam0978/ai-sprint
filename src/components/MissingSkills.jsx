import { useState } from 'react';
import { AlertOctagon, CheckCircle, Filter } from 'lucide-react';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'mandatory', label: 'Mandatory' },
  { id: 'preferred', label: 'Preferred' },
  { id: 'optional', label: 'Optional' },
];

export default function MissingSkills({ missingSkills = [] }) {
  const [filter, setFilter] = useState('all');

  const filtered =
    filter === 'all'
      ? missingSkills
      : missingSkills.filter((s) => s.importance === filter);

  const badgeByImportance = {
    mandatory: {
      label: 'High Priority',
      cls: 'border-rose-200 bg-rose-50 text-rose-700',
      dot: 'bg-rose-500',
    },
    preferred: {
      label: 'Medium Priority',
      cls: 'border-amber-200 bg-amber-50 text-amber-800',
      dot: 'bg-amber-500',
    },
    optional: {
      label: 'Low Priority',
      cls: 'border-slate-200 bg-slate-100 text-slate-700',
      dot: 'bg-slate-400',
    },
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
            <AlertOctagon className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Missing Skills ({missingSkills.length})
            </h3>
            <p className="text-xs text-slate-500">
              Job requirements not detected in your resume, filterable by requirement tier.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Filter className="mr-1 h-3.5 w-3.5 text-slate-400" />
          {FILTERS.map((tab) => {
            const count =
              tab.id === 'all'
                ? missingSkills.length
                : missingSkills.filter((s) => s.importance === tab.id).length;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  filter === tab.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {missingSkills.length === 0 ? (
        <div className="mt-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-800">
          <CheckCircle className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>
            Great news—no missing skills were detected from the parsed job requirements!
          </span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-center text-xs text-slate-500">
          No missing skills in the &ldquo;{filter}&rdquo; tier.
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap gap-2.5">
          {filtered.map((skill) => {
            const badge = badgeByImportance[skill.importance] || badgeByImportance.optional;
            return (
              <div
                key={skill.name}
                className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${badge.cls}`}
              >
                <span className={`h-2 w-2 rounded-full ${badge.dot}`} />
                <span className="text-slate-900">{skill.name}</span>
                <span className="rounded bg-white/80 px-1.5 py-0.5 text-[10px] font-bold">
                  {badge.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
