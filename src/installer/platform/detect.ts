import os from 'node:os';
import { commandExists } from './common.js';
import type { PlatformInfo, Platform, PackageManager } from '../types.js';

export async function detectPlatform(): Promise<PlatformInfo> {
  const platform = getPlatform();
  const arch = getArch();
  const availablePackageManagers = await detectPackageManagers(platform);
  const preferredPackageManager = pickPreferred(platform, availablePackageManagers);

  return {
    platform,
    arch,
    availablePackageManagers,
    preferredPackageManager,
    shell: platform === 'windows' ? 'powershell' : 'bash',
    homeDir: os.homedir(),
    pathSeparator: platform === 'windows' ? ';' : ':',
  };
}

function getPlatform(): Platform {
  switch (os.platform()) {
    case 'darwin': return 'macos';
    case 'win32': return 'windows';
    case 'linux': return 'linux';
    default: throw new Error(`Unsupported platform: ${os.platform()}`);
  }
}

function getArch(): 'x64' | 'arm64' {
  const arch = os.arch();
  if (arch === 'arm64' || arch === 'aarch64') return 'arm64';
  return 'x64';
}

async function detectPackageManagers(platform: Platform): Promise<PackageManager[]> {
  const managers: PackageManager[] = [];

  const checks: [PackageManager, string][] = [
    ['brew', 'brew'],
    ['winget', 'winget'],
    ['scoop', 'scoop'],
    ['apt', 'apt-get'],
    ['dnf', 'dnf'],
  ];

  const results = await Promise.all(
    checks.map(async ([mgr, cmd]) => {
      const exists = await commandExists(cmd);
      return exists ? mgr : null;
    })
  );

  for (const mgr of results) {
    if (mgr) managers.push(mgr);
  }

  return managers;
}

function pickPreferred(platform: Platform, available: PackageManager[]): PackageManager {
  const preference: Record<Platform, PackageManager[]> = {
    macos: ['brew'],
    windows: ['winget', 'scoop'],
    linux: ['apt', 'dnf'],
  };

  for (const mgr of preference[platform] ?? []) {
    if (available.includes(mgr)) return mgr;
  }

  // Fallback: return first available or the default for platform
  return available[0] ?? preference[platform]?.[0] ?? 'brew';
}
