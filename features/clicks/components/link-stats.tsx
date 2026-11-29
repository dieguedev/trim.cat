import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CornerDownRight } from 'lucide-react';
import { getFormatter, getLocale, getTranslations } from 'next-intl/server';
import { Panel, PanelSection, PanelTitle } from '@/components/ui/panel';
import { StackedBar } from '@/components/ui/stacked-bar';
import {
  getLinkStats,
  STATS_RANGE_DAYS,
} from '@/domain/services/stats-service';
import { numberFormat } from '@/lib/utils/number-format';
import {
  toChartItems,
  toDeviceItems,
  type BreakdownKind,
  type DeviceKey,
} from '@/features/clicks/labels';
import { BreakdownTabs } from '@/features/clicks/components/breakdown-tabs';
import { ClicksAreaChart } from '@/features/clicks/components/clicks-area-chart';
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
  const format = await getFormatter();

  const breakdown = (
    key: BreakdownKey,
    items: Parameters<typeof toChartItems>[0],
    kind: BreakdownKind,
  ) => ({
    key,
    title: t(`breakdowns.${key}`),
    items: toChartItems(items, kind, {
      locale,
      other: t('labels.other'),
      unknown: t(`labels.unknown.${kind}`),
    }),
  });

  const { link, series, total, previousTotal } = stats;
  const devices = toDeviceItems(stats.devices).map(({ device, clicks }) => ({
    id: device,
    label: t(`devices.${device}`),
    value: clicks,
    valueLabel: numberFormat(clicks),
    color: DEVICE_COLORS[device],
  }));

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <Link
          href="/dashboard"
          className="inline-flex w-fit items-center gap-1.5 text-sm text-foreground/70 link-underline hover:text-foreground"
        >
          <ArrowLeft aria-hidden className="size-4" />
          {t('link.back')}
        </Link>
        <h1 className="min-w-0 truncate font-mono text-2xl sm:text-3xl">
          <a
            href={`//${link.address}`}
            target="_blank"
            rel="noopener noreferrer"
            title={link.address}
            className="link-underline"
          >
            {link.address}
          </a>
        </h1>
        <p className="flex min-w-0 items-center gap-1.5 text-foreground/70">
          <CornerDownRight aria-hidden className="size-4 shrink-0" />
          <span className="sr-only">{t('link.destination')}</span>
          <a
            href={link.fullUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={link.fullUrl}
            className="truncate font-mono text-sm link-underline hover:text-foreground"
          >
            {link.fullUrl}
          </a>
        </p>
        <p className="text-sm text-foreground/70">
          {t.rich('link.summary', {
            date: format.dateTime(link.createdAt, { dateStyle: 'long' }),
            clicks: numberFormat(link.clicks),
            count: chunks => <span className="tabular-nums">{chunks}</span>,
          })}
          {' · '}
          {t('rangeNote', { days: STATS_RANGE_DAYS })}
        </p>
      </header>

      <Panel>
        <PanelSection>
          <PanelTitle>{t('clicks')}</PanelTitle>
          <div className="mb-2 flex flex-wrap items-center gap-3">
            <span className="font-heading text-4xl tabular-nums">
              {numberFormat(total)}
            </span>
            <TrendBadge current={total} previous={previousTotal} />
          </div>
          <ClicksAreaChart data={series} />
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
              breakdown('countries', stats.countries, 'country'),
              breakdown('cities', stats.cities, 'city'),
            ]}
          />
        </PanelSection>
        <PanelSection className="gap-3 border-t-2 border-border lg:border-t-0 lg:border-l-2">
          <PanelTitle>{t('breakdowns.how')}</PanelTitle>
          <BreakdownTabs
            breakdowns={[
              breakdown('referrers', stats.referrers, 'referrer'),
              breakdown('browsers', stats.browsers, 'browser'),
              breakdown('os', stats.os, 'os'),
            ]}
          />
        </PanelSection>
      </Panel>
    </div>
  );
}
