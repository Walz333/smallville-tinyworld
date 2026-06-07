import DataTable from '../components/data-table';
import Panel from '../components/panel';
import StatusPill from '../components/status-pill';
import { getEvidenceRegister, toneForStatus } from '../../lib/ueia-data';

export default async function EvidencePage() {
  const evidenceRegister = await getEvidenceRegister();

  return (
    <main className="space-y-6">
      <Panel
        eyebrow="Evidence"
        title="Evidence confidence register"
        detail="Read-only local scaffold for confidence, review status, and supporting evidence notes."
      >
        <DataTable
          columns={[
            { key: 'evidence', label: 'Evidence' },
            { key: 'projectId', label: 'Project' },
            { key: 'confidence', label: 'Confidence' },
            { key: 'status', label: 'Status' },
            { key: 'note', label: 'Note' }
          ]}
          rows={evidenceRegister.map((entry) => ({
            evidence: (
              <div>
                <p className="font-semibold text-[var(--text)]">{entry.evidenceId}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{entry.title}</p>
              </div>
            ),
            projectId: entry.projectId,
            confidence: (
              <StatusPill tone={toneForStatus(entry.confidence)}>{entry.confidence}</StatusPill>
            ),
            status: <StatusPill tone={toneForStatus(entry.status)}>{entry.status}</StatusPill>,
            note: (
              <div>
                <p className="text-[var(--text)]">{entry.note}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  {entry.source} / {entry.recordedAt}
                </p>
              </div>
            )
          }))}
          emptyMessage="No evidence entries are available."
        />
      </Panel>
    </main>
  );
}
