import { commandExists, getVersion, exec } from '../platform/common.js';
import type { ToolDefinition, ToolCheckResult } from '../types.js';
import { brewInstall } from '../platform/macos.js';
import { wingetInstall, refreshPath } from '../platform/windows.js';

export const gitInstaller: ToolDefinition = {
  id: 'git',
  name: 'Git',
  description: 'Version control system for source code management',
  required: true,

  async check(): Promise<ToolCheckResult> {
    const version = await getVersion('git');
    return {
      installed: version !== null,
      version: version ?? undefined,
    };
  },

  async install(): Promise<void> {
    if (process.platform === 'darwin') {
      await brewInstall('git');
    } else if (process.platform === 'win32') {
      await wingetInstall('Git.Git');
      await refreshPath();
    } else {
      throw new Error('Unsupported platform for automatic Git installation');
    }
  },

  async verify(): Promise<boolean> {
    return commandExists('git');
  },
};
