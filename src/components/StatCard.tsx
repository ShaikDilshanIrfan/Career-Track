interface StatCardProps {
  label: string;
  value: number;
  total?: number;
  tone?: 'default' | 'blue' | 'amber' | 'indigo' | 'emerald' | 'rose';
}

const VALUE_TONE_CLASSES: Record<NonNullable<StatCardProps['tone']>, string> = {
  default: 'text-slate-900',
  blue: 'text-blue-700',
  amber: 'text-amber-700',
  indigo: 'text-indigo-700',
  emerald: 'text-emerald-700',
  rose: 'text-rose-700',
};

export function StatCard({
  label,
  value,
  total,
  tone = 'default',
}: StatCardProps) {
  const share =
    typeof total === 'number' && total > 0
      ? `${Math.round((value / total) * 100)}% of total`
      : typeof total === 'number'
        ? '0% of total'
        : 'All tracked roles';

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col justify-between">
      <p className="text-xs sm:text-sm font-medium text-slate-600 truncate">
        {label}
      </p>
      <div className="mt-2.5 sm:mt-3 flex items-baseline justify-between gap-2">
        <p
          className={`font-mono text-2xl sm:text-3xl font-semibold tabular-nums tracking-tight ${VALUE_TONE_CLASSES[tone]}`}
        >
          {value}
        </p>
        <span className="text-[11px] sm:text-xs text-slate-500 tabular-nums whitespace-nowrap">
          {share}
        </span>
      </div>
    </div>
  );
}
