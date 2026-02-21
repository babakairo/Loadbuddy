import { cn } from '@/lib/utils';
import { LOAD_STATUS_CONFIG, BID_STATUS_CONFIG } from '@/lib/utils';
import type { LoadStatus, BidStatus } from '@/types';

interface LoadStatusBadgeProps {
  status: LoadStatus;
  size?: 'sm' | 'md';
}

export function LoadStatusBadge({ status, size = 'md' }: LoadStatusBadgeProps) {
  const config = LOAD_STATUS_CONFIG[status];
  if (!config) return null;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium',
        config.bgColor,
        config.color,
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs',
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full flex-shrink-0', config.dotColor)} />
      {config.label}
    </span>
  );
}

interface BidStatusBadgeProps {
  status: BidStatus;
}

export function BidStatusBadge({ status }: BidStatusBadgeProps) {
  const config = BID_STATUS_CONFIG[status];
  if (!config) return null;

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium',
        config.bgColor,
        config.color,
      )}
    >
      {config.label}
    </span>
  );
}
