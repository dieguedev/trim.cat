import { cn } from '@/lib/utils/cn';

export interface ColumnChartItem {
  id: string;
  label: string;
  value: number;
  valueLabel: string;
}

interface ColumnChartProps {
  items: ColumnChartItem[];
  axis: string[];
  className?: string;
}

export function ColumnChart({ items, axis, className }: ColumnChartProps) {
  const max = Math.max(...items.map(item => item.value), 0);
  const peak = max > 0 ? items.findIndex(item => item.value === max) : -1;

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <ol className="flex h-48 items-end gap-0.5 pt-7 sm:h-56 sm:gap-1">
        {items.map((item, index) => {
          const isPeak = index === peak;
          const isEmpty = item.value === 0;
          return (
            <li key={item.id} className="group flex h-full flex-1 items-end">
              <span className="sr-only">{item.label}</span>
              <div
                style={
                  isEmpty
                    ? undefined
                    : { height: `${(item.value / max) * 100}%` }
                }
                className={cn(
                  'relative w-full rounded-t-md rounded-b-xs border-2 border-border transition-[translate,box-shadow] duration-150 ease-ui group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:shadow-[2px_2px_0_0_var(--border)]',
                  isEmpty ? 'h-3.5 bg-hatch' : 'bg-main',
                  isPeak && 'bg-foreground',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'pointer-events-none absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 rounded-md border-2 border-border bg-secondary-background px-1.5 text-xs font-heading whitespace-nowrap tabular-nums opacity-0 transition-opacity group-hover:opacity-100',
                    isPeak && 'opacity-100',
                  )}
                >
                  {item.valueLabel}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
      <div
        aria-hidden
        className="flex justify-between text-xs text-foreground/60"
      >
        {axis.map(label => (
          <span key={label}>{label}</span>
        ))}
      </div>
    </div>
  );
}
