import { commandExists, getVersion, exec } from '../platform/common.js';
import type { ToolDefinition, ToolCheckResult } from '../types.js';
import { brewInstall } from '../platform/macos.js';
import { wingetInstall, refreshPath } from '../platform/windows.js';

export const nodeInstaller: ToolDefinition = {
  id: 'node',
  name: 'Node.js',
  description: 'JavaScript runtime required for npm packages and Claude Code',
  required: true,

  async check(): Promise<ToolCheckResult> {
    const version = await getVersion('node');
    return {
      installed: version !== null,
      version: version ?? undefined,
    };
  },

  async install(): Promise<void> {
    if (process.platform === 'darwin') {
      await brewInstall('node');
    } else if (process.platform === 'win32') {
      await wingetInstall('OpenJS.NodeJS.LTS');
      await refreshPath();
    } else {
      throw new Error('Unsupported platform for automatic Node.js installation');
    }
  },

  async verify(): Promise<boolean> {
    return commandExists('node');
  },
};
