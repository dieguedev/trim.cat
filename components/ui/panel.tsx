import { cn } from '@/lib/utils/cn';

function Panel({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="panel"
      className={cn(
        'grid rounded-base border-2 border-border bg-secondary-background font-base',
        className,
      )}
      {...props}
    />
  );
}

function PanelSection({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="panel-section"
      className={cn('flex min-w-0 flex-col gap-2 p-6', className)}
      {...props}
    />
  );
}

function PanelTitle({ className, ...props }: React.ComponentProps<'h3'>) {
  return (
    <h3
      data-slot="panel-title"
      className={cn('text-sm font-heading', className)}
      {...props}
    />
  );
}

export { Panel, PanelSection, PanelTitle };
