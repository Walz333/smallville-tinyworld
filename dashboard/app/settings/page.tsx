import Panel from '../components/panel';
import StatusPill from '../components/status-pill';
import {
  getControlState,
  getLaunchStatus,
  getLoaderBehaviour,
  getRegistryValidationStatus,
  toneForStatus
} from '../../lib/ueia-data';

export default async function SettingsPage() {
  const [controlState, loaderBehaviour, launchStatus, registryValidation] = await Promise.all([
    getControlState(),
    getLoaderBehaviour(),
    getLaunchStatus(),
    getRegistryValidationStatus()
  ]);

  return (
    <main className="space-y-6">
      <Panel
        eyebrow="Settings"
        title="Loader behaviour / startup surface"
        detail="Control-folder oriented startup guidance and blocked behaviours for the local scaffold."
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-soft)] p-5">
            <p className="text-sm font-semibold text-[var(--text)]">Startup checks</p>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-[var(--text-muted)]">
              {loaderBehaviour.startupChecks.map((item) => (
                <li
                  key={item}
                  className="rounded-2xl border border-[var(--border)] bg-[rgba(8,12,18,0.26)] px-4 py-3"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-soft)] p-5">
            <p className="text-sm font-semibold text-[var(--text)]">Blocked legacy behaviours</p>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-[var(--text-muted)]">
              {loaderBehaviour.blockedActions.map((item) => (
                <li
                  key={item}
                  className="rounded-2xl border border-[var(--border)] bg-[rgba(8,12,18,0.26)] px-4 py-3"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 rounded-3xl border border-[var(--border)] bg-[var(--bg-soft)] p-5">
          <p className="text-sm font-semibold text-[var(--text)]">Current control posture</p>
          <dl className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                Startup Surface
              </dt>
              <dd className="mt-1 text-sm text-[var(--text)]">{controlState.startupSurface}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                Archive Window
              </dt>
              <dd className="mt-1 text-sm text-[var(--text)]">{controlState.archiveWindow}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                Manifest Path
              </dt>
              <dd className="mt-1 font-mono text-xs text-[var(--text)]">
                {loaderBehaviour.manifestPath}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                Session Log Path
              </dt>
              <dd className="mt-1 font-mono text-xs text-[var(--text)]">
                {loaderBehaviour.stateLogPath}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                Launch Status File
              </dt>
              <dd className="mt-1 font-mono text-xs text-[var(--text)]">
                control/ueia/launch_status.json
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                Registry Status
              </dt>
              <dd className="mt-2">
                <StatusPill tone={toneForStatus(registryValidation.status)}>
                  {registryValidation.status}
                </StatusPill>
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-soft)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-[var(--text)]">Launch state</p>
              <StatusPill tone={toneForStatus(launchStatus.status)}>{launchStatus.status}</StatusPill>
            </div>
            <p className="mt-3 font-mono text-xs text-[var(--text-muted)]">{launchStatus.command}</p>
            <div className="mt-4 space-y-3">
              {launchStatus.checks.map((check) => (
                <div
                  key={check.checkId}
                  className="rounded-2xl border border-[var(--border)] bg-[rgba(8,12,18,0.26)] px-4 py-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-[var(--text)]">{check.label}</p>
                    <StatusPill tone={toneForStatus(check.status)}>{check.status}</StatusPill>
                  </div>
                  <p className="mt-2 text-sm text-[var(--text-muted)]">{check.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-soft)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-[var(--text)]">Registry issues</p>
              <StatusPill tone={toneForStatus(registryValidation.status)}>
                {registryValidation.status}
              </StatusPill>
            </div>
            <p className="mt-3 font-mono text-xs text-[var(--text-muted)]">{registryValidation.root}</p>
            {registryValidation.issues.length > 0 ? (
              <div className="mt-4 space-y-3">
                {registryValidation.issues.map((issue) => (
                  <div
                    key={`${issue.file}-${issue.message}`}
                    className="rounded-2xl border border-[var(--border)] bg-[rgba(8,12,18,0.26)] px-4 py-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-[var(--text)]">{issue.file}</p>
                      <StatusPill tone={toneForStatus(issue.level)}>{issue.level}</StatusPill>
                    </div>
                    <p className="mt-2 text-sm text-[var(--text-muted)]">{issue.message}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-[var(--text-muted)]">
                No registry issues detected. Local control and launch files are readable.
              </p>
            )}
          </div>
        </div>
      </Panel>
    </main>
  );
}
