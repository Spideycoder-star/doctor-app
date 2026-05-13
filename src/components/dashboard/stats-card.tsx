import { cn } from '@/lib/utils';
import { Calendar, Clock, MapPin, Users } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  change?: string;
  icon: 'calendar' | 'clock' | 'users' | 'map';
  trend?: 'up' | 'down';
}

export function StatsCard({ title, value, change, icon, trend = 'up' }: StatsCardProps) {
  const icons = { calendar: Calendar, clock: Clock, users: Users, map: MapPin };
  const Icon = icons[icon];

  return (
    <div className={cn(
      'bg-white border border-slate-200 rounded-xl p-6 shadow-sm',
      'hover:shadow-md transition-all duration-200'
    )}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{value}</p>
          {change && (
            <p className={cn('text-xs mt-1 font-medium', trend === 'up' ? 'text-green-600' : 'text-red-600')}>
              {trend === 'up' ? '↑' : '↓'} {change}
            </p>
          )}
        </div>
        <div className="w-12 h-12 rounded-xl bg-brand-50 flex items-center justify-center">
          <Icon className="h-5 w-5 text-brand-600" />
        </div>
      </div>
    </div>
  );
}