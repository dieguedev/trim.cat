import { headers } from 'next/headers';
import { getTranslations } from 'next-intl/server';
import StarWithStroke from '@/components/ui/star-with-stroke';
import { auth } from '@/lib/auth/auth';
import { ClosingCtaButton } from '@/app/_components/closing-cta-button';

export async function ClosingCta() {
  const session = await auth.api.getSession({ headers: await headers() });
  const isLoggedIn = !!session;
  const t = await getTranslations(
    isLoggedIn ? 'ClosingCta.loggedIn' : 'ClosingCta.loggedOut',
  );

  return (
    <section
      aria-labelledby="cierre-title"
      className="bg-background px-4"
    >
      <div className="relative z-10 mx-auto -mb-10 w-full max-w-6xl rounded-base border-2 border-border bg-main md:-mb-12">
        <StarWithStroke
          starNumber={16}
          size={120}
          color="var(--secondary-background)"
          aria-hidden
          className="absolute top-0 left-1/2 size-[clamp(64px,calc(43px_+_5.33vw),120px)] -translate-x-1/2 -translate-y-1/2 motion-safe:animate-star-spin"
        />
        <div className="relative flex flex-col items-center gap-6 px-4 py-20 text-center md:py-28">
          <h2
            id="cierre-title"
            className="text-4xl font-bold leading-[1.1] tracking-tight text-main-foreground sm:text-5xl lg:text-7xl"
          >
            {t('title')}
          </h2>
          <p className="max-w-xl text-base text-main-foreground sm:text-xl">
            {t('text')}
          </p>
          <ClosingCtaButton isLoggedIn={isLoggedIn} label={t('button')} />
        </div>
      </div>
    </section>
  );
}
