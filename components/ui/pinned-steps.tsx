'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

const HEADER_OFFSET = 64;

export interface PinnedStep {
  key: string;
  marker: ReactNode;
  visual: ReactNode;
  body: ReactNode;
}

interface PinnedStepsProps {
  header: ReactNode;
  steps: PinnedStep[];
  stageClassName?: string;
}

function useActiveStep(count: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const element = ref.current;
      if (!element) return;
      const { top, height } = element.getBoundingClientRect();
      const travel = height - (window.innerHeight - HEADER_OFFSET);
      if (travel <= 0) return;
      const progress = (HEADER_OFFSET - top) / travel;
      const index = Math.floor(progress * count);
      setActive(Math.min(count - 1, Math.max(0, index)));
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [count]);

  return { ref, active };
}

export function PinnedSteps({
  header,
  steps,
  stageClassName,
}: PinnedStepsProps) {
  const { ref, active } = useActiveStep(steps.length);

  return (
    <div ref={ref} className="pinned:h-[calc(300svh-4rem)]">
      <div className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-6xl flex-col justify-center gap-12 px-4 py-20 md:gap-16 pinned:sticky pinned:top-16 pinned:h-[calc(100svh-4rem)] pinned:gap-10 pinned:py-10">
        {header}

        <div className="pinned:grid pinned:grid-cols-2 pinned:gap-8">
          <ol className="flex max-w-2xl flex-col pinned:max-w-none pinned:gap-4">
            {steps.map((step, i) => (
              <li
                key={step.key}
                data-active={i === active}
                className="grid min-w-0 grid-cols-[auto_1fr] gap-x-5 pinned:items-center pinned:rounded-base pinned:border-2 pinned:border-border pinned:bg-secondary-background pinned:px-6 pinned:py-5 pinned:shadow-shadow pinned:transition-[translate,box-shadow,opacity] pinned:duration-300 pinned:ease-ui pinned:data-[active=false]:translate-x-boxShadowX pinned:data-[active=false]:translate-y-boxShadowY pinned:data-[active=false]:opacity-60 pinned:data-[active=false]:shadow-none"
              >
                <div className="flex flex-col items-center">
                  {step.marker}
                  {i < steps.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="w-0.5 flex-1 bg-border pinned:hidden"
                    />
                  )}
                </div>
                <div
                  className={cn(
                    'flex min-w-0 flex-col gap-5 pinned:pb-0',
                    i < steps.length - 1 && 'pb-12',
                  )}
                >
                  {step.body}
                  <div aria-hidden="true" className="pinned:hidden">
                    {step.visual}
                  </div>
                </div>
              </li>
            ))}
          </ol>

          <div
            aria-hidden="true"
            className={cn(
              'relative hidden overflow-hidden rounded-base border-2 border-border bg-secondary-background shadow-shadow pinned:block',
              stageClassName,
            )}
          >
            {steps.map((step, i) => (
              <div
                key={step.key}
                className={cn(
                  'absolute inset-0 flex items-center px-8 transition-[opacity,scale] duration-500 ease-ui',
                  i === active ? 'scale-100 opacity-100' : 'scale-95 opacity-0',
                )}
              >
                <div className="w-full">{step.visual}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
