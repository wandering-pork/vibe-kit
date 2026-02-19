import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { exec } from '../platform/common.js';

// ── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Detect which shell profile file to append to on Unix-like systems.
 * Prefers ~/.zshrc on macOS, falls back to ~/.bash_profile or ~/.bashrc.
 */
async function getShellProfile(): Promise<string> {
  const home = os.homedir();

  // On macOS, zsh is the default shell since Catalina.
  if (process.platform === 'darwin') {
    const zshrc = path.join(home, '.zshrc');
    try {
      await fs.access(zshrc);
      return zshrc;
    } catch {
      // Create .zshrc if it doesn't exist — macOS defaults to zsh.
      return zshrc;
    }
  }

  // On Linux, try .bashrc first, then .bash_profile
  const bashrc = path.join(home, '.bashrc');
  try {
    await fs.access(bashrc);
    return bashrc;
  } catch {
    return path.join(home, '.bash_profile');
  }
}

/**
 * Check whether a shell profile already exports a given variable.
 */
async function profileHasExport(profilePath: string, varName: string): Promise<boolean> {
  try {
    const content = await fs.readFile(profilePath, 'utf-8');
    // Match lines like: export VAR_NAME=...
    const regex = new RegExp(`^\\s*export\\s+${varName}=`, 'm');
    return regex.test(content);
  } catch {
    return false;
  }
}

// ── Public API ──────────────────────────────────────────────────────────────

/**
 * Persist API keys as environment variables so they are available in
 * future shell sessions and for MCP servers launched by Claude Code.
 *
 * - macOS / Linux: appends `export KEY=value` lines to the shell profile.
 * - Windows: uses `setx` to set user-level environment variables.
 *
 * Existing exports for the same variable name are **not** duplicated.
 */
export async function setupEnvironment(apiKeys: Record<string, string>): Promise<void> {
  const entries = Object.entries(apiKeys).filter(([, value]) => value.length > 0);
  if (entries.length === 0) return;

  if (process.platform === 'win32') {
    await setupWindows(entries);
  } else {
    await setupUnix(entries);
  }

  // Also inject into the current process so subsequent installer steps
  // (e.g. MCP server health checks) can see them immediately.
  for (const [key, value] of entries) {
    process.env[key] = value;
  }
}

// ── Platform-specific implementations ───────────────────────────────────────

async function setupWindows(entries: [string, string][]): Promise<void> {
  for (const [key, value] of entries) {
    // setx sets a user-level env var (persisted across sessions).
    // Value is quoted to handle spaces / special chars.
    const result = await exec(`setx ${key} "${value}"`);
    if (result.exitCode !== 0) {
      console.error(`[env-setup] Failed to set ${key} via setx: ${result.stderr}`);
    }
  }
}

async function setupUnix(entries: [string, string][]): Promise<void> {
  const profilePath = await getShellProfile();

  const linesToAppend: string[] = [];

  for (const [key, value] of entries) {
    const alreadySet = await profileHasExport(profilePath, key);
    if (alreadySet) {
      // Skip — don't duplicate. User can manually update if needed.
      continue;
    }
    // Escape single quotes inside the value for safe shell quoting.
    const escaped = value.replace(/'/g, `'\\''`);
    linesToAppend.push(`export ${key}='${escaped}'`);
  }

  if (linesToAppend.length === 0) return;

  const block = [
    '',
    '# ── Added by ai-packaged installer ──',
    ...linesToAppend,
    '',
  ].join('\n');

  await fs.appendFile(profilePath, block, 'utf-8');
}
