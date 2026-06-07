import { promises as fs } from 'fs';
import path from 'path';
import { cache } from 'react';

import type {
  ArchiveSupersessionRecord,
  ControlState,
  EvidenceRegisterEntry,
  LaunchStatus,
  LoaderBehaviour,
  LoaderSettingsLocal,
  Packet,
  ProjectIndex,
  RegistryValidationIssue,
  RegistryValidationStatus,
  ServiceActivation,
  SessionState
} from './ueia-schema';

const UEIA_CONTROL_ROOT = path.resolve(process.cwd(), '..', 'control', 'ueia');
const REQUIRED_FILES = [
  'control_state.json',
  'project_index.json',
  'packets.json',
  'service_activation.json',
  'evidence_register.json',
  'session_state_log.json',
  'archive_supersession_register.json',
  'loader_behaviour.json',
  'loader.settings.local.json',
  'launch_status.json'
] as const;

class RegistryReadError extends Error {
  constructor(
    message: string,
    public readonly file: string
  ) {
    super(message);
    this.name = 'RegistryReadError';
  }
}

type RegistryDataBundle = {
  controlState: ControlState;
  projectIndex: ProjectIndex[];
  packets: Packet[];
  serviceActivations: ServiceActivation[];
  evidenceRegister: EvidenceRegisterEntry[];
  sessionStateLog: SessionState[];
  archiveRegister: ArchiveSupersessionRecord[];
  loaderBehaviour: LoaderBehaviour;
  loaderSettings: LoaderSettingsLocal;
  launchStatus: LaunchStatus;
  registryValidation: RegistryValidationStatus;
};

function buildFallbackControlState(message: string): ControlState {
  return {
    authority: 'Northbridge / UEIA',
    systemLabel: 'UEIA v0.2 local control console',
    mode: 'restricted',
    startupSurface: 'registry-validation-fallback',
    activeProjectCount: 0,
    packetQueueDepth: 0,
    serviceLayerState: 'blocked by local registry validation',
    evidenceThreshold: 'validation required before escalation',
    sessionWindow: 'registry recovery',
    archiveWindow: 'local recovery posture',
    updatedAt: new Date().toISOString(),
    notes: [message]
  };
}

function buildFallbackLoaderBehaviour(message: string): LoaderBehaviour {
  return {
    startupSurface: 'Settings / Loader',
    bootMode: 'validation fallback',
    manifestPath: 'control/ueia/loader.settings.local.json',
    packetSource: 'control/ueia/packets.json',
    stateLogPath: 'control/ueia/session_state_log.json',
    startupChecks: ['Restore missing or malformed local control files before trusting downstream routes.'],
    blockedActions: [message]
  };
}

function buildFallbackLoaderSettings(message: string): LoaderSettingsLocal {
  return {
    manifestId: 'ueia-loader-fallback',
    controlRoot: 'control/ueia',
    dashboardRoot: 'dashboard',
    startupSurface: 'Settings / Loader',
    launchStatusFile: 'control/ueia/launch_status.json',
    devServerUrl: 'http://127.0.0.1:3000',
    validationMode: 'fallback',
    notes: [message]
  };
}

function buildFallbackLaunchStatus(message: string): LaunchStatus {
  return {
    launchId: 'UEIA-LAUNCH-FALLBACK',
    environment: 'local',
    status: 'blocked',
    mode: 'control-console',
    updatedAt: new Date().toISOString(),
    command: 'npm.cmd run dev',
    workingDirectory: 'C:\\SmallVille\\dashboard',
    checks: [
      {
        checkId: 'registry-validation',
        label: 'Registry validation',
        status: 'fail',
        detail: message
      }
    ],
    notes: ['Launch status fell back because the local control registry could not be trusted.']
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function pushIssue(
  issues: RegistryValidationIssue[],
  file: string,
  level: 'warn' | 'error',
  message: string,
  pathName?: string
) {
  issues.push({ file, level, message, path: pathName });
}

function expectString(
  issues: RegistryValidationIssue[],
  file: string,
  pathName: string,
  value: unknown
): string | null {
  if (typeof value !== 'string' || value.trim().length === 0) {
    pushIssue(issues, file, 'error', 'Expected non-empty string.', pathName);
    return null;
  }

  return value;
}

function expectNumber(
  issues: RegistryValidationIssue[],
  file: string,
  pathName: string,
  value: unknown,
  integerOnly = false
): number | null {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    pushIssue(issues, file, 'error', 'Expected number.', pathName);
    return null;
  }

  if (integerOnly && !Number.isInteger(value)) {
    pushIssue(issues, file, 'error', 'Expected integer.', pathName);
    return null;
  }

  return value;
}

function expectStringArray(
  issues: RegistryValidationIssue[],
  file: string,
  pathName: string,
  value: unknown
): string[] | null {
  if (!Array.isArray(value)) {
    pushIssue(issues, file, 'error', 'Expected array of strings.', pathName);
    return null;
  }

  const result: string[] = [];
  for (let index = 0; index < value.length; index += 1) {
    const item = value[index];
    if (typeof item !== 'string' || item.trim().length === 0) {
      pushIssue(issues, file, 'error', 'Expected non-empty string entry.', `${pathName}[${index}]`);
      continue;
    }
    result.push(item);
  }
  return result;
}

function expectEnum<T extends string>(
  issues: RegistryValidationIssue[],
  file: string,
  pathName: string,
  value: unknown,
  allowed: readonly T[]
): T | null {
  if (typeof value !== 'string' || !allowed.includes(value as T)) {
    pushIssue(
      issues,
      file,
      'error',
      `Expected one of: ${allowed.join(', ')}.`,
      pathName
    );
    return null;
  }

  return value as T;
}

function expectObject(
  issues: RegistryValidationIssue[],
  file: string,
  pathName: string,
  value: unknown
): Record<string, unknown> | null {
  if (!isRecord(value)) {
    pushIssue(issues, file, 'error', 'Expected object.', pathName);
    return null;
  }

  return value;
}

function expectArray(
  issues: RegistryValidationIssue[],
  file: string,
  pathName: string,
  value: unknown
): unknown[] | null {
  if (!Array.isArray(value)) {
    pushIssue(issues, file, 'error', 'Expected array.', pathName);
    return null;
  }

  return value;
}

function validateControlState(
  issues: RegistryValidationIssue[],
  file: string,
  value: unknown
): ControlState | null {
  const record = expectObject(issues, file, file, value);
  if (!record) return null;

  const authority = expectString(issues, file, 'authority', record.authority);
  const systemLabel = expectString(issues, file, 'systemLabel', record.systemLabel);
  const mode = expectEnum(issues, file, 'mode', record.mode, ['monitoring', 'active', 'restricted']);
  const startupSurface = expectString(issues, file, 'startupSurface', record.startupSurface);
  const activeProjectCount = expectNumber(issues, file, 'activeProjectCount', record.activeProjectCount, true);
  const packetQueueDepth = expectNumber(issues, file, 'packetQueueDepth', record.packetQueueDepth, true);
  const serviceLayerState = expectString(issues, file, 'serviceLayerState', record.serviceLayerState);
  const evidenceThreshold = expectString(issues, file, 'evidenceThreshold', record.evidenceThreshold);
  const sessionWindow = expectString(issues, file, 'sessionWindow', record.sessionWindow);
  const archiveWindow = expectString(issues, file, 'archiveWindow', record.archiveWindow);
  const updatedAt = expectString(issues, file, 'updatedAt', record.updatedAt);
  const notes = expectStringArray(issues, file, 'notes', record.notes);

  if (
    authority === null ||
    systemLabel === null ||
    mode === null ||
    startupSurface === null ||
    activeProjectCount === null ||
    packetQueueDepth === null ||
    serviceLayerState === null ||
    evidenceThreshold === null ||
    sessionWindow === null ||
    archiveWindow === null ||
    updatedAt === null ||
    notes === null
  ) {
    return null;
  }

  return {
    authority,
    systemLabel,
    mode,
    startupSurface,
    activeProjectCount,
    packetQueueDepth,
    serviceLayerState,
    evidenceThreshold,
    sessionWindow,
    archiveWindow,
    updatedAt,
    notes
  };
}

function validateProjectIndex(
  issues: RegistryValidationIssue[],
  file: string,
  value: unknown
): ProjectIndex[] | null {
  const array = expectArray(issues, file, file, value);
  if (!array) return null;

  const result: ProjectIndex[] = [];
  array.forEach((entry, index) => {
    const record = expectObject(issues, file, `${file}[${index}]`, entry);
    if (!record) return;
    const projectId = expectString(issues, file, `${index}.projectId`, record.projectId);
    const title = expectString(issues, file, `${index}.title`, record.title);
    const status = expectEnum(issues, file, `${index}.status`, record.status, ['active', 'watch', 'hold']);
    const owner = expectString(issues, file, `${index}.owner`, record.owner);
    const packetCount = expectNumber(issues, file, `${index}.packetCount`, record.packetCount, true);
    const evidenceCount = expectNumber(issues, file, `${index}.evidenceCount`, record.evidenceCount, true);
    const lastUpdated = expectString(issues, file, `${index}.lastUpdated`, record.lastUpdated);
    const summary = expectString(issues, file, `${index}.summary`, record.summary);
    if (
      projectId !== null &&
      title !== null &&
      status !== null &&
      owner !== null &&
      packetCount !== null &&
      evidenceCount !== null &&
      lastUpdated !== null &&
      summary !== null
    ) {
      result.push({
        projectId,
        title,
        status,
        owner,
        packetCount,
        evidenceCount,
        lastUpdated,
        summary
      });
    }
  });

  return result;
}

function validatePackets(
  issues: RegistryValidationIssue[],
  file: string,
  value: unknown
): Packet[] | null {
  const array = expectArray(issues, file, file, value);
  if (!array) return null;

  const result: Packet[] = [];
  array.forEach((entry, index) => {
    const record = expectObject(issues, file, `${file}[${index}]`, entry);
    if (!record) return;
    const packetId = expectString(issues, file, `${index}.packetId`, record.packetId);
    const direction = expectEnum(issues, file, `${index}.direction`, record.direction, [
      'inbound',
      'outbound',
      'internal'
    ]);
    const channel = expectString(issues, file, `${index}.channel`, record.channel);
    const subject = expectString(issues, file, `${index}.subject`, record.subject);
    const status = expectEnum(issues, file, `${index}.status`, record.status, [
      'queued',
      'ready',
      'held',
      'closed'
    ]);
    const projectId = expectString(issues, file, `${index}.projectId`, record.projectId);
    const recordedAt = expectString(issues, file, `${index}.recordedAt`, record.recordedAt);
    const disposition = expectString(issues, file, `${index}.disposition`, record.disposition);
    if (
      packetId !== null &&
      direction !== null &&
      channel !== null &&
      subject !== null &&
      status !== null &&
      projectId !== null &&
      recordedAt !== null &&
      disposition !== null
    ) {
      result.push({
        packetId,
        direction,
        channel,
        subject,
        status,
        projectId,
        recordedAt,
        disposition
      });
    }
  });

  return result;
}

function validateServiceActivations(
  issues: RegistryValidationIssue[],
  file: string,
  value: unknown
): ServiceActivation[] | null {
  const array = expectArray(issues, file, file, value);
  if (!array) return null;

  const result: ServiceActivation[] = [];
  array.forEach((entry, index) => {
    const record = expectObject(issues, file, `${file}[${index}]`, entry);
    if (!record) return;
    const serviceId = expectString(issues, file, `${index}.serviceId`, record.serviceId);
    const label = expectString(issues, file, `${index}.label`, record.label);
    const layer = expectString(issues, file, `${index}.layer`, record.layer);
    const state = expectEnum(issues, file, `${index}.state`, record.state, [
      'active',
      'standby',
      'restricted',
      'offline'
    ]);
    const startupMode = expectString(issues, file, `${index}.startupMode`, record.startupMode);
    const auditSource = expectString(issues, file, `${index}.auditSource`, record.auditSource);
    const lastChanged = expectString(issues, file, `${index}.lastChanged`, record.lastChanged);
    const note = expectString(issues, file, `${index}.note`, record.note);
    if (
      serviceId !== null &&
      label !== null &&
      layer !== null &&
      state !== null &&
      startupMode !== null &&
      auditSource !== null &&
      lastChanged !== null &&
      note !== null
    ) {
      result.push({
        serviceId,
        label,
        layer,
        state,
        startupMode,
        auditSource,
        lastChanged,
        note
      });
    }
  });

  return result;
}

function validateEvidenceRegister(
  issues: RegistryValidationIssue[],
  file: string,
  value: unknown
): EvidenceRegisterEntry[] | null {
  const array = expectArray(issues, file, file, value);
  if (!array) return null;

  const result: EvidenceRegisterEntry[] = [];
  array.forEach((entry, index) => {
    const record = expectObject(issues, file, `${file}[${index}]`, entry);
    if (!record) return;
    const evidenceId = expectString(issues, file, `${index}.evidenceId`, record.evidenceId);
    const projectId = expectString(issues, file, `${index}.projectId`, record.projectId);
    const title = expectString(issues, file, `${index}.title`, record.title);
    const confidence = expectEnum(issues, file, `${index}.confidence`, record.confidence, [
      'high',
      'medium',
      'low'
    ]);
    const source = expectString(issues, file, `${index}.source`, record.source);
    const status = expectEnum(issues, file, `${index}.status`, record.status, [
      'confirmed',
      'review',
      'contested'
    ]);
    const recordedAt = expectString(issues, file, `${index}.recordedAt`, record.recordedAt);
    const note = expectString(issues, file, `${index}.note`, record.note);
    if (
      evidenceId !== null &&
      projectId !== null &&
      title !== null &&
      confidence !== null &&
      source !== null &&
      status !== null &&
      recordedAt !== null &&
      note !== null
    ) {
      result.push({
        evidenceId,
        projectId,
        title,
        confidence,
        source,
        status,
        recordedAt,
        note
      });
    }
  });

  return result;
}

function validateSessionStateLog(
  issues: RegistryValidationIssue[],
  file: string,
  value: unknown
): SessionState[] | null {
  const array = expectArray(issues, file, file, value);
  if (!array) return null;

  const result: SessionState[] = [];
  array.forEach((entry, index) => {
    const record = expectObject(issues, file, `${file}[${index}]`, entry);
    if (!record) return;
    const entryId = expectString(issues, file, `${index}.entryId`, record.entryId);
    const phase = expectString(issues, file, `${index}.phase`, record.phase);
    const operator = expectString(issues, file, `${index}.operator`, record.operator);
    const state = expectEnum(issues, file, `${index}.state`, record.state, ['open', 'watch', 'closed']);
    const timestamp = expectString(issues, file, `${index}.timestamp`, record.timestamp);
    const summary = expectString(issues, file, `${index}.summary`, record.summary);
    const nextAction = expectString(issues, file, `${index}.nextAction`, record.nextAction);
    if (
      entryId !== null &&
      phase !== null &&
      operator !== null &&
      state !== null &&
      timestamp !== null &&
      summary !== null &&
      nextAction !== null
    ) {
      result.push({
        entryId,
        phase,
        operator,
        state,
        timestamp,
        summary,
        nextAction
      });
    }
  });

  return result;
}

function validateArchiveRegister(
  issues: RegistryValidationIssue[],
  file: string,
  value: unknown
): ArchiveSupersessionRecord[] | null {
  const array = expectArray(issues, file, file, value);
  if (!array) return null;

  const result: ArchiveSupersessionRecord[] = [];
  array.forEach((entry, index) => {
    const record = expectObject(issues, file, `${file}[${index}]`, entry);
    if (!record) return;
    const recordId = expectString(issues, file, `${index}.recordId`, record.recordId);
    const target = expectString(issues, file, `${index}.target`, record.target);
    const action = expectEnum(issues, file, `${index}.action`, record.action, [
      'archived',
      'superseded',
      'retained'
    ]);
    const replacement = expectString(issues, file, `${index}.replacement`, record.replacement);
    const timestamp = expectString(issues, file, `${index}.timestamp`, record.timestamp);
    const rationale = expectString(issues, file, `${index}.rationale`, record.rationale);
    if (
      recordId !== null &&
      target !== null &&
      action !== null &&
      replacement !== null &&
      timestamp !== null &&
      rationale !== null
    ) {
      result.push({
        recordId,
        target,
        action,
        replacement,
        timestamp,
        rationale
      });
    }
  });

  return result;
}

function validateLoaderBehaviour(
  issues: RegistryValidationIssue[],
  file: string,
  value: unknown
): LoaderBehaviour | null {
  const record = expectObject(issues, file, file, value);
  if (!record) return null;

  const startupSurface = expectString(issues, file, 'startupSurface', record.startupSurface);
  const bootMode = expectString(issues, file, 'bootMode', record.bootMode);
  const manifestPath = expectString(issues, file, 'manifestPath', record.manifestPath);
  const packetSource = expectString(issues, file, 'packetSource', record.packetSource);
  const stateLogPath = expectString(issues, file, 'stateLogPath', record.stateLogPath);
  const startupChecks = expectStringArray(issues, file, 'startupChecks', record.startupChecks);
  const blockedActions = expectStringArray(issues, file, 'blockedActions', record.blockedActions);

  if (
    startupSurface === null ||
    bootMode === null ||
    manifestPath === null ||
    packetSource === null ||
    stateLogPath === null ||
    startupChecks === null ||
    blockedActions === null
  ) {
    return null;
  }

  return {
    startupSurface,
    bootMode,
    manifestPath,
    packetSource,
    stateLogPath,
    startupChecks,
    blockedActions
  };
}

function validateLoaderSettings(
  issues: RegistryValidationIssue[],
  file: string,
  value: unknown
): LoaderSettingsLocal | null {
  const record = expectObject(issues, file, file, value);
  if (!record) return null;

  const manifestId = expectString(issues, file, 'manifestId', record.manifestId);
  const controlRoot = expectString(issues, file, 'controlRoot', record.controlRoot);
  const dashboardRoot = expectString(issues, file, 'dashboardRoot', record.dashboardRoot);
  const startupSurface = expectString(issues, file, 'startupSurface', record.startupSurface);
  const launchStatusFile = expectString(issues, file, 'launchStatusFile', record.launchStatusFile);
  const devServerUrl = expectString(issues, file, 'devServerUrl', record.devServerUrl);
  const validationMode = expectString(issues, file, 'validationMode', record.validationMode);
  const notes = expectStringArray(issues, file, 'notes', record.notes);

  if (
    manifestId === null ||
    controlRoot === null ||
    dashboardRoot === null ||
    startupSurface === null ||
    launchStatusFile === null ||
    devServerUrl === null ||
    validationMode === null ||
    notes === null
  ) {
    return null;
  }

  return {
    manifestId,
    controlRoot,
    dashboardRoot,
    startupSurface,
    launchStatusFile,
    devServerUrl,
    validationMode,
    notes
  };
}

function validateLaunchStatus(
  issues: RegistryValidationIssue[],
  file: string,
  value: unknown
): LaunchStatus | null {
  const record = expectObject(issues, file, file, value);
  if (!record) return null;

  const launchId = expectString(issues, file, 'launchId', record.launchId);
  const environment = expectString(issues, file, 'environment', record.environment);
  const status = expectEnum(issues, file, 'status', record.status, [
    'ready',
    'degraded',
    'blocked',
    'pending'
  ]);
  const mode = expectString(issues, file, 'mode', record.mode);
  const updatedAt = expectString(issues, file, 'updatedAt', record.updatedAt);
  const command = expectString(issues, file, 'command', record.command);
  const workingDirectory = expectString(issues, file, 'workingDirectory', record.workingDirectory);
  const notes = expectStringArray(issues, file, 'notes', record.notes);
  const checksArray = expectArray(issues, file, 'checks', record.checks);

  const checks: LaunchStatus['checks'] = [];
  if (checksArray) {
    checksArray.forEach((checkEntry, index) => {
      const check = expectObject(issues, file, `checks[${index}]`, checkEntry);
      if (!check) return;
      const checkId = expectString(issues, file, `checks[${index}].checkId`, check.checkId);
      const label = expectString(issues, file, `checks[${index}].label`, check.label);
      const checkStatus = expectEnum(issues, file, `checks[${index}].status`, check.status, [
        'pass',
        'warn',
        'fail',
        'pending'
      ]);
      const detail = expectString(issues, file, `checks[${index}].detail`, check.detail);
      if (checkId !== null && label !== null && checkStatus !== null && detail !== null) {
        checks.push({
          checkId,
          label,
          status: checkStatus,
          detail
        });
      }
    });
  }

  if (
    launchId === null ||
    environment === null ||
    status === null ||
    mode === null ||
    updatedAt === null ||
    command === null ||
    workingDirectory === null ||
    notes === null ||
    checksArray === null
  ) {
    return null;
  }

  return {
    launchId,
    environment,
    status,
    mode,
    updatedAt,
    command,
    workingDirectory,
    checks,
    notes
  };
}

async function readRawJson(fileName: string): Promise<unknown> {
  const filePath = path.join(UEIA_CONTROL_ROOT, fileName);
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw) as unknown;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new RegistryReadError(`Malformed JSON in ${fileName}.`, fileName);
    }

    const code =
      typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : '';
    if (code === 'ENOENT') {
      throw new RegistryReadError(`Required control file is missing: ${fileName}.`, fileName);
    }

    throw new RegistryReadError(`Could not read ${fileName}.`, fileName);
  }
}

const loadRegistryBundle = cache(async (): Promise<RegistryDataBundle> => {
  const issues: RegistryValidationIssue[] = [];

  let controlState = buildFallbackControlState('Control state unavailable.');
  let projectIndex: ProjectIndex[] = [];
  let packets: Packet[] = [];
  let serviceActivations: ServiceActivation[] = [];
  let evidenceRegister: EvidenceRegisterEntry[] = [];
  let sessionStateLog: SessionState[] = [];
  let archiveRegister: ArchiveSupersessionRecord[] = [];
  let loaderBehaviour = buildFallbackLoaderBehaviour('Loader behaviour unavailable.');
  let loaderSettings = buildFallbackLoaderSettings('Loader settings unavailable.');
  let launchStatus = buildFallbackLaunchStatus('Launch status unavailable.');

  for (const fileName of REQUIRED_FILES) {
    try {
      const raw = await readRawJson(fileName);

      switch (fileName) {
        case 'control_state.json': {
          const parsed = validateControlState(issues, fileName, raw);
          if (parsed) controlState = parsed;
          break;
        }
        case 'project_index.json': {
          const parsed = validateProjectIndex(issues, fileName, raw);
          if (parsed) projectIndex = parsed;
          break;
        }
        case 'packets.json': {
          const parsed = validatePackets(issues, fileName, raw);
          if (parsed) packets = parsed;
          break;
        }
        case 'service_activation.json': {
          const parsed = validateServiceActivations(issues, fileName, raw);
          if (parsed) serviceActivations = parsed;
          break;
        }
        case 'evidence_register.json': {
          const parsed = validateEvidenceRegister(issues, fileName, raw);
          if (parsed) evidenceRegister = parsed;
          break;
        }
        case 'session_state_log.json': {
          const parsed = validateSessionStateLog(issues, fileName, raw);
          if (parsed) sessionStateLog = parsed;
          break;
        }
        case 'archive_supersession_register.json': {
          const parsed = validateArchiveRegister(issues, fileName, raw);
          if (parsed) archiveRegister = parsed;
          break;
        }
        case 'loader_behaviour.json': {
          const parsed = validateLoaderBehaviour(issues, fileName, raw);
          if (parsed) loaderBehaviour = parsed;
          break;
        }
        case 'loader.settings.local.json': {
          const parsed = validateLoaderSettings(issues, fileName, raw);
          if (parsed) loaderSettings = parsed;
          break;
        }
        case 'launch_status.json': {
          const parsed = validateLaunchStatus(issues, fileName, raw);
          if (parsed) launchStatus = parsed;
          break;
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : `Could not read ${fileName}.`;
      pushIssue(issues, fileName, 'error', message);
    }
  }

  const hasErrors = issues.some((issue) => issue.level === 'error');
  const registryValidation: RegistryValidationStatus = {
    status: hasErrors ? 'blocked' : issues.length > 0 ? 'degraded' : 'ready',
    checkedAt: new Date().toISOString(),
    root: UEIA_CONTROL_ROOT,
    filesChecked: [...REQUIRED_FILES],
    issues
  };

  if (hasErrors) {
    controlState = buildFallbackControlState('Local control registry is blocked by validation errors.');
    loaderBehaviour = buildFallbackLoaderBehaviour('Local control registry is blocked by validation errors.');
    launchStatus = buildFallbackLaunchStatus('Local control registry is blocked by validation errors.');
  }

  return {
    controlState,
    projectIndex,
    packets,
    serviceActivations,
    evidenceRegister,
    sessionStateLog,
    archiveRegister,
    loaderBehaviour,
    loaderSettings,
    launchStatus,
    registryValidation
  };
});

export async function getRegistryValidationStatus() {
  const bundle = await loadRegistryBundle();
  return bundle.registryValidation;
}

export async function getControlState() {
  const bundle = await loadRegistryBundle();
  return bundle.controlState;
}

export async function getProjectIndex() {
  const bundle = await loadRegistryBundle();
  return bundle.projectIndex;
}

export async function getPackets() {
  const bundle = await loadRegistryBundle();
  return bundle.packets;
}

export async function getServiceActivations() {
  const bundle = await loadRegistryBundle();
  return bundle.serviceActivations;
}

export async function getEvidenceRegister() {
  const bundle = await loadRegistryBundle();
  return bundle.evidenceRegister;
}

export async function getSessionStateLog() {
  const bundle = await loadRegistryBundle();
  return bundle.sessionStateLog;
}

export async function getArchiveRegister() {
  const bundle = await loadRegistryBundle();
  return bundle.archiveRegister;
}

export async function getLoaderBehaviour() {
  const bundle = await loadRegistryBundle();
  return bundle.loaderBehaviour;
}

export async function getLoaderSettings() {
  const bundle = await loadRegistryBundle();
  return bundle.loaderSettings;
}

export async function getLaunchStatus() {
  const bundle = await loadRegistryBundle();
  return bundle.launchStatus;
}

export const getControlSnapshot = cache(async () => {
  const bundle = await loadRegistryBundle();
  return {
    controlState: bundle.controlState,
    projectIndex: bundle.projectIndex,
    packets: bundle.packets,
    serviceActivations: bundle.serviceActivations,
    evidenceRegister: bundle.evidenceRegister,
    sessionStateLog: bundle.sessionStateLog,
    archiveRegister: bundle.archiveRegister,
    loaderBehaviour: bundle.loaderBehaviour,
    loaderSettings: bundle.loaderSettings,
    launchStatus: bundle.launchStatus,
    registryValidation: bundle.registryValidation
  };
});

export function toneForStatus(value: string) {
  const normalized = value.toLowerCase();

  if (['active', 'ready', 'confirmed', 'high', 'open', 'pass'].includes(normalized)) {
    return 'good' as const;
  }

  if (
    ['watch', 'queued', 'review', 'medium', 'standby', 'info', 'monitoring', 'pending'].includes(
      normalized
    )
  ) {
    return 'info' as const;
  }

  if (['held', 'restricted', 'hold', 'warn', 'degraded'].includes(normalized)) {
    return 'warn' as const;
  }

  if (
    ['offline', 'contested', 'superseded', 'archived', 'low', 'blocked', 'fail', 'error'].includes(
      normalized
    )
  ) {
    return 'risk' as const;
  }

  return 'neutral' as const;
}
