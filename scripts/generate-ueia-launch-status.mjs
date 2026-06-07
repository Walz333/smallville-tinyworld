import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');
const dashboardRoot = path.join(repoRoot, 'dashboard');
const controlRoot = path.join(repoRoot, 'control', 'ueia');
const outputPath = path.join(controlRoot, 'launch_status.json');
const loaderSettingsPath = path.join(controlRoot, 'loader.settings.local.json');

const requiredRegistryFiles = [
  'control_state.json',
  'project_index.json',
  'packets.json',
  'service_activation.json',
  'evidence_register.json',
  'session_state_log.json',
  'archive_supersession_register.json',
  'loader_behaviour.json',
  'loader.settings.local.json'
];

const retiredLegacyRoutes = [
  path.join(dashboardRoot, 'app', 'analytics'),
  path.join(dashboardRoot, 'app', 'locations'),
  path.join(dashboardRoot, 'app', 'world')
];

async function pathExists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function getRegistryCheck() {
  const missingFiles = [];

  for (const fileName of requiredRegistryFiles) {
    const exists = await pathExists(path.join(controlRoot, fileName));
    if (!exists) {
      missingFiles.push(fileName);
    }
  }

  if (missingFiles.length > 0) {
    return {
      checkId: 'registry-files',
      label: 'Control registry files',
      status: 'fail',
      detail: `Missing required control files: ${missingFiles.join(', ')}.`
    };
  }

  return {
    checkId: 'registry-files',
    label: 'Control registry files',
    status: 'pass',
    detail:
      'Control, packet, evidence, session, archive, loader, and local settings files are present.'
  };
}

async function getLoaderSettings() {
  const raw = await fs.readFile(loaderSettingsPath, 'utf8');
  return JSON.parse(raw);
}

async function getBuildCheck() {
  const buildIdPath = path.join(dashboardRoot, '.next', 'BUILD_ID');
  const buildExists = await pathExists(buildIdPath);

  if (!buildExists) {
    return {
      checkId: 'dashboard-build',
      label: 'Dashboard build',
      status: 'pending',
      detail: 'No Next.js build artifact is present yet. Run npm.cmd run build in dashboard.'
    };
  }

  return {
    checkId: 'dashboard-build',
    label: 'Dashboard build',
    status: 'pass',
    detail: 'Next.js build artifact is present under dashboard/.next/BUILD_ID.'
  };
}

async function getLegacyRouteCheck() {
  const presentLegacyRoutes = [];

  for (const routePath of retiredLegacyRoutes) {
    const exists = await pathExists(routePath);
    if (exists) {
      presentLegacyRoutes.push(path.basename(routePath));
    }
  }

  if (presentLegacyRoutes.length > 0) {
    return {
      checkId: 'legacy-routes',
      label: 'Legacy route retirement',
      status: 'fail',
      detail: `Legacy route directories still present: ${presentLegacyRoutes.join(', ')}.`
    };
  }

  return {
    checkId: 'legacy-routes',
    label: 'Legacy route retirement',
    status: 'pass',
    detail:
      'Obsolete analytics, locations, and world route trees are absent from the dashboard app surface.'
  };
}

async function getRuntimeCheck(devServerUrl) {
  try {
    const response = await fetch(devServerUrl, {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(1500)
    });

    if (response.ok || (response.status >= 300 && response.status < 400)) {
      return {
        checkId: 'dashboard-runtime',
        label: 'Dashboard runtime',
        status: 'pass',
        detail: `Dashboard responded on ${devServerUrl} with HTTP ${response.status}.`
      };
    }

    return {
      checkId: 'dashboard-runtime',
      label: 'Dashboard runtime',
      status: 'warn',
      detail: `Dashboard responded on ${devServerUrl} with HTTP ${response.status}.`
    };
  } catch (error) {
    const detail =
      error instanceof Error ? error.message : 'Dashboard runtime probe could not complete.';

    return {
      checkId: 'dashboard-runtime',
      label: 'Dashboard runtime',
      status: 'pending',
      detail: `Dashboard is not currently reachable on ${devServerUrl}. ${detail}`
    };
  }
}

function getWriteLaneCheck() {
  return {
    checkId: 'write-lane',
    label: 'Write lane posture',
    status: 'warn',
    detail: 'The control console is read-only; no approved local editing workflow exists yet.'
  };
}

function deriveLaunchStatus(checks) {
  if (checks.some((check) => check.status === 'fail')) {
    return 'blocked';
  }

  if (checks.some((check) => check.status === 'warn')) {
    return 'degraded';
  }

  if (checks.some((check) => check.status === 'pending')) {
    return 'pending';
  }

  return 'ready';
}

async function main() {
  const loaderSettings = await getLoaderSettings();
  const devServerUrl =
    typeof loaderSettings.devServerUrl === 'string' && loaderSettings.devServerUrl.trim().length > 0
      ? loaderSettings.devServerUrl
      : 'http://127.0.0.1:3000';

  const checks = [
    await getRegistryCheck(),
    await getBuildCheck(),
    await getRuntimeCheck(devServerUrl),
    await getLegacyRouteCheck(),
    getWriteLaneCheck()
  ];

  const status = deriveLaunchStatus(checks);
  const now = new Date().toISOString();
  const launchId = `UEIA-LAUNCH-${now.slice(0, 10).replace(/-/g, '')}-${status.toUpperCase()}`;

  const payload = {
    launchId,
    environment: 'local',
    status,
    mode: 'control-console',
    updatedAt: now,
    command: 'npm.cmd run dev',
    workingDirectory: 'C:\\SmallVille\\dashboard',
    checks,
    notes: [
      'Launch status is generated from local registry presence, dashboard build artifacts, runtime reachability, and retired route checks.',
      'Warnings and failures should surface in the control room, launch, and settings routes without breaking startup.'
    ]
  };

  await fs.writeFile(outputPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  process.stdout.write(`Wrote UEIA launch status to ${outputPath}\n`);
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});
