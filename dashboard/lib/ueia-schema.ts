export interface ControlState {
  authority: string;
  systemLabel: string;
  mode: 'monitoring' | 'active' | 'restricted';
  startupSurface: string;
  activeProjectCount: number;
  packetQueueDepth: number;
  serviceLayerState: string;
  evidenceThreshold: string;
  sessionWindow: string;
  archiveWindow: string;
  updatedAt: string;
  notes: string[];
}

export interface ProjectIndex {
  projectId: string;
  title: string;
  status: 'active' | 'watch' | 'hold';
  owner: string;
  packetCount: number;
  evidenceCount: number;
  lastUpdated: string;
  summary: string;
}

export interface Packet {
  packetId: string;
  direction: 'inbound' | 'outbound' | 'internal';
  channel: string;
  subject: string;
  status: 'queued' | 'ready' | 'held' | 'closed';
  projectId: string;
  recordedAt: string;
  disposition: string;
}

export interface ServiceActivation {
  serviceId: string;
  label: string;
  layer: string;
  state: 'active' | 'standby' | 'restricted' | 'offline';
  startupMode: string;
  auditSource: string;
  lastChanged: string;
  note: string;
}

export interface EvidenceRegisterEntry {
  evidenceId: string;
  projectId: string;
  title: string;
  confidence: 'high' | 'medium' | 'low';
  source: string;
  status: 'confirmed' | 'review' | 'contested';
  recordedAt: string;
  note: string;
}

export interface SessionState {
  entryId: string;
  phase: string;
  operator: string;
  state: 'open' | 'watch' | 'closed';
  timestamp: string;
  summary: string;
  nextAction: string;
}

export interface ArchiveSupersessionRecord {
  recordId: string;
  target: string;
  action: 'archived' | 'superseded' | 'retained';
  replacement: string;
  timestamp: string;
  rationale: string;
}

export interface LoaderBehaviour {
  startupSurface: string;
  bootMode: string;
  manifestPath: string;
  packetSource: string;
  stateLogPath: string;
  startupChecks: string[];
  blockedActions: string[];
}

export interface LaunchStatusCheck {
  checkId: string;
  label: string;
  status: 'pass' | 'warn' | 'fail' | 'pending';
  detail: string;
}

export interface LaunchStatus {
  launchId: string;
  environment: string;
  status: 'ready' | 'degraded' | 'blocked' | 'pending';
  mode: string;
  updatedAt: string;
  command: string;
  workingDirectory: string;
  checks: LaunchStatusCheck[];
  notes: string[];
}

export interface RegistryValidationIssue {
  file: string;
  level: 'warn' | 'error';
  message: string;
  path?: string;
}

export interface RegistryValidationStatus {
  status: 'ready' | 'degraded' | 'blocked';
  checkedAt: string;
  root: string;
  filesChecked: string[];
  issues: RegistryValidationIssue[];
}

export interface LoaderSettingsLocal {
  manifestId: string;
  controlRoot: string;
  dashboardRoot: string;
  startupSurface: string;
  launchStatusFile: string;
  devServerUrl: string;
  validationMode: string;
  notes: string[];
}
