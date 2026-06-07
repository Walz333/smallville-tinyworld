import DataTable from '../components/data-table';
import Panel from '../components/panel';
import StatusPill from '../components/status-pill';
import { getProjectIndex, toneForStatus } from '../../lib/ueia-data';

export default async function ProjectsPage() {
  const projectIndex = await getProjectIndex();

  return (
    <main className="space-y-6">
      <Panel
        eyebrow="Projects"
        title="Active project index"
        detail="Canonical local register for active, watched, and held work under UEIA v0.2."
      >
        <DataTable
          columns={[
            { key: 'projectId', label: 'Project' },
            { key: 'status', label: 'Status' },
            { key: 'owner', label: 'Owner' },
            { key: 'summary', label: 'Summary' },
            { key: 'counts', label: 'Packets / Evidence', align: 'right' }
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
            summary: (
              <div>
                <p className="text-[var(--text)]">{project.summary}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{project.lastUpdated}</p>
              </div>
            ),
            counts: `${project.packetCount} / ${project.evidenceCount}`
          }))}
          emptyMessage="No project records are available."
        />
      </Panel>
    </main>
  );
}
