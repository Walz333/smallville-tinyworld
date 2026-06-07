export default function Loading() {
  return (
    <main className="grid min-h-[60vh] place-items-center">
      <div className="w-full max-w-xl rounded-3xl border border-[var(--border)] bg-[var(--bg-panel)] p-8 shadow-2xl shadow-black/20 backdrop-blur">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--accent)]">
          Loader Behaviour
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-[var(--text)]">UEIA startup surface loading</h1>
        <p className="mt-3 text-sm leading-6 text-[var(--text-muted)]">
          Rebuilding local control state, active project index, packet exchange, service layer
          posture, evidence register, session log, and archive registers.
        </p>
      </div>
    </main>
  );
}
