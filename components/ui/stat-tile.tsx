import { cn } from '@/lib/utils/cn';

interface StatTileProps {
  label: string;
  value: React.ReactNode;
  note?: React.ReactNode;
  highlighted?: boolean;
  className?: string;
}

export function StatTile({
  label,
  value,
  note,
  highlighted = false,
  className,
}: StatTileProps) {
  return (
    <div
      className={cn(
        'flex min-w-0 flex-col gap-1 rounded-base border-2 border-border p-5',
        highlighted
          ? 'bg-main text-main-foreground'
          : 'bg-secondary-background',
        className,
      )}
    >
      <h3 className="text-sm font-heading">{label}</h3>
      <p className="truncate font-heading text-3xl tabular-nums sm:text-4xl">
        {value}
      </p>
      {note && (
        <div
          className={cn(
            'flex min-w-0 flex-wrap items-center gap-1.5 text-sm',
            highlighted ? 'text-main-foreground/80' : 'text-foreground/70',
          )}
        >
          {note}
        </div>
      )}
    </div>
  );
}
