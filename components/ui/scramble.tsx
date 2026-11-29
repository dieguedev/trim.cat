'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils/cn';

const ALPHANUMERIC =
  'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const HOLD_MS = 2200;
const SHUFFLE_MS = 450;
const FRAME_MS = 60;

interface ScrambleProps {
  length: number;
  characters?: string;
  className?: string;
}

function randomText(length: number, characters: string) {
  return Array.from(
    { length },
    () => characters[Math.floor(Math.random() * characters.length)],
  ).join('');
}

export function Scramble({
  length,
  characters = ALPHANUMERIC,
  className,
}: ScrambleProps) {
  const [text, setText] = useState(() => characters.slice(0, length));

  useEffect(() => {
    setText(randomText(length, characters));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let shuffle: ReturnType<typeof setInterval> | undefined;
    const cycle = setInterval(() => {
      const startedAt = Date.now();
      shuffle = setInterval(() => {
        setText(randomText(length, characters));
        if (Date.now() - startedAt >= SHUFFLE_MS) clearInterval(shuffle);
      }, FRAME_MS);
    }, HOLD_MS);

    return () => {
      clearInterval(cycle);
      clearInterval(shuffle);
    };
  }, [length, characters]);

  return <span className={cn('tabular-nums', className)}>{text}</span>;
}
