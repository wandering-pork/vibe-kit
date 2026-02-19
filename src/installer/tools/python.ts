import { commandExists, getVersion, exec } from '../platform/common.js';
import type { ToolDefinition, ToolCheckResult } from '../types.js';
import { brewInstall } from '../platform/macos.js';
import { wingetInstall, refreshPath } from '../platform/windows.js';

export const pythonInstaller: ToolDefinition = {
  id: 'python',
  name: 'Python',
  description: 'Python programming language runtime (optional)',
  required: false,

  async check(): Promise<ToolCheckResult> {
    // Try python3 first, then fall back to python
    let version = await getVersion('python3');
    if (version !== null) {
      return { installed: true, version };
    }

    version = await getVersion('python');
    if (version !== null) {
      return { installed: true, version };
    }

    return { installed: false };
  },

  async install(): Promise<void> {
    if (process.platform === 'darwin') {
      await brewInstall('python');
    } else if (process.platform === 'win32') {
      await wingetInstall('Python.Python.3.12');
      await refreshPath();
    } else {
      throw new Error('Unsupported platform for automatic Python installation');
    }
  },

  async verify(): Promise<boolean> {
    return (await commandExists('python3')) || (await commandExists('python'));
  },
};
