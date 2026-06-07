import type { ReactNode } from 'react';

interface PanelProps {
  eyebrow?: string;
  title: string;
  detail?: string;
  children: ReactNode;
}

export default function Panel(props: PanelProps) {
  return (
    <section className="rounded-[1.75rem] border border-[var(--border)] bg-[var(--bg-panel)] p-6 shadow-2xl shadow-black/20 backdrop-blur">
      {props.eyebrow ? (
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-[var(--accent)]">
          {props.eyebrow}
        </p>
      ) : null}
      <div className={props.eyebrow ? 'mt-3' : ''}>
        <h2 className="text-2xl font-semibold text-[var(--text)]">{props.title}</h2>
        {props.detail ? (
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--text-muted)]">
            {props.detail}
          </p>
        ) : null}
      </div>
      <div className="mt-5">{props.children}</div>
    </section>
  );
}
