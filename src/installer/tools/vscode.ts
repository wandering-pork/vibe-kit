import { commandExists, getVersion, exec } from '../platform/common.js';
import type { ToolDefinition, ToolCheckResult } from '../types.js';
import { brewInstall } from '../platform/macos.js';
import { wingetInstall, refreshPath } from '../platform/windows.js';

export const vscodeInstaller: ToolDefinition = {
  id: 'vscode',
  name: 'Visual Studio Code',
  description: 'Code editor with Claude Code extension support',
  required: true,

  async check(): Promise<ToolCheckResult> {
    const version = await getVersion('code');
    return {
      installed: version !== null,
      version: version ?? undefined,
    };
  },

  async install(): Promise<void> {
    if (process.platform === 'darwin') {
      await brewInstall('visual-studio-code', { cask: true });
    } else if (process.platform === 'win32') {
      await wingetInstall('Microsoft.VisualStudioCode');
      await refreshPath();
    } else {
      throw new Error('Unsupported platform for automatic VS Code installation');
    }

    // Install the Claude Code VS Code extension
    const extResult = await exec('code --install-extension anthropic.claude-code');
    if (extResult.exitCode !== 0) {
      // Non-fatal: VS Code is installed but the extension failed
      console.warn(`Warning: Failed to install Claude Code VS Code extension: ${extResult.stderr}`);
    }
  },

  async verify(): Promise<boolean> {
    return commandExists('code');
  },
};
