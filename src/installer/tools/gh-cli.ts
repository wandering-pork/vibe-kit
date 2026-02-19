import { commandExists, getVersion, exec } from '../platform/common.js';
import type { ToolDefinition, ToolCheckResult } from '../types.js';
import { brewInstall } from '../platform/macos.js';
import { wingetInstall, refreshPath } from '../platform/windows.js';

export const ghCliInstaller: ToolDefinition = {
  id: 'gh-cli',
  name: 'GitHub CLI',
  description: 'GitHub command-line interface for repository management',
  required: true,

  async check(): Promise<ToolCheckResult> {
    const version = await getVersion('gh');
    return {
      installed: version !== null,
      version: version ?? undefined,
    };
  },

  async install(): Promise<void> {
    if (process.platform === 'darwin') {
      await brewInstall('gh');
    } else if (process.platform === 'win32') {
      await wingetInstall('GitHub.cli');
      await refreshPath();
    } else {
      throw new Error('Unsupported platform for automatic GitHub CLI installation');
    }
  },

  async verify(): Promise<boolean> {
    return commandExists('gh');
  },
};
