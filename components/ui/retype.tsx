'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils/cn';

const DELETE_MS = 45;
const TYPE_MS = 80;
const PAUSE_MS = 350;
const START_HOLD_MS = 1200;
const RESULT_HOLD_MS = 2500;
const FADE_MS = 300;
const VISIBLE_RATIO = 0.6;

export interface RetypeSegment {
  from: string;
  to: string;
  className?: string;
}

interface RetypeProps {
  segments: RetypeSegment[];
  className?: string;
}

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function Retype({ segments, className }: RetypeProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [texts, setTexts] = useState(() => segments.map(s => s.to));
  const [caret, setCaret] = useState<number | null>(null);
  const [faded, setFaded] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || prefersReducedMotion()) return;

    const variants = [segments.map(s => s.from), segments.map(s => s.to)];
    let run = 0;
    setTexts(variants[0]);

    const write = (index: number, text: string) =>
      setTexts(current => current.map((t, i) => (i === index ? text : t)));

    const retype = async (id: number, from: string[], to: string[]) => {
      for (const index of segments.keys()) {
        if (from[index] === to[index]) continue;
        setCaret(index);
        for (let length = from[index].length - 1; length >= 0; length--) {
          await wait(DELETE_MS);
          if (id !== run) return;
          write(index, from[index].slice(0, length));
        }
        await wait(PAUSE_MS);
        for (let length = 1; length <= to[index].length; length++) {
          await wait(TYPE_MS);
          if (id !== run) return;
          write(index, to[index].slice(0, length));
        }
        await wait(PAUSE_MS);
      }
      setCaret(null);
    };

    const loop = async (id: number) => {
      while (id === run) {
        await wait(START_HOLD_MS);
        if (id !== run) return;
        await retype(id, variants[0], variants[1]);
        if (id !== run) return;
        await wait(RESULT_HOLD_MS);
        if (id !== run) return;
        setFaded(true);
        await wait(FADE_MS);
        if (id !== run) return;
        setTexts(variants[0]);
        setFaded(false);
      }
    };

    const stop = () => {
      run++;
      setCaret(null);
      setFaded(false);
      setTexts(variants[0]);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= VISIBLE_RATIO) loop(++run);
        else if (!entry.isIntersecting) stop();
      },
      { threshold: [0, VISIBLE_RATIO] },
    );
    observer.observe(element);

    return () => {
      run++;
      observer.disconnect();
    };
  }, [segments]);

  return (
    <span
      ref={ref}
      style={{ transitionDuration: `${FADE_MS}ms` }}
      className={cn(
        'transition-opacity ease-ui',
        faded && 'opacity-0',
        className,
      )}
    >
      {segments.map((segment, i) => (
        <span key={i} className={segment.className}>
          {texts[i]}
          <span
            aria-hidden="true"
            className={cn(
              'ml-px inline-block h-[1.1em] w-0.5 translate-y-[0.15em] bg-current',
              caret !== i && 'hidden',
            )}
          />
        </span>
      ))}
    </span>
  );
}
