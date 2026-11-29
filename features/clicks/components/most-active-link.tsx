import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { getMostActiveLink } from '@/domain/services/stats-service';

export async function MostActiveLink({ userId }: { userId: string }) {
  const [link, t] = await Promise.all([
    getMostActiveLink({ userId }),
    getTranslations('Clicks.highlight'),
  ]);

  return (
    <p className="text-foreground/70">
      {link
        ? t.rich('mostActive', {
            link: () => (
              <Link
                href={`/dashboard/links/${link.id}`}
                className="font-mono text-foreground link-underline"
              >
                {link.address}
              </Link>
            ),
          })
        : t('none')}
    </p>
  );
}
