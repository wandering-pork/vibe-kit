import type { ToolDefinition, ToolId } from '../types.js';
import { nodeInstaller } from './node.js';
import { gitInstaller } from './git.js';
import { pnpmInstaller } from './pnpm.js';
import { claudeCodeInstaller } from './claude-code.js';
import { ghCliInstaller } from './gh-cli.js';
import { pythonInstaller } from './python.js';
import { vscodeInstaller } from './vscode.js';

export { nodeInstaller } from './node.js';
export { gitInstaller } from './git.js';
export { pnpmInstaller } from './pnpm.js';
export { claudeCodeInstaller } from './claude-code.js';
export { ghCliInstaller } from './gh-cli.js';
export { pythonInstaller } from './python.js';
export { vscodeInstaller } from './vscode.js';

/**
 * All available tool installers in recommended installation order.
 */
export const ALL_TOOL_INSTALLERS: ToolDefinition[] = [
  nodeInstaller,
  gitInstaller,
  pnpmInstaller,
  claudeCodeInstaller,
  ghCliInstaller,
  pythonInstaller,
  vscodeInstaller,
];

const installerMap = new Map<ToolId, ToolDefinition>(
  ALL_TOOL_INSTALLERS.map((t) => [t.id, t])
);

/**
 * Get a tool installer by its ID.
 * Throws if the tool ID is not recognized.
 */
export function getToolInstaller(id: ToolId): ToolDefinition {
  const installer = installerMap.get(id);
  if (!installer) {
    throw new Error(`Unknown tool ID: ${id}`);
  }
  return installer;
}
