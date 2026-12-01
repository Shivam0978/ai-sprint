import {
  Building2,
  Calendar,
  Eye,
  FileSearch,
  HardDrive,
  History as HistoryIcon,
  Trash2,
} from 'lucide-react';

export default function HistorySection({
  history = [],
  onViewAnalysis,
  onDeleteAnalysis,
  onClearHistory,
  onStartNew,
  storageWarning,
}) {
  const scoreBadgeClass = (pct) => {
    if (pct >= 80) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (pct >= 60) return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    if (pct >= 40) return 'bg-amber-50 text-amber-800 border-amber-200';
    return 'bg-rose-50 text-rose-700 border-rose-200';
  };

  return (
    <div className="space-y-6">
      {/* Header & LocalStorage Notice */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <HistoryIcon className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Analysis History</h1>
          </div>
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
            <HardDrive className="h-3.5 w-3.5 text-indigo-500" />
            <span>
              All history records (text &amp; scores only, no uploaded files) are stored locally in your browser&apos;s LocalStorage.
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear All History</span>
            </button>
          )}
          <button
            type="button"
            onClick={onStartNew}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
          >
            <FileSearch className="h-3.5 w-3.5" />
            <span>New Analysis</span>
          </button>
        </div>
      </div>

      {storageWarning && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800">
          {storageWarning}
        </div>
      )}

      {/* Empty State or Records List */}
      {history.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <HistoryIcon className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">No Saved Analyses Yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            Compare your resume against a job description to see your weighted compatibility score
            and automatically save the breakdown here.
          </p>
          <button
            type="button"
            onClick={onStartNew}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
          >
            <FileSearch className="h-4 w-4" />
            <span>Analyze Your First Resume</span>
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {history.map((record) => {
            const pct = record.scoreSummary?.matchPercentage ?? 0;
            const matchedCount = record.scoreSummary?.matchedCount ?? 0;
            const missingCount = record.scoreSummary?.missingCount ?? 0;

            return (
              <article
                key={record.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        {record.jobTitle || 'Untitled Role'}
                      </h3>
                      {record.companyName ? (
                        <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                          <Building2 className="h-3.5 w-3.5 text-slate-400" />
                          <span>{record.companyName}</span>
                        </p>
                      ) : (
                        <p className="mt-0.5 text-xs text-slate-400">Company not specified</p>
                      )}
                    </div>

                    <span
                      className={`rounded-full border px-3 py-1 text-sm font-extrabold ${scoreBadgeClass(pct)}`}
                    >
                      {pct}%
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <span className="rounded-md bg-emerald-50 px-2 py-1 font-semibold text-emerald-700">
                      {matchedCount} Matched
                    </span>
                    <span className="rounded-md bg-rose-50 px-2 py-1 font-semibold text-rose-700">
                      {missingCount} Missing
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(record.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-end gap-2 border-t border-slate-100 pt-3.5">
                  <button
                    type="button"
                    onClick={() => onDeleteAnalysis(record.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onViewAnalysis(record)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>View Details</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
