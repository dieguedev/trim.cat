import { getFormatter, getTranslations } from 'next-intl/server';
import { BarList } from '@/components/ui/bar-list';
import { Panel, PanelSection, PanelTitle } from '@/components/ui/panel';
import { StatTile } from '@/components/ui/stat-tile';
import {
  getClicksOverview,
  STATS_RANGE_DAYS,
} from '@/domain/services/stats-service';
import { numberFormat } from '@/lib/utils/number-format';
import { DailyClicksChart } from '@/features/clicks/components/daily-clicks-chart';
import { TrendBadge } from '@/features/clicks/components/trend-badge';
import { toDate } from '@/features/clicks/dates';

interface ClicksOverviewProps {
  userId: string;
}

export async function ClicksOverview({ userId }: ClicksOverviewProps) {
  const overview = await getClicksOverview({ userId });
  const { series, total, previousTotal, topLinks } = overview;

  if (total === 0 && previousTotal === 0) return null;

  const t = await getTranslations('Clicks');
  const format = await getFormatter();
  const today = series.at(-1)?.clicks ?? 0;
  const yesterday = series.at(-2)?.clicks ?? 0;
  const peak = series.reduce(
    (best, day) => (day.clicks > best.clicks ? day : best),
    { date: '', clicks: 0 },
  );

  return (
    <section
      aria-labelledby="overview-heading"
      className="grid grid-cols-2 gap-4 lg:grid-cols-12"
    >
      <h2 id="overview-heading" className="sr-only">
        {t('range', { days: STATS_RANGE_DAYS })}
      </h2>

      <StatTile
        highlighted
        className="col-span-2 sm:col-span-1 lg:col-span-3"
        label={t('kpi.total', { days: STATS_RANGE_DAYS })}
        value={numberFormat(total)}
        note={<TrendBadge current={total} previous={previousTotal} />}
      />
      <StatTile
        className="col-span-2 sm:col-span-1 lg:col-span-3"
        label={t('kpi.today')}
        value={numberFormat(today)}
        note={t('kpi.yesterday', { count: numberFormat(yesterday) })}
      />
      <StatTile
        className="lg:col-span-3"
        label={t('kpi.links')}
        value={numberFormat(overview.linkCount)}
        note={t('kpi.linksWithClicks', {
          count: overview.linksWithClicks,
          days: STATS_RANGE_DAYS,
        })}
      />
      <StatTile
        className="lg:col-span-3"
        label={t('kpi.peak')}
        value={numberFormat(peak.clicks)}
        note={
          peak.date &&
          format.dateTime(toDate(peak.date), {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          })
        }
      />

      <Panel className="col-span-2 lg:col-span-12 lg:grid-cols-[2fr_1fr]">
        <PanelSection className="gap-4">
          <PanelTitle>{t('chart.title')}</PanelTitle>
          <DailyClicksChart data={series} />
        </PanelSection>

        <PanelSection className="gap-4 border-t-2 border-border lg:border-t-0 lg:border-l-2">
          <PanelTitle>{t('overview.topLinks')}</PanelTitle>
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
        </PanelSection>
      </Panel>
    </section>
  );
}
