import { cn } from '@/lib/utils/cn';

export interface StackedBarItem {
  id: string;
  label: string;
  value: number;
  valueLabel: string;
  color: string;
}

interface StackedBarProps {
  items: StackedBarItem[];
  className?: string;
}

const LABEL_MIN_SHARE = 0.2;
const PERCENT_MIN_SHARE = 0.08;

export function StackedBar({ items, className }: StackedBarProps) {
  const total = items.reduce((sum, item) => sum + item.value, 0) || 1;
  const segments = items.map(item => ({
    ...item,
    share: item.value / total,
    percent: `${Math.round((item.value / total) * 100)}%`,
  }));

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div
        aria-hidden
        className="flex h-9 overflow-hidden rounded-base border-2 border-border"
      >
        {segments.map(segment => (
          <div
            key={segment.id}
            style={{ flexGrow: segment.value, backgroundColor: segment.color }}
            className="flex min-w-0 basis-0 items-center overflow-hidden px-2.5 text-sm font-heading whitespace-nowrap not-first:border-l-2 not-first:border-border"
          >
            {segment.share >= LABEL_MIN_SHARE
              ? `${segment.label} ${segment.percent}`
              : segment.share >= PERCENT_MIN_SHARE && segment.percent}
          </div>
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {segments.map(segment => (
          <li key={segment.id} className="flex items-center gap-2">
            <span
              aria-hidden
              style={{ backgroundColor: segment.color }}
              className="size-3 rounded-sm border-2 border-border"
            />
            {segment.label}
            <span className="font-heading tabular-nums">
              {segment.valueLabel}
            </span>
            <span className="text-foreground/60 tabular-nums">
              {segment.percent}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
