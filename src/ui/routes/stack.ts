import { Router } from 'express';
import {
  STACK_TOOLS,
  STACK_MCP_SERVERS,
  type StackType,
} from '../../installer/types.js';

export const stackRoutes = Router();

/**
 * GET / - Returns available stacks with their tool and MCP server lists.
 */
stackRoutes.get('/', (_req, res) => {
  const stackTypes: Exclude<StackType, 'custom'>[] = [
    'web',
    'mobile',
    'gamedev',
    'fullstack',
  ];

  const stacks = stackTypes.map((id) => ({
    id,
    tools: STACK_TOOLS[id],
    mcpServers: STACK_MCP_SERVERS[id],
  }));

  // Include custom as an option with empty defaults
  stacks.push({
    id: 'custom' as Exclude<StackType, 'custom'>,
    tools: [],
    mcpServers: [],
  });

  res.json({ stacks });
});
