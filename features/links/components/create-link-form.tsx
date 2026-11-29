'use client';

import { useActionState, useState } from 'react';
import { ArrowRight, Check, ExternalLink } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Scramble } from '@/components/ui/scramble';
import {
  createLink,
  type CreateLinkResult,
} from '@/features/links/actions/create-link';
import { CopyLinkButton } from '@/features/links/components/copy-link-button';
import { useLinkErrorMessage } from '@/features/links/link-errors';
import { parseDestination } from '@/domain/links/destination';
import { parseAlias } from '@/domain/links/alias';
import type { LinkDomain, LinkSummary } from '@/domain/links/link-service';
import { cn } from '@/lib/utils/cn';

const ADDRESS_TEXT = 'font-mono text-xl sm:text-2xl';

const GENERATED_ALIAS_LENGTH = 5;

export function CreateLinkForm({ domains }: { domains: LinkDomain[] }) {
  const t = useTranslations('Links.create');
  const [domainId, setDomainId] = useState(domains[0]?.id);
  const [dismissed, setDismissed] = useState<LinkSummary | null>(null);
  const domain = domains.find(({ id }) => id === domainId);
  const errorMessage = useLinkErrorMessage();
  const [state, formAction, isPending] = useActionState<
    CreateLinkResult,
    FormData
  >(
    async (_prevState, formData) => {
      const destination = parseDestination(formData.get('url'));
      if (destination.status === 'invalid')
        return { status: 'error', error: destination.error };
      const slug = formData.get('slug')?.toString().trim();
      if (slug) {
        const alias = parseAlias(slug);
        if (alias.status === 'invalid')
          return { status: 'error', error: alias.error };
      }
      return await createLink(formData);
    },
    { status: 'idle' },
  );

  const created =
    state.status === 'success' && state.link !== dismissed ? state.link : null;

  return (
    <section aria-labelledby="create-heading" className="flex flex-col gap-4">
      <h2 id="create-heading" className="text-2xl">
        {t('title')}
      </h2>

      <form
        action={formAction}
        className="overflow-hidden rounded-base border-2 border-border bg-secondary-background shadow-shadow"
      >
        <label className="flex flex-col gap-1 border-b-2 border-border px-5 py-4 transition-colors has-disabled:cursor-not-allowed has-disabled:bg-foreground/5 sm:flex-row sm:items-center sm:gap-4">
          <span className="shrink-0 text-sm font-heading">{t('url')}</span>
          {created ? (
            <input
              key="created"
              value={created.fullUrl}
              title={created.fullUrl}
              readOnly
              disabled
              className="min-w-0 flex-1 truncate bg-transparent font-mono text-base text-foreground/50 outline-none sm:text-lg"
            />
          ) : (
            <input
              key="url"
              name="url"
              placeholder={t('urlPlaceholder')}
              type="text"
              inputMode="url"
              autoComplete="url"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              disabled={isPending}
              className="min-w-0 flex-1 bg-transparent font-mono text-base outline-none placeholder:text-foreground/40 disabled:text-foreground/50 sm:text-lg"
            />
          )}
        </label>

        <div className="flex min-h-20 flex-wrap items-center gap-3 px-5 py-4">
          {created ? (
            <CreatedAddress
              link={created}
              onAnother={() => setDismissed(created)}
            />
          ) : (
            <>
              <div
                className={cn('flex min-w-0 flex-1 items-center', ADDRESS_TEXT)}
              >
                <DomainPicker
                  domains={domains}
                  domainId={domainId}
                  onChange={setDomainId}
                  disabled={isPending}
                />
                <span
                  aria-hidden
                  className={cn(
                    'px-2',
                    !domain?.choosesAlias && 'text-foreground/40',
                  )}
                >
                  /
                </span>
                {domain?.choosesAlias ? (
                  <input
                    name="slug"
                    aria-label={t('alias')}
                    placeholder={t('aliasPlaceholder')}
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    disabled={isPending}
                    className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-foreground/30 disabled:text-foreground/50"
                  />
                ) : (
                  <span className="text-foreground/40">
                    <span aria-hidden>
                      <Scramble length={GENERATED_ALIAS_LENGTH} />
                    </span>
                    <span className="sr-only">{t('aliasGenerated')}</span>
                  </span>
                )}
              </div>
              <Button
                type="submit"
                size="lg"
                disabled={isPending}
                className="w-full px-6 sm:w-auto"
              >
                {isPending ? t('pending') : t('submit')}
                {!isPending && <ArrowRight aria-hidden />}
              </Button>
            </>
          )}
        </div>
      </form>

      <p aria-live="polite" className="text-sm text-red-500 empty:hidden">
        {state.status === 'error' ? errorMessage(state.error) : ''}
      </p>
    </section>
  );
}

interface DomainPickerProps {
  domains: LinkDomain[];
  domainId: number | undefined;
  onChange: (id: number) => void;
  disabled: boolean;
}

function DomainPicker({
  domains,
  domainId,
  onChange,
  disabled,
}: DomainPickerProps) {
  const t = useTranslations('Links.create');
  const host = domains.find(({ id }) => id === domainId)?.host;

  if (domains.length < 2) return <span className="shrink-0">{host}</span>;

  const items = domains.map(domain => ({
    value: String(domain.id),
    label: domain.host,
  }));

  return (
    <Select
      name="domainId"
      value={String(domainId)}
      onValueChange={value => onChange(Number(value))}
      items={items}
      disabled={disabled}
    >
      <SelectTrigger
        aria-label={t('domain')}
        className={cn('h-auto w-auto shrink-0 py-1', ADDRESS_TEXT)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="start">
        {items.map(item => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

interface CreatedAddressProps {
  link: LinkSummary;
  onAnother: () => void;
}

function CreatedAddress({ link, onAnother }: CreatedAddressProps) {
  const t = useTranslations('Links.create');

  return (
    <>
      <p
        aria-live="polite"
        className={cn('flex min-w-0 flex-1 items-center gap-3', ADDRESS_TEXT)}
      >
        <Check
          aria-hidden
          className="size-6 shrink-0 motion-safe:animate-pop-in"
        />
        <span className="sr-only">{t('result')}</span>
        <span className="truncate" title={link.address}>
          {link.address}
        </span>
      </p>
      <div className="flex w-full gap-2 sm:w-auto">
        <CopyLinkButton address={link.address} />
        <Button size="icon" variant="neutral" asChild>
          <a
            href={`//${link.address}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('open', { address: link.address })}
          >
            <ExternalLink />
          </a>
        </Button>
        <Button
          type="button"
          variant="neutral"
          onClick={onAnother}
          className="flex-1 sm:flex-none"
        >
          {t('another')}
        </Button>
      </div>
    </>
  );
}
