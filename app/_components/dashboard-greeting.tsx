import { getTranslations } from 'next-intl/server';
import { MostActiveLink } from '@/features/clicks/components/most-active-link';

interface DashboardGreetingProps {
  userId: string;
  username: string;
}

export async function DashboardGreeting({
  userId,
  username,
}: DashboardGreetingProps) {
  const t = await getTranslations('Dashboard');

  return (
    <header className="flex flex-col gap-1">
      <h1 className="min-w-0 truncate text-3xl sm:text-4xl">
        {t('greeting', { name: username })}
      </h1>
      <MostActiveLink userId={userId} />
    </header>
  );
}
