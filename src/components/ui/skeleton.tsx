import { cn } from '@/lib/utils';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'text-lg' | 'circle' | 'card';
}

export function Skeleton({ className, variant = 'text', ...props }: SkeletonProps) {
  const variants = {
    text: 'h-4 w-full rounded',
    'text-lg': 'h-6 w-full rounded',
    circle: 'h-10 w-10 rounded-full',
    card: 'h-48 w-full rounded-xl',
  };
  return (
    <div
      className={cn('skeleton', variants[variant], className)}
      {...props}
    />
  );
}