import { ChartColumn, Globe, LockKeyhole } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { HighlightedText } from '@/components/ui/highlighted-text';
import { Retype } from '@/components/ui/retype';
import { SYSTEM_DOMAIN_HOST } from '@/lib/site';

const ALIAS_CLASS = 'font-bold text-main';

const GENERATED_ALIAS = 'x7Kp2';

const POINTS = [
  { key: 'root', Icon: Globe },
  { key: 'yours', Icon: LockKeyhole },
  { key: 'panel', Icon: ChartColumn },
] as const;

export function OwnDomain() {
  const t = useTranslations('OwnDomain');

  return (
    <section
      id="dominio-propio"
      aria-labelledby="dominio-propio-title"
      className="border-b-2 border-border bg-secondary-background"
    >
      <div className="mx-auto grid min-h-[calc(100svh-4rem)] w-full max-w-6xl content-center items-center gap-12 px-4 py-20 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col gap-4">
          <span className="w-fit rounded-base border-2 border-border bg-main px-3 py-1 text-sm font-bold uppercase tracking-wide">
            {t('badge')}
          </span>
          <h2
            id="dominio-propio-title"
            className="text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl"
          >
            {t.rich('title', {
              highlight: chunks => <HighlightedText>{chunks}</HighlightedText>,
            })}
          </h2>
          <p className="max-w-2xl text-base sm:text-xl">{t('intro')}</p>
        </div>

        <div className="flex min-w-0 flex-col gap-8">
          <div
            aria-hidden="true"
            className="flex min-h-20 items-center rounded-base border-2 border-border bg-secondary-background px-5 py-3 font-mono text-lg shadow-shadow sm:min-h-24 sm:px-6 sm:text-2xl"
          >
            <Retype
              className="truncate"
              segments={[
                { from: SYSTEM_DOMAIN_HOST, to: t('exampleDomain') },
                { from: '/', to: '/' },
                {
                  from: GENERATED_ALIAS,
                  to: t('exampleAlias'),
                  className: ALIAS_CLASS,
                },
              ]}
            />
          </div>

          <ul className="flex flex-col gap-6">
            {POINTS.map(({ key, Icon }) => (
              <li key={key} className="flex gap-4">
                <span
                  aria-hidden="true"
                  className="grid size-11 shrink-0 place-items-center rounded-base border-2 border-border bg-main"
                >
                  <Icon className="size-5" />
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-xl font-bold tracking-tight">
                    {t(`points.${key}.title`)}
                  </h3>
                  <p className="text-base">{t(`points.${key}.text`)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
