import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CornerDownRight, ExternalLink } from 'lucide-react';
import { getFormatter, getTranslations } from 'next-intl/server';
import { Button } from '@/components/ui/button';
import { findLinkForUser } from '@/domain/links/link-service';
import { numberFormat } from '@/lib/utils/number-format';
import { CopyLinkButton } from '@/features/links/components/copy-link-button';
import { EditLinkDialog } from '@/features/links/components/edit-link-dialog';
import { DeleteLinkDialog } from '@/features/links/components/delete-link-dialog';

interface LinkHeaderProps {
  id: number;
  userId: string;
}

export async function LinkHeader({ id, userId }: LinkHeaderProps) {
  const link = await findLinkForUser(id, userId);
  if (!link) notFound();

  const t = await getTranslations('Links');
  const format = await getFormatter();
  const facts = [
    {
      label: t('detail.created'),
      value: format.dateTime(link.createdAt, { dateStyle: 'medium' }),
    },
    { label: t('detail.totalClicks'), value: numberFormat(link.clicks) },
  ];

  return (
    <header className="flex flex-col gap-4">
      <Link
        href="/dashboard"
        className="inline-flex w-fit items-center gap-1.5 text-sm text-foreground/70 link-underline hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-4" />
        {t('detail.back')}
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <h1 className="min-w-0 truncate font-mono text-2xl font-base sm:text-4xl">
            {link.address}
          </h1>
          <p className="flex min-w-0 items-center gap-1.5 text-foreground/70">
            <CornerDownRight aria-hidden className="size-4 shrink-0" />
            <span className="sr-only">{t('detail.destination')}</span>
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
        </div>

        <div className="flex shrink-0 gap-2">
          <CopyLinkButton address={link.address} className="size-9" />
          <Button size="icon" variant="neutral" className="size-9" asChild>
            <a
              href={`//${link.address}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('create.open', { address: link.address })}
              title={t('create.open', { address: link.address })}
            >
              <ExternalLink />
            </a>
          </Button>
          <EditLinkDialog link={link} />
          <DeleteLinkDialog link={link} redirectTo="/dashboard" />
        </div>
      </div>

      <dl className="flex flex-wrap gap-x-8 gap-y-3">
        {facts.map(({ label, value }) => (
          <div key={label} className="flex flex-col gap-0.5">
            <dt className="text-sm text-foreground/70">{label}</dt>
            <dd className="font-heading text-lg tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </header>
  );
}
