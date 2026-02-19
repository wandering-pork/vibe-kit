// ── Stack Types ──────────────────────────────────────────────────────────────

export type StackType = 'web' | 'mobile' | 'gamedev' | 'fullstack' | 'custom';

export type PermissionPreset = 'permissive' | 'cautious';

// ── Tool Types ───────────────────────────────────────────────────────────────

export type ToolId =
  | 'node'
  | 'pnpm'
  | 'git'
  | 'vscode'
  | 'claude-code'
  | 'gh-cli'
  | 'python';

export interface ToolDefinition {
  id: ToolId;
  name: string;
  description: string;
  required: boolean; // true = always installed, false = optional
  check: () => Promise<ToolCheckResult>;
  install: () => Promise<void>;
  verify: () => Promise<boolean>;
}

export interface ToolCheckResult {
  installed: boolean;
  version?: string;
  path?: string;
}

export type ToolStatus = 'pending' | 'checking' | 'installed' | 'installing' | 'failed' | 'skipped';

export interface ToolProgress {
  toolId: ToolId;
  status: ToolStatus;
  message: string;
  version?: string;
  error?: string;
}

// ── MCP Server Types ─────────────────────────────────────────────────────────

export type MCPServerId =
  | 'filesystem'
  | 'github'
  | 'fetch'
  | 'memory'
  | 'vercel'
  | 'brave-search'
  | 'playwright'
  | 'supabase'
  | 'expo'
  | 'react-native'
  | 'notion'
  | 'context7';

export interface MCPServerConfig {
  id: MCPServerId;
  name: string;
  description: string;
  npmPackage: string;
  command: string;
  args: string[];
  env?: Record<string, string>; // env var name → description or placeholder
  requiredKeys: APIKeyRequirement[];
  stacks: StackType[]; // which stacks include this by default
}

export interface APIKeyRequirement {
  key: string;           // env var name, e.g. ANTHROPIC_API_KEY
  name: string;          // display name
  description: string;   // what it's for
  required: boolean;     // true = MCP won't work without it
  url: string;           // where to get the key
  validate?: (key: string) => Promise<boolean>;
}

// ── Install Plan ─────────────────────────────────────────────────────────────

export interface InstallPlan {
  stack: StackType;
  tools: ToolId[];
  mcpServers: MCPServerId[];
  permissionPreset: PermissionPreset;
  apiKeys: Record<string, string>; // env var name → value
}

// ── Platform Types ───────────────────────────────────────────────────────────

export type Platform = 'macos' | 'windows' | 'linux';

export type PackageManager = 'brew' | 'winget' | 'scoop' | 'apt' | 'dnf';

export interface PlatformInfo {
  platform: Platform;
  arch: 'x64' | 'arm64';
  availablePackageManagers: PackageManager[];
  preferredPackageManager: PackageManager;
  shell: string;
  homeDir: string;
  pathSeparator: string;
}

// ── Progress Events (SSE) ────────────────────────────────────────────────────

export type ProgressEventType =
  | 'phase'
  | 'tool'
  | 'mcp'
  | 'config'
  | 'complete'
  | 'error';

export interface ProgressEvent {
  type: ProgressEventType;
  phase?: string;
  tool?: ToolProgress;
  mcp?: { id: MCPServerId; status: 'configuring' | 'done' | 'failed'; message: string };
  config?: { file: string; status: 'writing' | 'done'; message: string };
  complete?: { success: boolean; summary: string };
  error?: { message: string; recoverable: boolean };
  timestamp: number;
}

// ── Stack → Tools/MCP Mapping ────────────────────────────────────────────────

export const STACK_TOOLS: Record<Exclude<StackType, 'custom'>, ToolId[]> = {
  web: ['node', 'pnpm', 'git', 'vscode', 'claude-code', 'gh-cli'],
  mobile: ['node', 'pnpm', 'git', 'vscode', 'claude-code', 'gh-cli'],
  gamedev: ['node', 'pnpm', 'git', 'vscode', 'claude-code', 'gh-cli'],
  fullstack: ['node', 'pnpm', 'git', 'vscode', 'claude-code', 'gh-cli', 'python'],
};

export const STACK_MCP_SERVERS: Record<Exclude<StackType, 'custom'>, MCPServerId[]> = {
  web: ['filesystem', 'github', 'fetch', 'memory', 'vercel', 'brave-search', 'playwright', 'supabase'],
  mobile: ['filesystem', 'github', 'fetch', 'memory', 'expo', 'react-native'],
  gamedev: ['filesystem', 'github', 'fetch', 'memory', 'brave-search'],
  fullstack: ['filesystem', 'github', 'fetch', 'memory', 'vercel', 'brave-search', 'playwright', 'supabase', 'expo', 'react-native'],
};
