import { cn } from '@/lib/utils';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'destructive' | 'outline' | 'secondary' | 'info';
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  const colors: Record<string, string> = {
    default: 'bg-slate-200 text-slate-700',
    success: 'bg-green-100 text-green-800',
    warning: 'bg-amber-100 text-amber-800',
    destructive: 'bg-red-100 text-red-800',
    outline: 'border border-slate-300 text-slate-600',
    secondary: 'bg-brand-100 text-brand-800',
    info: 'bg-blue-100 text-blue-800',
  };
  return (
    <span className={cn('inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors', colors[variant], className)} {...props} />
  );
}