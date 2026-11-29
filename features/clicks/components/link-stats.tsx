import { notFound } from 'next/navigation';
import { getLocale, getTranslations } from 'next-intl/server';
import { Panel, PanelSection, PanelTitle } from '@/components/ui/panel';
import { StackedBar } from '@/components/ui/stacked-bar';
import { getLinkStats } from '@/domain/services/stats-service';
import { numberFormat } from '@/lib/utils/number-format';
import {
  toChartItems,
  toDeviceItems,
  type BreakdownKind,
  type DeviceKey,
} from '@/features/clicks/labels';
import { BreakdownTabs } from '@/features/clicks/components/breakdown-tabs';
import { DailyClicksChart } from '@/features/clicks/components/daily-clicks-chart';
import { TrendBadge } from '@/features/clicks/components/trend-badge';

const DEVICE_COLORS: Record<DeviceKey, string> = {
  mobile: 'var(--chart-1)',
  desktop: 'var(--chart-5)',
  tablet: 'var(--chart-3)',
  other: 'var(--chart-4)',
};

type BreakdownKey = 'countries' | 'cities' | 'referrers' | 'browsers' | 'os';

interface LinkStatsProps {
  id: number;
  userId: string;
}

export async function LinkStats({ id, userId }: LinkStatsProps) {
  const stats = await getLinkStats({ id, userId });
  if (!stats) notFound();

  const t = await getTranslations('Clicks');
  const locale = await getLocale();

  const breakdown = (
    key: BreakdownKey,
    color: string,
    items: Parameters<typeof toChartItems>[0],
    kind: BreakdownKind,
  ) => ({
    key,
    title: t(`breakdowns.${key}`),
    color,
    items: toChartItems(items, kind, {
      locale,
      other: t('labels.other'),
      unknown: t(`labels.unknown.${kind}`),
    }),
  });

  const { series, total, previousTotal } = stats;
  const devices = toDeviceItems(stats.devices).map(({ device, clicks }) => ({
    id: device,
    label: t(`devices.${device}`),
    value: clicks,
    valueLabel: numberFormat(clicks),
    color: DEVICE_COLORS[device],
  }));

  return (
    <div className="flex flex-col gap-8">
      <Panel>
        <PanelSection>
          <PanelTitle>{t('clicks')}</PanelTitle>
          <div className="mb-2 flex flex-wrap items-center gap-3">
            <span className="font-heading text-4xl tabular-nums">
              {numberFormat(total)}
            </span>
            <TrendBadge current={total} previous={previousTotal} />
          </div>
          <DailyClicksChart data={series} />
        </PanelSection>
        <PanelSection className="border-t-2 border-border">
          <PanelTitle>{t('breakdowns.devices')}</PanelTitle>
          {devices.length === 0 ? (
            <p className="text-sm text-foreground/70">{t('noData')}</p>
          ) : (
            <StackedBar items={devices} />
          )}
        </PanelSection>
      </Panel>

      <Panel className="lg:grid-cols-2">
        <PanelSection className="gap-3">
          <PanelTitle>{t('breakdowns.where')}</PanelTitle>
          <BreakdownTabs
            breakdowns={[
              breakdown(
                'countries',
                'var(--chart-2)',
                stats.countries,
                'country',
              ),
              breakdown('cities', 'var(--chart-5)', stats.cities, 'city'),
            ]}
          />
        </PanelSection>
        <PanelSection className="gap-3 border-t-2 border-border lg:border-t-0 lg:border-l-2">
          <PanelTitle>{t('breakdowns.how')}</PanelTitle>
          <BreakdownTabs
            breakdowns={[
              breakdown(
                'referrers',
                'var(--chart-3)',
                stats.referrers,
                'referrer',
              ),
              breakdown(
                'browsers',
                'var(--chart-4)',
                stats.browsers,
                'browser',
              ),
              breakdown('os', 'var(--chart-1)', stats.os, 'os'),
            ]}
          />
        </PanelSection>
      </Panel>
    </div>
  );
}
