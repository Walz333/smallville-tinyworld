import DataTable from '../components/data-table';
import Panel from '../components/panel';
import StatusPill from '../components/status-pill';
import { getServiceActivations, toneForStatus } from '../../lib/ueia-data';

export default async function ServicesPage() {
  const serviceActivations = await getServiceActivations();

  return (
    <main className="space-y-6">
      <Panel
        eyebrow="Services"
        title="Service activation matrix"
        detail="Service layer exposure, startup mode, and audit source for the current local stack."
      >
        <DataTable
          columns={[
            { key: 'service', label: 'Service' },
            { key: 'state', label: 'State' },
            { key: 'startupMode', label: 'Startup Mode' },
            { key: 'auditSource', label: 'Audit Source' },
            { key: 'note', label: 'Notes' }
          ]}
          rows={serviceActivations.map((service) => ({
            service: (
              <div>
                <p className="font-semibold text-[var(--text)]">{service.label}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  {service.serviceId} / {service.layer}
                </p>
              </div>
            ),
            state: <StatusPill tone={toneForStatus(service.state)}>{service.state}</StatusPill>,
            startupMode: service.startupMode,
            auditSource: <code className="text-xs">{service.auditSource}</code>,
            note: (
              <div>
                <p className="text-[var(--text)]">{service.note}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{service.lastChanged}</p>
              </div>
            )
          }))}
          emptyMessage="No service activation records are available."
        />
      </Panel>
    </main>
  );
}
