import { Briefcase, HardDrive, ShieldCheck } from 'lucide-react';

export default function Footer({ onNavigate }) {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Briefcase className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">
                CareerMatch – Resume &amp; Job Compatibility Analyzer
              </p>
              <p className="text-xs text-slate-500">
                Client-side skill extraction, normalization, and weighted compatibility scoring.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 font-medium">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Documents never leave your browser
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 font-medium">
              <HardDrive className="h-3.5 w-3.5 text-indigo-600" />
              Analysis history stored locally in LocalStorage
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-3 border-t border-slate-100 pt-5 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>
            Note: Compatibility percentages reflect weighted skill overlap, not official ATS rankings or hiring probability.
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-indigo-600"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate('analysis')}
              className="hover:text-indigo-600"
            >
              Analyze Resume
            </button>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="hover:text-indigo-600"
            >
              History
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
