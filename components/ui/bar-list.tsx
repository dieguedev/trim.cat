import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export interface BarListItem {
  id: string | number;
  label: React.ReactNode;
  value: number;
  valueLabel: string;
  href?: string;
  title?: string;
}

interface BarListProps {
  items: BarListItem[];
  ranked?: boolean;
  color?: string;
  className?: string;
}

export function BarList({
  items,
  ranked = false,
  color = 'var(--main)',
  className,
}: BarListProps) {
  const max = Math.max(...items.map(item => item.value), 1);

  return (
    <ol className={cn('flex flex-col gap-1', className)}>
      {items.map((item, index) => (
        <li key={item.id}>
          <BarRow
            item={item}
            rank={ranked ? index + 1 : undefined}
            share={item.value / max}
            color={color}
          />
        </li>
      ))}
    </ol>
  );
}

interface BarRowProps {
  item: BarListItem;
  rank?: number;
  share: number;
  color: string;
}

function BarRow({ item, rank, share, color }: BarRowProps) {
  const content = (
    <>
      <span
        aria-hidden
        style={{ width: `${share * 100}%`, backgroundColor: color }}
        className="absolute inset-y-0 left-0 -z-10 min-w-2 rounded-lg border-2 border-border"
      />
      {rank !== undefined && (
        <span className="w-4 shrink-0 text-foreground/50 tabular-nums">
          {rank}
        </span>
      )}
      <span className="min-w-0 flex-1 truncate" title={item.title}>
        {item.label}
      </span>
      <span className="font-heading tabular-nums">{item.valueLabel}</span>
    </>
  );

  const rowClass =
    'group relative isolate flex min-h-11 items-center gap-3 rounded-lg py-1.5 pl-3';

  if (!item.href) return <div className={cn(rowClass, 'pr-3')}>{content}</div>;

  return (
    <Link
      href={item.href}
      className={cn(
        rowClass,
        'pr-1.5 focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 focus-visible:outline-hidden',
      )}
    >
      {content}
      <span
        aria-hidden
        className="grid size-7 shrink-0 place-items-center rounded-lg border-2 border-border bg-secondary-background shadow-[2px_2px_0_0_var(--border)] transition-[translate,box-shadow] duration-150 ease-ui group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:shadow-none"
      >
        <ArrowRight className="size-3.5" />
      </span>
    </Link>
  );
}
