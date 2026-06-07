import type { ReactNode } from 'react';

interface StatusPillProps {
  tone?: 'neutral' | 'info' | 'good' | 'warn' | 'risk';
  children: ReactNode;
}

const tones: Record<NonNullable<StatusPillProps['tone']>, string> = {
  neutral: 'border-[var(--border)] bg-[rgba(15,23,36,0.78)] text-[var(--text-muted)]',
  info: 'border-sky-400/30 bg-sky-400/12 text-sky-200',
  good: 'border-emerald-400/30 bg-emerald-400/12 text-emerald-200',
  warn: 'border-amber-400/30 bg-amber-400/12 text-amber-200',
  risk: 'border-rose-400/30 bg-rose-400/12 text-rose-200'
};

export default function StatusPill({ tone = 'neutral', children }: StatusPillProps) {
  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
