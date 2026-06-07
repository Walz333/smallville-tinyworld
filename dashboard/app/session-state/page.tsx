import DataTable from '../components/data-table';
import Panel from '../components/panel';
import StatusPill from '../components/status-pill';
import { getSessionStateLog, toneForStatus } from '../../lib/ueia-data';

export default async function SessionStatePage() {
  const sessionStateLog = await getSessionStateLog();

  return (
    <main className="space-y-6">
      <Panel
        eyebrow="Session State"
        title="Session state log"
        detail="Human-readable operator state and next-action tracking for local handover integrity."
      >
        <DataTable
          columns={[
            { key: 'phase', label: 'Phase' },
            { key: 'operator', label: 'Operator' },
            { key: 'state', label: 'State' },
            { key: 'summary', label: 'Summary' },
            { key: 'nextAction', label: 'Next Action' }
          ]}
          rows={sessionStateLog.map((entry) => ({
            phase: (
              <div>
                <p className="font-semibold text-[var(--text)]">{entry.phase}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{entry.timestamp}</p>
              </div>
            ),
            operator: entry.operator,
            state: <StatusPill tone={toneForStatus(entry.state)}>{entry.state}</StatusPill>,
            summary: entry.summary,
            nextAction: entry.nextAction
          }))}
          emptyMessage="No session state records are available."
        />
      </Panel>
    </main>
  );
}
