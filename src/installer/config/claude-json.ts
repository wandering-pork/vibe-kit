import path from 'node:path';
import os from 'node:os';
import { readJsonFile, writeJsonFile, backupFile, ensureDir } from '../platform/common.js';
import type { InstallPlan, MCPServerId } from '../types.js';

// ── MCP Server Definitions ──────────────────────────────────────────────────

interface MCPEntry {
  command: string;
  args: string[];
  env?: Record<string, string>;
}

const MCP_SERVER_REGISTRY: Record<MCPServerId, { args: string[]; envKeys: string[] }> = {
  filesystem:    { args: ['-y', '@anthropic-ai/mcp-filesystem'],    envKeys: [] },
  github:        { args: ['-y', '@anthropic-ai/mcp-github'],        envKeys: ['GITHUB_TOKEN'] },
  fetch:         { args: ['-y', '@anthropic-ai/mcp-fetch'],         envKeys: [] },
  memory:        { args: ['-y', '@anthropic-ai/mcp-memory'],        envKeys: [] },
  vercel:        { args: ['-y', 'vercel-mcp'],                      envKeys: ['VERCEL_TOKEN'] },
  'brave-search':{ args: ['-y', '@anthropic-ai/mcp-brave-search'],  envKeys: ['BRAVE_API_KEY'] },
  playwright:    { args: ['-y', '@anthropic-ai/mcp-playwright'],    envKeys: [] },
  supabase:      { args: ['-y', '@anthropic-ai/mcp-supabase'],      envKeys: ['SUPABASE_ACCESS_TOKEN'] },
  expo:          { args: ['-y', '@anthropic-ai/mcp-expo'],          envKeys: ['EXPO_ACCESS_TOKEN'] },
  'react-native':{ args: ['-y', '@anthropic-ai/mcp-react-native'], envKeys: [] },
  notion:        { args: ['-y', '@anthropic-ai/mcp-notion'],        envKeys: ['NOTION_API_KEY'] },
  context7:      { args: ['-y', '@anthropic-ai/mcp-context7'],      envKeys: [] },
};

// ── Public API ──────────────────────────────────────────────────────────────

/**
 * Build the claude.json MCP entry for a single server.
 * Only includes `env` when there are keys that have actual values provided.
 */
export function getMCPServerEntry(
  serverId: MCPServerId,
  apiKeys: Record<string, string>,
): MCPEntry {
  const def = MCP_SERVER_REGISTRY[serverId];
  if (!def) {
    throw new Error(`Unknown MCP server id: ${serverId}`);
  }

  const entry: MCPEntry = {
    command: 'npx',
    args: [...def.args],
  };

  // Only attach env vars that the caller actually provided a value for.
  if (def.envKeys.length > 0) {
    const env: Record<string, string> = {};
    for (const key of def.envKeys) {
      if (apiKeys[key]) {
        env[key] = apiKeys[key];
      }
    }
    if (Object.keys(env).length > 0) {
      entry.env = env;
    }
  }

  return entry;
}

/**
 * Generate (or update) ~/.claude.json with MCP server configurations
 * derived from the provided install plan.
 */
export async function generateClaudeJson(plan: InstallPlan): Promise<void> {
  const claudeJsonPath = path.join(os.homedir(), '.claude.json');
  const backupDir = path.join(os.homedir(), '.ai-packaged', 'backups');

  // 1. Read existing file (may be null)
  const existing = await readJsonFile<Record<string, any>>(claudeJsonPath);

  // 2. Back up if it already exists
  await backupFile(claudeJsonPath, backupDir);

  // 3. Build the mcpServers map from the plan
  const mcpServers: Record<string, MCPEntry> = {};
  for (const serverId of plan.mcpServers) {
    mcpServers[serverId] = getMCPServerEntry(serverId, plan.apiKeys);
  }

  // 4. Merge with existing content (existing values are preserved, new ones added)
  const merged: Record<string, any> = {
    ...(existing ?? {}),
    mcpServers: {
      ...(existing?.mcpServers ?? {}),
      ...mcpServers,
    },
  };

  // 5. Ensure parent dir exists and write
  await ensureDir(path.dirname(claudeJsonPath));
  await writeJsonFile(claudeJsonPath, merged);
}
