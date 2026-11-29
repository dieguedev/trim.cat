import { useFormatter, useTranslations } from 'next-intl';
import { ColumnChart } from '@/components/ui/column-chart';
import type { DailyClicks } from '@/domain/services/stats-service';
import { numberFormat } from '@/lib/utils/number-format';
import { toDate } from '@/features/clicks/dates';

export function DailyClicksChart({ data }: { data: DailyClicks[] }) {
  const t = useTranslations('Clicks.chart');
  const format = useFormatter();
  const shortDate = (day: string) =>
    format.dateTime(toDate(day), { day: 'numeric', month: 'short' });
  const last = data.length - 1;
  const ticks = [0, Math.round(last / 3), Math.round((last * 2) / 3)];

  const items = data.map(({ date, clicks }) => ({
    id: date,
    label: t('day', { date: shortDate(date), count: clicks }),
    value: clicks,
    valueLabel: numberFormat(clicks),
  }));
  const axis = [
    ...ticks
      .filter(index => index < last)
      .map(index => shortDate(data[index].date)),
    t('today'),
  ];

  return (
    <div className="flex flex-col gap-4">
      <ColumnChart items={items} axis={axis} />
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-foreground/70">
        <LegendItem className="bg-main">{t('clicks')}</LegendItem>
        <LegendItem className="bg-foreground">{t('peak')}</LegendItem>
        <LegendItem className="bg-hatch">{t('empty')}</LegendItem>
      </ul>
    </div>
  );
}

function LegendItem({
  className,
  children,
}: {
  className: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-center gap-1.5">
      <span
        aria-hidden
        className={`size-3 rounded-sm border-2 border-border ${className}`}
      />
      {children}
    </li>
  );
}
