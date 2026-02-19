import { Router } from 'express';
import type { MCPServerId } from '../../installer/types.js';

export const mcpRoutes = Router();

// Inline MCP server metadata — no filesystem reads needed (works in pkg binary)
const MCP_SERVERS = [
  { id: 'filesystem', name: 'Filesystem', description: 'Read, write, and manage files on your local machine', requiredKeys: [], stacks: ['web', 'mobile', 'gamedev', 'fullstack'] },
  { id: 'github', name: 'GitHub', description: 'Create repos, manage issues/PRs, search code on GitHub', requiredKeys: [{ key: 'GITHUB_TOKEN', name: 'GitHub Token', description: 'Personal access token for GitHub API access', required: true, url: 'https://github.com/settings/tokens' }], stacks: ['web', 'mobile', 'gamedev', 'fullstack'] },
  { id: 'fetch', name: 'Fetch', description: 'Fetch and parse web content, APIs, and documentation', requiredKeys: [], stacks: ['web', 'mobile', 'gamedev', 'fullstack'] },
  { id: 'memory', name: 'Memory', description: 'Persistent knowledge graph for storing and retrieving information across sessions', requiredKeys: [], stacks: ['web', 'mobile', 'gamedev', 'fullstack'] },
  { id: 'vercel', name: 'Vercel', description: 'Deploy and manage Vercel projects, check deployments and logs', requiredKeys: [{ key: 'VERCEL_TOKEN', name: 'Vercel Token', description: 'API token for managing Vercel deployments', required: true, url: 'https://vercel.com/account/tokens' }], stacks: ['web', 'fullstack'] },
  { id: 'brave-search', name: 'Brave Search', description: 'Search the web using Brave Search API for up-to-date information', requiredKeys: [{ key: 'BRAVE_API_KEY', name: 'Brave Search API Key', description: 'API key for Brave Search web queries', required: true, url: 'https://brave.com/search/api/' }], stacks: ['web', 'gamedev', 'fullstack'] },
  { id: 'playwright', name: 'Playwright', description: 'Browser automation for testing, scraping, and interacting with web pages', requiredKeys: [], stacks: ['web', 'fullstack'] },
  { id: 'supabase', name: 'Supabase', description: 'Manage Supabase databases, auth, and storage', requiredKeys: [{ key: 'SUPABASE_ACCESS_TOKEN', name: 'Supabase Access Token', description: 'Access token for Supabase project management', required: true, url: 'https://supabase.com/dashboard/account/tokens' }], stacks: ['web', 'fullstack'] },
  { id: 'expo', name: 'Expo', description: 'Manage Expo projects, builds, and deployments for React Native', requiredKeys: [{ key: 'EXPO_ACCESS_TOKEN', name: 'Expo Access Token', description: 'Access token for Expo build and deployment services', required: true, url: 'https://expo.dev/accounts/[account]/settings/access-tokens' }], stacks: ['mobile', 'fullstack'] },
  { id: 'react-native', name: 'React Native', description: 'React Native development tools and documentation access', requiredKeys: [], stacks: ['mobile', 'fullstack'] },
  { id: 'notion', name: 'Notion', description: 'Read and manage Notion pages, databases, and content', requiredKeys: [{ key: 'NOTION_API_KEY', name: 'Notion API Key', description: 'Internal integration token for Notion API access', required: true, url: 'https://www.notion.so/my-integrations' }], stacks: [] },
  { id: 'context7', name: 'Context7', description: 'Access up-to-date documentation for any library or framework', requiredKeys: [], stacks: [] },
];

const KNOWN_IDS = new Set(MCP_SERVERS.map((s) => s.id));

/**
 * GET / - Returns all available MCP servers with metadata.
 */
mcpRoutes.get('/', (_req, res) => {
  res.json({ servers: MCP_SERVERS });
});

/**
 * POST /validate - Validates a set of selected MCP server IDs.
 */
mcpRoutes.post('/validate', (req, res) => {
  const { serverIds } = req.body as { serverIds?: MCPServerId[] };

  if (!Array.isArray(serverIds)) {
    res.status(400).json({ valid: false, error: 'serverIds must be an array' });
    return;
  }

  const unknownIds = serverIds.filter((id) => !KNOWN_IDS.has(id));

  if (unknownIds.length > 0) {
    res.status(400).json({
      valid: false,
      error: `Unknown MCP server IDs: ${unknownIds.join(', ')}`,
      unknownIds,
    });
    return;
  }

  const selectedConfigs = MCP_SERVERS.filter((c) => serverIds.includes(c.id as MCPServerId));
  const requiredKeys = selectedConfigs.flatMap((c) => c.requiredKeys);

  res.json({ valid: true, requiredKeys });
});
