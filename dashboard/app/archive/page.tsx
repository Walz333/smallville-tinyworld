import DataTable from '../components/data-table';
import Panel from '../components/panel';
import StatusPill from '../components/status-pill';
import { getArchiveRegister, toneForStatus } from '../../lib/ueia-data';

export default async function ArchivePage() {
  const archiveRegister = await getArchiveRegister();

  return (
    <main className="space-y-6">
      <Panel
        eyebrow="Archive"
        title="Archive / supersession register"
        detail="Retained record of UI surfaces that were archived, superseded, or explicitly kept during the UEIA v0.2 cutover."
      >
        <DataTable
          columns={[
            { key: 'target', label: 'Target' },
            { key: 'action', label: 'Action' },
            { key: 'replacement', label: 'Replacement' },
            { key: 'rationale', label: 'Rationale' }
          ]}
          rows={archiveRegister.map((record) => ({
            target: (
              <div>
                <p className="font-semibold text-[var(--text)]">{record.target}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{record.timestamp}</p>
              </div>
            ),
            action: <StatusPill tone={toneForStatus(record.action)}>{record.action}</StatusPill>,
            replacement: record.replacement,
            rationale: record.rationale
          }))}
          emptyMessage="No archive records are available."
        />
        <div className="mt-5 rounded-3xl border border-[var(--border)] bg-[var(--bg-soft)] p-4 text-sm text-[var(--text-muted)]">
          Supersession note: <code className="text-xs">docs/archive/ui-supersession-v0.2.md</code>
        </div>
      </Panel>
    </main>
  );
}
