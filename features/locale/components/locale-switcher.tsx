'use client';

import { useTranslations } from 'next-intl';
import { Languages } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { LOCALES } from '@/lib/i18n/locale';
import { useChangeLocale } from '@/features/locale/hooks/use-change-locale';

export function LocaleSwitcher() {
  const t = useTranslations('LocaleSwitcher');
  const { locale, isPending, changeLocale } = useChangeLocale();
  const items = LOCALES.map(option => ({ value: option, label: t(option) }));

  return (
    <Select
      value={locale}
      onValueChange={value => value && changeLocale(value)}
      items={items}
      disabled={isPending}
    >
      <SelectTrigger aria-label={t('label')} className="h-11 w-auto">
        <Languages aria-hidden />
        <SelectValue />
      </SelectTrigger>
      <SelectContent side="top" align="end">
        {items.map(item => (
          <SelectItem key={item.value} value={item.value} lang={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
