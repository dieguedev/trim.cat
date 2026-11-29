import { getTranslations } from 'next-intl/server';
import { BarList } from '@/components/ui/bar-list';
import {
  getClicksOverview,
  STATS_RANGE_DAYS,
} from '@/domain/services/stats-service';
import { numberFormat } from '@/lib/utils/number-format';
import { ClicksAreaChart } from '@/features/clicks/components/clicks-area-chart';
import { TrendBadge } from '@/features/clicks/components/trend-badge';

interface ClicksOverviewProps {
  userId: string;
}

export async function ClicksOverview({ userId }: ClicksOverviewProps) {
  const { series, total, previousTotal, topLinks } = await getClicksOverview({
    userId,
  });

  if (total === 0 && previousTotal === 0) return null;

  const t = await getTranslations('Clicks');

  return (
    <section aria-labelledby="overview-heading" className="flex flex-col gap-4">
      <h2 id="overview-heading" className="text-2xl">
        {t('range', { days: STATS_RANGE_DAYS })}
      </h2>

      <div className="grid rounded-base border-2 border-border bg-secondary-background lg:grid-cols-[1.7fr_1fr]">
        <div className="flex min-w-0 flex-col gap-2 p-6">
          <h3 className="text-sm font-heading">{t('clicks')}</h3>
          <div className="mb-2 flex flex-wrap items-center gap-3">
            <span className="font-heading text-4xl tabular-nums">
              {numberFormat(total)}
            </span>
            <TrendBadge current={total} previous={previousTotal} />
          </div>
          <ClicksAreaChart data={series} />
        </div>

        <div className="flex min-w-0 flex-col gap-2 border-t-2 border-border p-6 lg:border-t-0 lg:border-l-2">
          <h3 className="text-sm font-heading">{t('overview.topLinks')}</h3>
          {topLinks.length === 0 ? (
            <p className="py-8 text-center text-sm text-foreground/70">
              {t('noData')}
            </p>
          ) : (
            <BarList
              ranked
              items={topLinks.map(link => ({
                id: link.id,
                label: <span className="font-mono">{link.slug}</span>,
                title: link.address,
                value: link.clicks,
                valueLabel: numberFormat(link.clicks),
                href: `/dashboard/links/${link.id}`,
              }))}
            />
          )}
        </div>
      </div>
    </section>
  );
}
