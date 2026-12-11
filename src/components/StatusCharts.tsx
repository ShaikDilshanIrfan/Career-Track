import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ApplicationStats, ApplicationStatus } from '../types/application';

interface StatusChartsProps {
  stats: ApplicationStats;
}

const STATUS_COLORS: Record<ApplicationStatus, string> = {
  Applied: '#2563EB',
  Assessment: '#D97706',
  Interview: '#4F46E5',
  Selected: '#16A34A',
  Rejected: '#E11D48',
};

export function StatusCharts({ stats }: StatusChartsProps) {
  const nonZeroStatuses = stats.statusDistribution.filter(
    (entry) => entry.value > 0
  );

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Application Status Distribution
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Live breakdown across recruitment stages
            </p>
          </div>
          <span className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
            {stats.total} total
          </span>
        </div>

        {nonZeroStatuses.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-center px-4">
            <p className="text-sm font-medium text-slate-700">
              No application data yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Add your first application to visualize your status distribution.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-12 items-center gap-4">
            <div className="sm:col-span-7 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={nonZeroStatuses}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={88}
                    paddingAngle={2}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  >
                    {nonZeroStatuses.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={STATUS_COLORS[entry.name]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [`${value} applications`, 'Count']}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E2E8F0',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="sm:col-span-5 space-y-2.5">
              {stats.statusDistribution.map((item) => {
                const pct =
                  stats.total > 0
                    ? Math.round((item.value / stats.total) * 100)
                    : 0;
                return (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-2 text-sm"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-2.5 w-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: STATUS_COLORS[item.name] }}
                        aria-hidden="true"
                      />
                      <span className="text-slate-700 truncate">
                        {item.name}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {item.value} ({pct}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Applications by Job Type
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Overview across internships, full-time, part-time, and contract roles
            </p>
          </div>
          <span className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
            {stats.responseRate}% progressed
          </span>
        </div>

        {stats.total === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-center px-4">
            <p className="text-sm font-medium text-slate-700">
              No job type metrics yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Records will appear here once you add job applications.
            </p>
          </div>
        ) : (
          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats.jobTypeDistribution}
                margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#475569', fontSize: 12 }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                />
                <Tooltip
                  cursor={{ fill: '#F1F5F9' }}
                  formatter={(value) => [`${value} applications`, 'Count']}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2E8F0',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="count"
                  fill="#2563EB"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
    </div>
  );
}
