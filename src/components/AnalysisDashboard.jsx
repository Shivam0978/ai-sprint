import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpDown,
  BarChart3,
  CheckCircle2,
  FilePlus2,
  Table2,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import MatchScore from './MatchScore.jsx';
import MatchedSkills from './MatchedSkills.jsx';
import MissingSkills from './MissingSkills.jsx';
import SkillPriority from './SkillPriority.jsx';
import Recommendations from './Recommendations.jsx';

export default function AnalysisDashboard({
  analysis,
  onBackToEditor,
  onStartNew,
}) {
  const [sortBy, setSortBy] = useState('importance'); // 'importance' | 'status' | 'name'
  const [sortDir, setSortDir] = useState('desc'); // 'asc' | 'desc'

  const {
    jobTitle,
    companyName,
    createdAt,
    scoreSummary,
    matchedSkills = [],
    missingSkills = [],
    rankedMissingSkills = [],
    additionalSkills = [],
    normalizedJobSkills = [],
    recommendations = [],
  } = analysis || {};

  const tableRows = useMemo(() => {
    const matchedNames = new Set(matchedSkills.map((s) => s.name.toLowerCase()));
    const priorityMap = new Map(
      rankedMissingSkills.map((s) => [s.name.toLowerCase(), s.priorityLevel])
    );

    const rows = normalizedJobSkills.map((skill) => {
      const isMatched = matchedNames.has(skill.name.toLowerCase());
      const importanceRank =
        skill.importance === 'mandatory' ? 3 : skill.importance === 'preferred' ? 2 : 1;

      const defaultPriority =
        skill.importance === 'mandatory'
          ? 'High Priority'
          : skill.importance === 'preferred'
            ? 'Medium Priority'
            : 'Low Priority';

      return {
        name: skill.name,
        category: skill.category || 'Other',
        importance: skill.importance,
        importanceLabel:
          skill.importance === 'mandatory'
            ? 'Mandatory (5×)'
            : skill.importance === 'preferred'
              ? 'Preferred (3×)'
              : 'Optional (1×)',
        importanceRank,
        status: isMatched ? 'Matched' : 'Missing',
        statusRank: isMatched ? 1 : 0,
        priority: isMatched
          ? 'Covered'
          : priorityMap.get(skill.name.toLowerCase()) || defaultPriority,
      };
    });

    rows.sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'importance') {
        cmp = a.importanceRank - b.importanceRank;
      } else if (sortBy === 'status') {
        cmp = a.statusRank - b.statusRank;
      } else {
        cmp = a.name.localeCompare(b.name);
      }
      if (cmp === 0) cmp = a.name.localeCompare(b.name);
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return rows;
  }, [normalizedJobSkills, matchedSkills, rankedMissingSkills, sortBy, sortDir]);

  const toggleSort = (column) => {
    if (sortBy === column) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(column);
      setSortDir(column === 'name' ? 'asc' : 'desc');
    }
  };

  if (!analysis) return null;

  const chartData = scoreSummary?.categoryBreakdown || [];

  return (
    <div className="animate-fade-up space-y-8">
      {/* Top Action Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-xs sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">Analysis Results</h1>
            {createdAt && (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                {new Date(createdAt).toLocaleString()}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Saved automatically to your browser LocalStorage history.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onBackToEditor && (
            <button
              type="button"
              onClick={onBackToEditor}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Edit Inputs &amp; Re-run</span>
            </button>
          )}
          {onStartNew && (
            <button
              type="button"
              onClick={onStartNew}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
            >
              <FilePlus2 className="h-3.5 w-3.5" />
              <span>New Analysis</span>
            </button>
          )}
        </div>
      </div>

      {/* Top: Match Score & Summary Cards */}
      <MatchScore
        scoreSummary={scoreSummary}
        jobTitle={jobTitle}
        companyName={companyName}
      />

      {/* Middle: Matched Skills, Missing Skills, Additional Skills */}
      <div className="grid gap-6 lg:grid-cols-2">
        <MatchedSkills
          matchedSkills={matchedSkills}
          additionalSkills={additionalSkills}
        />
        <div className="space-y-6">
          <MissingSkills missingSkills={missingSkills} />

          {/* Category Comparison Visualization */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <BarChart3 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Skill Comparison by Category
                </h3>
                <p className="text-xs text-slate-500">
                  Required job skills compared against matched and missing counts per domain.
                </p>
              </div>
            </div>

            {chartData.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
                No categorized job skills available to chart.
              </div>
            ) : (
              <div className="mt-5 h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 10, right: 12, left: -16, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="category"
                      tick={{ fontSize: 11, fill: '#475569' }}
                      interval={0}
                      angle={-15}
                      textAnchor="end"
                      height={54}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: '#475569' }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '0.75rem',
                        borderColor: '#e2e8f0',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar
                      dataKey="matched"
                      name="Matched in Resume"
                      stackId="a"
                      fill="#10b981"
                      radius={[0, 0, 0, 0]}
                    />
                    <Bar
                      dataKey="missing"
                      name="Missing from Resume"
                      stackId="a"
                      fill="#f43f5e"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Bottom: Priority Ranking & Recommendations */}
      <SkillPriority rankedMissingSkills={rankedMissingSkills} />

      <Recommendations recommendations={recommendations} />

      {/* Detailed Comparison Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <Table2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Detailed Skill Breakdown
              </h3>
              <p className="text-xs text-slate-500">
                Sort by job importance, resume status, or skill name.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleSort('importance')}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                sortBy === 'importance'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              <span>Sort: Importance</span>
            </button>
            <button
              type="button"
              onClick={() => toggleSort('status')}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                sortBy === 'status'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              <span>Sort: Status</span>
            </button>
          </div>
        </div>

        {tableRows.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            No job skills were extracted to display in the comparison table.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold tracking-wide text-slate-600 uppercase">
                  <th className="px-4 py-3">Skill</th>
                  <th className="px-4 py-3">Job Importance</th>
                  <th className="px-4 py-3">Resume Status</th>
                  <th className="px-4 py-3">Priority</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tableRows.map((row) => (
                  <tr key={row.name} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <span className="font-semibold text-slate-900">{row.name}</span>
                      <span className="ml-2 text-xs text-slate-400">({row.category})</span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          row.importance === 'mandatory'
                            ? 'bg-rose-50 text-rose-700'
                            : row.importance === 'preferred'
                              ? 'bg-amber-50 text-amber-800'
                              : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {row.importanceLabel}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {row.status === 'Matched' ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          Matched
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600">
                          <XCircle className="h-4 w-4 text-rose-500" />
                          Missing
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                          row.priority === 'Covered'
                            ? 'bg-emerald-50 text-emerald-700'
                            : row.priority === 'High Priority'
                              ? 'bg-rose-100 text-rose-800'
                              : row.priority === 'Medium Priority'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {row.priority}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
