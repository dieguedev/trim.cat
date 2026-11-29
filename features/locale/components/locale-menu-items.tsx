'use client';

import { useTranslations } from 'next-intl';
import {
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@/components/ui/dropdown-menu';
import { LOCALES } from '@/lib/i18n/locale';
import { useChangeLocale } from '@/features/locale/hooks/use-change-locale';

export function LocaleMenuItems() {
  const t = useTranslations('LocaleSwitcher');
  const { locale, isPending, changeLocale } = useChangeLocale();

  return (
    <>
      <DropdownMenuLabel>{t('label')}</DropdownMenuLabel>
      <DropdownMenuRadioGroup value={locale} onValueChange={changeLocale}>
        {LOCALES.map(option => (
          <DropdownMenuRadioItem
            key={option}
            value={option}
            lang={option}
            disabled={isPending}
            onSelect={event => event.preventDefault()}
          >
            {t(option)}
          </DropdownMenuRadioItem>
        ))}
      </DropdownMenuRadioGroup>
    </>
  );
}
