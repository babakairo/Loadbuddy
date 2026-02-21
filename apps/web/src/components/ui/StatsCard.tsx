import { cn } from '@/lib/utils';

interface StatsCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: { value: string; positive?: boolean };
  color?: 'blue' | 'green' | 'amber' | 'violet';
}

const COLOR_MAP = {
  blue:   { icon: 'bg-blue-100 text-blue-600',    border: 'border-blue-100' },
  green:  { icon: 'bg-green-100 text-green-600',  border: 'border-green-100' },
  amber:  { icon: 'bg-amber-100 text-amber-600',  border: 'border-amber-100' },
  violet: { icon: 'bg-violet-100 text-violet-600', border: 'border-violet-100' },
};

export function StatsCard({ label, value, icon, trend, color = 'blue' }: StatsCardProps) {
  const colors = COLOR_MAP[color];

  return (
    <div className={cn('card p-5 border', colors.border)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{label}</p>
          <p className="mt-1.5 text-2xl font-bold text-gray-900 tabular-nums">{value}</p>
          {trend && (
            <p className={cn(
              'mt-1 flex items-center gap-1 text-xs font-medium',
              trend.positive ? 'text-green-600' : 'text-red-500',
            )}>
              {trend.positive ? '↑' : '↓'} {trend.value}
            </p>
          )}
        </div>
        <div className={cn('rounded-xl p-2.5', colors.icon)}>
          {icon}
        </div>
      </div>
    </div>
  );
}
