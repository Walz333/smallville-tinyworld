import Panel from '../components/panel';
import StatusPill from '../components/status-pill';
import {
  getLaunchStatus,
  getLoaderBehaviour,
  getLoaderSettings,
  getRegistryValidationStatus,
  toneForStatus
} from '../../lib/ueia-data';

export default async function LaunchPage() {
  const [launchStatus, loaderBehaviour, loaderSettings, registryValidation] = await Promise.all([
    getLaunchStatus(),
    getLoaderBehaviour(),
    getLoaderSettings(),
    getRegistryValidationStatus()
  ]);

  return (
    <main className="space-y-6">
      <Panel
        eyebrow="Launch / Registry"
        title="Local control and startup console"
        detail="This surface binds launch posture, loader configuration, and registry validation into one auditable local operator view."
      >
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-[1.5rem] border border-[var(--border)] bg-[var(--bg-soft)] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--text-muted)]">
              Launch Status
            </p>
            <div className="mt-3">
              <StatusPill tone={toneForStatus(launchStatus.status)}>{launchStatus.status}</StatusPill>
            </div>
            <p className="mt-3 text-sm text-[var(--text-muted)]">{launchStatus.environment}</p>
          </div>
          <div className="rounded-[1.5rem] border border-[var(--border)] bg-[var(--bg-soft)] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--text-muted)]">
              Validation Mode
            </p>
            <div className="mt-3">
              <StatusPill tone="info">{loaderSettings.validationMode}</StatusPill>
            </div>
            <p className="mt-3 text-sm text-[var(--text-muted)]">{loaderSettings.manifestId}</p>
          </div>
          <div className="rounded-[1.5rem] border border-[var(--border)] bg-[var(--bg-soft)] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--text-muted)]">
              Registry Health
            </p>
            <div className="mt-3">
              <StatusPill tone={toneForStatus(registryValidation.status)}>
                {registryValidation.status}
              </StatusPill>
            </div>
            <p className="mt-3 text-sm text-[var(--text-muted)]">
              {registryValidation.filesChecked.length} required files checked
            </p>
          </div>
        </div>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Panel
          eyebrow="Launch State"
          title="Current launch posture"
          detail="Local launch is file-backed and explicit rather than inferred from the obsolete dashboard runtime."
        >
          <div className="space-y-4 rounded-3xl border border-[var(--border)] bg-[var(--bg-soft)] p-5">
            <div className="flex flex-wrap gap-2">
              <StatusPill tone={toneForStatus(launchStatus.status)}>{launchStatus.status}</StatusPill>
              <StatusPill tone="neutral">{launchStatus.environment}</StatusPill>
              <StatusPill tone="info">{launchStatus.mode}</StatusPill>
            </div>
            <dl className="grid gap-3 text-sm text-[var(--text-muted)]">
              <div>
                <dt className="font-semibold text-[var(--text)]">Launch Command</dt>
                <dd className="mt-1 font-mono text-xs">{launchStatus.command}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[var(--text)]">Working Directory</dt>
                <dd className="mt-1 font-mono text-xs">{launchStatus.workingDirectory}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[var(--text)]">Updated</dt>
                <dd className="mt-1">{launchStatus.updatedAt}</dd>
              </div>
            </dl>
            <div className="space-y-3">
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
            <div className="space-y-3">
              {launchStatus.notes.map((note) => (
                <div
                  key={note}
                  className="rounded-2xl border border-[var(--border)] bg-[rgba(8,12,18,0.26)] px-4 py-3 text-sm text-[var(--text-muted)]"
                >
                  {note}
                </div>
              ))}
            </div>
          </div>
        </Panel>

        <Panel
          eyebrow="Loader Manifest"
          title="Localised loader control"
          detail="The launch surface is driven by the local loader manifest and startup behaviour contract."
        >
          <div className="space-y-4 rounded-3xl border border-[var(--border)] bg-[var(--bg-soft)] p-5">
            <div className="flex flex-wrap gap-2">
              <StatusPill tone="info">{loaderSettings.startupSurface}</StatusPill>
              <StatusPill tone="neutral">{loaderBehaviour.bootMode}</StatusPill>
            </div>
            <dl className="grid gap-3 text-sm text-[var(--text-muted)]">
              <div>
                <dt className="font-semibold text-[var(--text)]">Control Root</dt>
                <dd className="mt-1 font-mono text-xs">{loaderSettings.controlRoot}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[var(--text)]">Dashboard Root</dt>
                <dd className="mt-1 font-mono text-xs">{loaderSettings.dashboardRoot}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[var(--text)]">Manifest Path</dt>
                <dd className="mt-1 font-mono text-xs">{loaderBehaviour.manifestPath}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[var(--text)]">Launch Status File</dt>
                <dd className="mt-1 font-mono text-xs">{loaderSettings.launchStatusFile}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[var(--text)]">Operator Endpoint</dt>
                <dd className="mt-1 font-mono text-xs">{loaderSettings.devServerUrl}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[var(--text)]">Session Log Path</dt>
                <dd className="mt-1 font-mono text-xs">{loaderBehaviour.stateLogPath}</dd>
              </div>
            </dl>
            <div className="space-y-3">
              {loaderSettings.notes.map((note) => (
                <div
                  key={note}
                  className="rounded-2xl border border-[var(--border)] bg-[rgba(8,12,18,0.26)] px-4 py-3 text-sm text-[var(--text-muted)]"
                >
                  {note}
                </div>
              ))}
            </div>
          </div>
        </Panel>
      </div>

      <Panel
        eyebrow="Registry Validation"
        title="Live validation report"
        detail="Each required control file is checked for presence, parseability, and UEIA vocabulary conformance before the routes are trusted."
      >
        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-soft)] p-5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill tone={toneForStatus(registryValidation.status)}>
                {registryValidation.status}
              </StatusPill>
              <StatusPill tone="neutral">{registryValidation.filesChecked.length} files</StatusPill>
            </div>
            <p className="mt-4 font-mono text-xs text-[var(--text-muted)]">{registryValidation.root}</p>
            <p className="mt-4 text-sm text-[var(--text-muted)]">
              Checked at {registryValidation.checkedAt}
            </p>
            <div className="mt-4 space-y-3">
              {registryValidation.filesChecked.map((file) => (
                <div
                  key={file}
                  className="rounded-2xl border border-[var(--border)] bg-[rgba(8,12,18,0.26)] px-4 py-3 font-mono text-xs text-[var(--text-muted)]"
                >
                  {file}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-soft)] p-5">
            <p className="text-sm font-semibold text-[var(--text)]">Validation issues</p>
            {registryValidation.issues.length > 0 ? (
              <div className="mt-4 space-y-3">
                {registryValidation.issues.map((issue) => (
                  <div
                    key={`${issue.file}-${issue.path ?? 'root'}-${issue.message}`}
                    className="rounded-2xl border border-[var(--border)] bg-[rgba(8,12,18,0.26)] px-4 py-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-[var(--text)]">{issue.file}</p>
                      <StatusPill tone={toneForStatus(issue.level)}>{issue.level}</StatusPill>
                    </div>
                    {issue.path ? (
                      <p className="mt-2 font-mono text-xs text-[var(--text-muted)]">{issue.path}</p>
                    ) : null}
                    <p className="mt-2 text-sm text-[var(--text-muted)]">{issue.message}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[rgba(8,12,18,0.26)] px-4 py-3 text-sm text-[var(--text-muted)]">
                No registry issues detected. Local launch and control files conform to the current UEIA vocabulary.
              </div>
            )}
          </div>
        </div>
      </Panel>
    </main>
  );
}
