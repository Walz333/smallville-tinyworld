import DataTable from '../components/data-table';
import Panel from '../components/panel';
import StatusPill from '../components/status-pill';
import { getPackets, toneForStatus } from '../../lib/ueia-data';

export default async function PacketsPage() {
  const packets = await getPackets();

  return (
    <main className="space-y-6">
      <Panel
        eyebrow="Packets"
        title="Packet exchange"
        detail="Local packet movement, queue state, and final disposition for the current control window."
      >
        <DataTable
          columns={[
            { key: 'packetId', label: 'Packet' },
            { key: 'direction', label: 'Direction' },
            { key: 'channel', label: 'Channel' },
            { key: 'status', label: 'Status' },
            { key: 'disposition', label: 'Disposition' }
          ]}
          rows={packets.map((packet) => ({
            packetId: (
              <div>
                <p className="font-semibold text-[var(--text)]">{packet.packetId}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{packet.projectId}</p>
              </div>
            ),
            direction: packet.direction,
            channel: packet.channel,
            status: <StatusPill tone={toneForStatus(packet.status)}>{packet.status}</StatusPill>,
            disposition: (
              <div>
                <p className="text-[var(--text)]">{packet.subject}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{packet.disposition}</p>
              </div>
            )
          }))}
          emptyMessage="No packet records are available."
        />
      </Panel>
    </main>
  );
}
