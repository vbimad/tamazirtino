import { type LucideIcon } from 'lucide-react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  color?: string;
}

const changeConfig = {
  positive: {
    icon: TrendingUp,
    textColor: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
  },
  negative: {
    icon: TrendingDown,
    textColor: 'text-red-600',
    bgColor: 'bg-red-50',
  },
  neutral: {
    icon: Minus,
    textColor: 'text-gray-500',
    bgColor: 'bg-gray-100',
  },
};

export default function StatsCard({
  title,
  value,
  icon: Icon,
  change,
  changeType = 'neutral',
  color = '#FF5533',
}: StatsCardProps) {
  const changeInfo = changeConfig[changeType];
  const ChangeIcon = changeInfo.icon;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 hover:shadow-md transition-shadow overflow-hidden">
      <div className="flex items-start justify-between gap-4">
        {/* Text content */}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-gray-500 truncate">{title}</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>

          {change && (
            <div className="mt-2 flex items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1 text-xs font-medium px-1.5 py-0.5 rounded-md ${changeInfo.bgColor} ${changeInfo.textColor}`}
              >
                <ChangeIcon size={12} />
                {change}
              </span>
            </div>
          )}
        </div>

        {/* Icon */}
        <div
          className="shrink-0 w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: `${color}15` }}
        >
          <Icon size={22} style={{ color }} />
        </div>
      </div>
    </div>
  );
}
