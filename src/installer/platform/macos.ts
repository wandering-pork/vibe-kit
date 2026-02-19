import { exec, commandExists, spawnWithProgress } from './common.js';

/**
 * Ensure Homebrew is installed on macOS.
 */
export async function ensureHomebrew(): Promise<void> {
  if (await commandExists('brew')) return;

  const installScript = '/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"';
  const result = await exec(installScript, { timeout: 300_000 });

  if (result.exitCode !== 0) {
    throw new Error(`Failed to install Homebrew: ${result.stderr}`);
  }

  // Add Homebrew to PATH for Apple Silicon
  const shellProfile = process.env['SHELL']?.includes('zsh')
    ? `${process.env['HOME']}/.zprofile`
    : `${process.env['HOME']}/.bash_profile`;

  await exec(`echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ${shellProfile}`);
  await exec('eval "$(/opt/homebrew/bin/brew shellenv)"');
}

/**
 * Install a package via Homebrew.
 */
export async function brewInstall(
  formulaOrCask: string,
  options: { cask?: boolean; onProgress?: (line: string) => void } = {}
): Promise<void> {
  const cmd = options.cask ? 'brew install --cask' : 'brew install';
  const fullCmd = `${cmd} ${formulaOrCask}`;

  if (options.onProgress) {
    const exitCode = await spawnWithProgress('brew', [
      'install',
      ...(options.cask ? ['--cask'] : []),
      formulaOrCask,
    ], options.onProgress);

    if (exitCode !== 0) {
      throw new Error(`brew install ${formulaOrCask} failed with exit code ${exitCode}`);
    }
  } else {
    const result = await exec(fullCmd, { timeout: 300_000 });
    if (result.exitCode !== 0) {
      throw new Error(`brew install ${formulaOrCask} failed: ${result.stderr}`);
    }
  }
}

/**
 * Check if a Homebrew formula/cask is installed.
 */
export async function brewIsInstalled(formulaOrCask: string): Promise<boolean> {
  const result = await exec(`brew list ${formulaOrCask} 2>/dev/null`);
  return result.exitCode === 0;
}
