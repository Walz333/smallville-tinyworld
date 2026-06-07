import Link from 'next/link';

import DataTable from './components/data-table';
import Panel from './components/panel';
import StatusPill from './components/status-pill';
import {
  getControlSnapshot,
  toneForStatus
} from '../lib/ueia-data';

export default async function ControlRoomPage() {
  const {
    controlState,
    projectIndex,
    packets,
    serviceActivations,
    evidenceRegister,
    sessionStateLog,
    archiveRegister,
    loaderBehaviour,
    launchStatus,
    registryValidation
  } = await getControlSnapshot();

  const summaryCards = [
    {
      label: 'Control State',
      value: controlState.mode,
      detail: controlState.systemLabel
    },
    {
      label: 'Active Projects',
      value: String(projectIndex.length),
      detail: 'Project index entries in current scope'
    },
    {
      label: 'Packet Queue',
      value: String(packets.filter((packet) => packet.status !== 'closed').length),
      detail: 'Packets requiring review or release'
    },
    {
      label: 'Service Layer',
      value: String(serviceActivations.filter((service) => service.state === 'active').length),
      detail: 'Services currently active'
    },
    {
      label: 'Launch Status',
      value: launchStatus.status,
      detail: 'Local control and startup posture'
    }
  ];

  return (
    <main className="space-y-6">
      <section className="rounded-[2rem] border border-[var(--border)] bg-[linear-gradient(135deg,rgba(8,16,24,0.96),rgba(10,23,37,0.88))] p-8 shadow-2xl shadow-black/20 backdrop-blur">
        <p className="text-[0.72rem] font-semibold uppercase tracking-[0.34em] text-[var(--accent)]">
          Control Room
        </p>
        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <h1 className="text-4xl font-semibold tracking-tight text-[var(--text)]">
              Northbridge / UEIA local control surface
            </h1>
            <p className="mt-4 text-sm leading-7 text-[var(--text-muted)]">
              This console replaces the obsolete route surface with an auditable,
              local-first UEIA v0.2 scaffold focused on control state, active projects, packets,
              service activation, evidence confidence, session posture, and supersession history.
            </p>
          </div>
          <div className="rounded-3xl border border-[var(--border-strong)] bg-[rgba(56,189,248,0.08)] px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">
              Updated
            </p>
            <p className="mt-2 text-sm text-[var(--text)]">{controlState.updatedAt}</p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {summaryCards.map((card) => (
          <div
            key={card.label}
            className="rounded-[1.5rem] border border-[var(--border)] bg-[var(--bg-panel)] p-5 shadow-xl shadow-black/10 backdrop-blur"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--text-muted)]">
              {card.label}
            </p>
            <p className="mt-3 text-3xl font-semibold text-[var(--text)]">{card.value}</p>
            <p className="mt-2 text-sm text-[var(--text-muted)]">{card.detail}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Panel
          eyebrow="Control State"
          title="UEIA command posture"
          detail="Primary state, governance notes, and loader entry conditions for this local control console."
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3 rounded-3xl border border-[var(--border)] bg-[var(--bg-soft)] p-5">
              <div className="flex flex-wrap gap-2">
                <StatusPill tone={toneForStatus(controlState.mode)}>{controlState.mode}</StatusPill>
                <StatusPill tone="info">{controlState.startupSurface}</StatusPill>
              </div>
              <dl className="grid gap-3 text-sm text-[var(--text-muted)]">
                <div>
                  <dt className="font-semibold text-[var(--text)]">Authority</dt>
                  <dd className="mt-1">{controlState.authority}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[var(--text)]">Service Layer</dt>
                  <dd className="mt-1">{controlState.serviceLayerState}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[var(--text)]">Evidence Threshold</dt>
                  <dd className="mt-1">{controlState.evidenceThreshold}</dd>
                </div>
              </dl>
            </div>
            <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-soft)] p-5">
              <p className="text-sm font-semibold text-[var(--text)]">Control Notes</p>
              <ul className="mt-3 space-y-3 text-sm leading-6 text-[var(--text-muted)]">
                {controlState.notes.map((note) => (
                  <li key={note} className="rounded-2xl border border-[var(--border)] bg-[rgba(8,12,18,0.26)] px-4 py-3">
                    {note}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Panel>

        <Panel
          eyebrow="Loader Behaviour"
          title="Startup surface"
          detail="Local-first boot profile and the checks that must complete before downstream pages are trusted."
        >
          <div className="space-y-4 rounded-3xl border border-[var(--border)] bg-[var(--bg-soft)] p-5">
            <div className="flex flex-wrap gap-2">
              <StatusPill tone="info">{loaderBehaviour.bootMode}</StatusPill>
              <StatusPill tone="neutral">{loaderBehaviour.startupSurface}</StatusPill>
            </div>
            <dl className="grid gap-3 text-sm text-[var(--text-muted)]">
              <div>
                <dt className="font-semibold text-[var(--text)]">Manifest Path</dt>
                <dd className="mt-1 font-mono text-xs">{loaderBehaviour.manifestPath}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[var(--text)]">Packet Source</dt>
                <dd className="mt-1 font-mono text-xs">{loaderBehaviour.packetSource}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[var(--text)]">Session Log Path</dt>
                <dd className="mt-1 font-mono text-xs">{loaderBehaviour.stateLogPath}</dd>
              </div>
            </dl>
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Panel
          eyebrow="Launch Status"
          title="Local launch posture"
          detail="Launch state is owned by local control files and surfaced here as an operator-facing status."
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
          </div>
        </Panel>

        <Panel
          eyebrow="Registry Status"
          title="Local control registry health"
          detail="Validation result for the file-backed UEIA control set consumed by the dashboard."
        >
          <div className="space-y-4 rounded-3xl border border-[var(--border)] bg-[var(--bg-soft)] p-5">
            <div className="flex flex-wrap gap-2">
              <StatusPill tone={toneForStatus(registryValidation.status)}>
                {registryValidation.status}
              </StatusPill>
              <StatusPill tone="neutral">
                {registryValidation.filesChecked.length} files checked
              </StatusPill>
            </div>
            <p className="text-xs font-mono text-[var(--text-muted)]">{registryValidation.root}</p>
            {registryValidation.issues.length > 0 ? (
              <div className="space-y-3">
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
              <p className="text-sm text-[var(--text-muted)]">
                All required local control files passed presence and JSON validation.
              </p>
            )}
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Panel
          eyebrow="Active Project Index"
          title="Current projects"
          detail="Live control surface for project status, packet load, and evidence coverage."
        >
          <DataTable
            columns={[
              { key: 'projectId', label: 'Project' },
              { key: 'status', label: 'Status' },
              { key: 'owner', label: 'Owner' },
              { key: 'load', label: 'Packets / Evidence', align: 'right' }
            ]}
            rows={projectIndex.map((project) => ({
              projectId: (
                <div>
                  <p className="font-semibold text-[var(--text)]">{project.projectId}</p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">{project.title}</p>
                </div>
              ),
              status: <StatusPill tone={toneForStatus(project.status)}>{project.status}</StatusPill>,
              owner: project.owner,
              load: `${project.packetCount} / ${project.evidenceCount}`
            }))}
            emptyMessage="No projects are registered."
          />
          <div className="mt-4">
            <Link href="/projects" className="text-sm font-semibold text-[var(--accent)] hover:text-[var(--accent-strong)]">
              Open full project index
            </Link>
          </div>
        </Panel>

        <Panel
          eyebrow="Recent Session State"
          title="Operator posture"
          detail="Current handover and cutover records captured in the session state log."
        >
          <div className="space-y-3">
            {sessionStateLog.slice(0, 3).map((entry) => (
              <div
                key={entry.entryId}
                className="rounded-3xl border border-[var(--border)] bg-[var(--bg-soft)] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[var(--text)]">{entry.phase}</p>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">{entry.timestamp}</p>
                  </div>
                  <StatusPill tone={toneForStatus(entry.state)}>{entry.state}</StatusPill>
                </div>
                <p className="mt-3 text-sm leading-6 text-[var(--text-muted)]">{entry.summary}</p>
                <p className="mt-3 text-xs uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  Next: <span className="normal-case tracking-normal text-[var(--text)]">{entry.nextAction}</span>
                </p>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel
          eyebrow="Packet Exchange"
          title="Queue posture"
          detail="Packet movement is now explicit, local, and auditable."
        >
          <DataTable
            columns={[
              { key: 'packetId', label: 'Packet' },
              { key: 'direction', label: 'Direction' },
              { key: 'status', label: 'Status' },
              { key: 'projectId', label: 'Project' }
            ]}
            rows={packets.slice(0, 4).map((packet) => ({
              packetId: (
                <div>
                  <p className="font-semibold text-[var(--text)]">{packet.packetId}</p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">{packet.subject}</p>
                </div>
              ),
              direction: packet.direction,
              status: <StatusPill tone={toneForStatus(packet.status)}>{packet.status}</StatusPill>,
              projectId: packet.projectId
            }))}
            emptyMessage="No packets are registered."
          />
        </Panel>

        <Panel
          eyebrow="Archive / Supersession"
          title="Recent register entries"
          detail="Every UI retirement is tracked so the cutover remains reviewable."
        >
          <div className="space-y-3">
            {archiveRegister.map((record) => (
              <div
                key={record.recordId}
                className="rounded-3xl border border-[var(--border)] bg-[var(--bg-soft)] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-[var(--text)]">{record.target}</p>
                  <StatusPill tone={toneForStatus(record.action)}>{record.action}</StatusPill>
                </div>
                <p className="mt-3 text-sm text-[var(--text-muted)]">{record.rationale}</p>
                <p className="mt-3 text-xs text-[var(--text-muted)]">
                  Replacement: <span className="text-[var(--text)]">{record.replacement}</span>
                </p>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel
          eyebrow="Evidence Confidence"
          title="Current register focus"
          detail="Evidence now anchors confidence claims and service changes."
        >
          <div className="space-y-3">
            {evidenceRegister.map((entry) => (
              <div
                key={entry.evidenceId}
                className="rounded-3xl border border-[var(--border)] bg-[var(--bg-soft)] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-[var(--text)]">{entry.title}</p>
                  <div className="flex gap-2">
                    <StatusPill tone={toneForStatus(entry.confidence)}>{entry.confidence}</StatusPill>
                    <StatusPill tone={toneForStatus(entry.status)}>{entry.status}</StatusPill>
                  </div>
                </div>
                <p className="mt-3 text-sm text-[var(--text-muted)]">{entry.note}</p>
              </div>
            ))}
          </div>
        </Panel>

        <Panel
          eyebrow="Service Activation Matrix"
          title="Live service posture"
          detail="Service exposure is explicit, bounded, and tied back to local audit sources."
        >
          <div className="space-y-3">
            {serviceActivations.map((service) => (
              <div
                key={service.serviceId}
                className="rounded-3xl border border-[var(--border)] bg-[var(--bg-soft)] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[var(--text)]">{service.label}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.16em] text-[var(--text-muted)]">
                      {service.layer}
                    </p>
                  </div>
                  <StatusPill tone={toneForStatus(service.state)}>{service.state}</StatusPill>
                </div>
                <p className="mt-3 text-sm text-[var(--text-muted)]">{service.note}</p>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </main>
  );
}
