import { commandExists, getVersion, exec } from '../platform/common.js';
import type { ToolDefinition, ToolCheckResult } from '../types.js';

export const pnpmInstaller: ToolDefinition = {
  id: 'pnpm',
  name: 'pnpm',
  description: 'Fast, disk space efficient package manager for Node.js',
  required: true,

  async check(): Promise<ToolCheckResult> {
    const version = await getVersion('pnpm');
    return {
      installed: version !== null,
      version: version ?? undefined,
    };
  },

  async install(): Promise<void> {
    const result = await exec('npm install -g pnpm');
    if (result.exitCode !== 0) {
      throw new Error(`Failed to install pnpm: ${result.stderr}`);
    }
  },

  async verify(): Promise<boolean> {
    return commandExists('pnpm');
  },
};
