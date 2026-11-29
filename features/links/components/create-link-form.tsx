'use client';

import { useActionState, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import {
  createLink,
  type CreateLinkResult,
} from '@/features/links/actions/create-link';
import { CopyUrlButton } from '@/features/links/components/copy-url-button';
import { useLinkErrorMessage } from '@/features/links/link-errors';
import { parseDestination } from '@/domain/links/destination';
import { parseAlias } from '@/domain/links/alias';
import type { LinkDomain } from '@/domain/links/link-service';

export function CreateLinkForm({ domains }: { domains: LinkDomain[] }) {
  const t = useTranslations('Links');
  const [domainId, setDomainId] = useState(domains[0]?.id);
  const choosesAlias =
    domains.find(domain => domain.id === domainId)?.choosesAlias ?? false;
  const domainItems = domains.map(domain => ({
    value: String(domain.id),
    label: domain.host,
  }));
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

  const address = state.status === 'success' ? state.link.address : null;

  return (
    <Card variant="secondary" className="w-full">
      <CardHeader>
        <CardTitle>{t('create.title')}</CardTitle>
        <CardDescription>{t('create.description')}</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="url">{t('create.url')}</Label>
            <Input
              id="url"
              name="url"
              placeholder="https://example.com/very/long/url"
              type="text"
              inputMode="url"
              autoComplete="url"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              disabled={isPending}
            />
          </div>

          {domains.length > 1 && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="domainId">{t('create.domain')}</Label>
              <Select
                name="domainId"
                value={String(domainId)}
                onValueChange={value => setDomainId(Number(value))}
                items={domainItems}
                disabled={isPending}
              >
                <SelectTrigger id="domainId">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {domainItems.map(item => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {choosesAlias && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="slug">{t('create.alias')}</Label>
              <Input
                id="slug"
                name="slug"
                placeholder={t('create.aliasPlaceholder')}
                disabled={isPending}
              />
            </div>
          )}

          {state.status === 'error' && (
            <p className="text-sm text-red-500">{errorMessage(state.error)}</p>
          )}

          <Button type="submit" disabled={isPending}>
            {isPending ? t('create.pending') : t('create.submit')}
          </Button>
        </form>

        {address && <CopyUrlButton address={address} />}
      </CardContent>
    </Card>
  );
}
