import { exec, commandExists, spawnWithProgress } from './common.js';

/**
 * Install a package via winget.
 */
export async function wingetInstall(
  packageId: string,
  options: { onProgress?: (line: string) => void } = {}
): Promise<void> {
  const args = ['install', '--id', packageId, '--accept-source-agreements', '--accept-package-agreements', '-e'];

  if (options.onProgress) {
    const exitCode = await spawnWithProgress('winget', args, options.onProgress);
    if (exitCode !== 0) {
      throw new Error(`winget install ${packageId} failed with exit code ${exitCode}`);
    }
  } else {
    const result = await exec(`winget install --id ${packageId} --accept-source-agreements --accept-package-agreements -e`, {
      timeout: 300_000,
    });
    if (result.exitCode !== 0) {
      throw new Error(`winget install ${packageId} failed: ${result.stderr}`);
    }
  }
}

/**
 * Check if a winget package is installed.
 */
export async function wingetIsInstalled(packageId: string): Promise<boolean> {
  const result = await exec(`winget list --id ${packageId} --accept-source-agreements`);
  return result.exitCode === 0 && result.stdout.includes(packageId);
}

/**
 * Ensure scoop is installed (fallback package manager).
 */
export async function ensureScoop(): Promise<void> {
  if (await commandExists('scoop')) return;

  const result = await exec(
    'Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser -Force; irm get.scoop.sh | iex',
    { timeout: 120_000 }
  );

  if (result.exitCode !== 0) {
    throw new Error(`Failed to install Scoop: ${result.stderr}`);
  }
}

/**
 * Install a package via Scoop.
 */
export async function scoopInstall(
  packageName: string,
  options: { bucket?: string; onProgress?: (line: string) => void } = {}
): Promise<void> {
  if (options.bucket) {
    await exec(`scoop bucket add ${options.bucket}`);
  }

  if (options.onProgress) {
    const exitCode = await spawnWithProgress('scoop', ['install', packageName], options.onProgress);
    if (exitCode !== 0) {
      throw new Error(`scoop install ${packageName} failed with exit code ${exitCode}`);
    }
  } else {
    const result = await exec(`scoop install ${packageName}`, { timeout: 300_000 });
    if (result.exitCode !== 0) {
      throw new Error(`scoop install ${packageName} failed: ${result.stderr}`);
    }
  }
}

/**
 * Check if a Scoop package is installed.
 */
export async function scoopIsInstalled(packageName: string): Promise<boolean> {
  const result = await exec(`scoop list ${packageName}`);
  return result.exitCode === 0 && result.stdout.includes(packageName);
}

/**
 * Refresh the PATH in the current process (Windows).
 * After installing tools via winget, the PATH may not be updated in the current session.
 */
export async function refreshPath(): Promise<void> {
  const result = await exec(
    '[System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")'
  );
  if (result.exitCode === 0 && result.stdout) {
    process.env['PATH'] = result.stdout;
  }
}
