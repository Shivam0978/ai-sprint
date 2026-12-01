import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Info,
  Layers,
  PlusCircle,
  XCircle,
} from 'lucide-react';

export default function MatchScore({ scoreSummary, jobTitle, companyName }) {
  const {
    matchPercentage = 0,
    matchedWeight = 0,
    totalWeight = 0,
    matchedCount = 0,
    missingCount = 0,
    totalRequiredCount = 0,
    additionalCount = 0,
    categoryLabel = 'Analyzed',
    categoryTier = 'partial',
    explanation = '',
    disclaimer = '',
  } = scoreSummary || {};

  const tierStyles = {
    strong: {
      stroke: '#059669',
      badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      text: 'text-emerald-700',
      ringBg: '#d1fae5',
    },
    good: {
      stroke: '#4f46e5',
      badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      text: 'text-indigo-700',
      ringBg: '#e0e7ff',
    },
    partial: {
      stroke: '#d97706',
      badge: 'bg-amber-50 text-amber-700 border-amber-200',
      text: 'text-amber-700',
      ringBg: '#fef3c7',
    },
    low: {
      stroke: '#dc2626',
      badge: 'bg-rose-50 text-rose-700 border-rose-200',
      text: 'text-rose-700',
      ringBg: '#ffe4e6',
    },
    none: {
      stroke: '#64748b',
      badge: 'bg-slate-100 text-slate-700 border-slate-200',
      text: 'text-slate-700',
      ringBg: '#e2e8f0',
    },
  };

  const theme = tierStyles[categoryTier] || tierStyles.partial;

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const clampedPct = Math.max(0, Math.min(100, matchPercentage));
  const strokeDashoffset = circumference - (clampedPct / 100) * circumference;

  const summaryCards = [
    {
      label: 'Total Job Skills',
      value: totalRequiredCount,
      icon: Layers,
      iconClass: 'bg-indigo-50 text-indigo-600',
      sub: `Total weight: ${totalWeight}`,
    },
    {
      label: 'Matched Skills',
      value: matchedCount,
      icon: CheckCircle2,
      iconClass: 'bg-emerald-50 text-emerald-600',
      sub: `Matched weight: ${matchedWeight}`,
    },
    {
      label: 'Missing Skills',
      value: missingCount,
      icon: XCircle,
      iconClass: 'bg-rose-50 text-rose-600',
      sub: missingCount === 0 ? 'All detected skills covered' : 'Prioritized below',
    },
    {
      label: 'Additional Resume Skills',
      value: additionalCount,
      icon: PlusCircle,
      iconClass: 'bg-sky-50 text-sky-600',
      sub: 'Extra skills beyond JD',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Main Compatibility Hero Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col items-center gap-8 md:flex-row md:items-center">
          {/* Circular Gauge */}
          <div className="relative flex shrink-0 items-center justify-center">
            <svg className="h-44 w-44 -rotate-90 transform" viewBox="0 0 160 160">
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="transparent"
                stroke={theme.ringBg}
                strokeWidth="12"
              />
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="transparent"
                stroke={theme.stroke}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-700 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className={`text-4xl font-extrabold tracking-tight ${theme.text}`}>
                {clampedPct}%
              </span>
              <span className="mt-0.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                Weighted Match
              </span>
            </div>
          </div>

          {/* Summary Details */}
          <div className="flex-1 text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2.5 md:justify-start">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${theme.badge}`}
              >
                <Award className="h-3.5 w-3.5" />
                {categoryLabel}
              </span>
              {(jobTitle || companyName) && (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                  {jobTitle || 'Target Role'}
                  {companyName ? ` @ ${companyName}` : ''}
                </span>
              )}
            </div>

            <h2 className="mt-3 text-2xl font-bold text-slate-900">
              Skill-Based Compatibility Score
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
              {explanation}
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-600 md:justify-start">
              <div className="rounded-lg bg-slate-50 px-3 py-2 ring-1 ring-slate-200/80">
                <span className="font-semibold text-slate-800">Weighted Formula:</span>{' '}
                <span>
                  ({matchedWeight} matched weight / {totalWeight} total weight) &times; 100 ={' '}
                  <strong className="text-slate-900">{clampedPct}%</strong>
                </span>
              </div>
            </div>

            {disclaimer && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-left text-xs text-slate-600">
                {totalRequiredCount === 0 ? (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                ) : (
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                )}
                <span>{disclaimer}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4 Skill Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">{card.label}</span>
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-lg ${card.iconClass}`}
                >
                  <Icon className="h-4.5 w-4.5" />
                </div>
              </div>
              <p className="mt-2.5 text-3xl font-extrabold text-slate-900">{card.value}</p>
              <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
