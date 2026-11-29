import { useTranslations } from 'next-intl';
import { BarList } from '@/components/ui/bar-list';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { numberFormat } from '@/lib/utils/number-format';
import type { ChartItem } from '@/features/clicks/labels';

export interface Breakdown {
  key: string;
  title: string;
  items: ChartItem[];
  color: string;
}

export function BreakdownTabs({ breakdowns }: { breakdowns: Breakdown[] }) {
  const t = useTranslations('Clicks');

  return (
    <Tabs defaultValue={breakdowns[0]?.key}>
      <TabsList className="h-auto max-w-full flex-wrap justify-start">
        {breakdowns.map(({ key, title }) => (
          <TabsTrigger key={key} value={key}>
            {title}
          </TabsTrigger>
        ))}
      </TabsList>
      {breakdowns.map(({ key, items, color }) => (
        <TabsContent key={key} value={key} className="mt-4">
          {items.length === 0 ? (
            <p className="py-8 text-center text-sm text-foreground/70">
              {t('noData')}
            </p>
          ) : (
            <BarList
              color={color}
              items={items.map((item, index) => ({
                id: `${index}-${item.label}`,
                label: item.label,
                title: item.label,
                value: item.clicks,
                valueLabel: numberFormat(item.clicks),
              }))}
            />
          )}
        </TabsContent>
      ))}
    </Tabs>
  );
}
