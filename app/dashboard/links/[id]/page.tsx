import { auth } from '@/lib/auth/auth';
import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { LinkStats } from '@/features/clicks/components/link-stats';
import { LinkHeader } from '@/features/links/components/link-header';

interface LinkStatsPageProps {
  params: Promise<{ id: string }>;
}

export default async function LinkStatsPage({ params }: LinkStatsPageProps) {
  const { id } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect('/');

  const linkId = Number(id);
  if (!Number.isInteger(linkId) || linkId <= 0) notFound();

  return (
    <div className="container mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10">
      <LinkHeader id={linkId} userId={session.user.id} />
      <LinkStats id={linkId} userId={session.user.id} />
    </div>
  );
}
