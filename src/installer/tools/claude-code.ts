import { commandExists, getVersion, exec } from '../platform/common.js';
import type { ToolDefinition, ToolCheckResult } from '../types.js';

export const claudeCodeInstaller: ToolDefinition = {
  id: 'claude-code',
  name: 'Claude Code',
  description: 'Anthropic CLI for AI-assisted development',
  required: true,

  async check(): Promise<ToolCheckResult> {
    const version = await getVersion('claude');
    return {
      installed: version !== null,
      version: version ?? undefined,
    };
  },

  async install(): Promise<void> {
    const result = await exec('npm install -g @anthropic-ai/claude-code');
    if (result.exitCode !== 0) {
      throw new Error(`Failed to install Claude Code: ${result.stderr}`);
    }
  },

  async verify(): Promise<boolean> {
    return commandExists('claude');
  },
};
