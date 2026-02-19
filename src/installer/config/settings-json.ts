import path from 'node:path';
import os from 'node:os';
import { readJsonFile, writeJsonFile, backupFile, ensureDir } from '../platform/common.js';
import type { PermissionPreset } from '../types.js';

// ── Permission Presets ──────────────────────────────────────────────────────

interface SettingsData {
  permissions?: {
    allow?: string[];
    deny?: string[];
  };
  [key: string]: unknown;
}

/**
 * The "permissive" preset grants broad tool access so Claude Code can
 * operate without constant confirmation dialogs. Suited for personal
 * machines where the user trusts the agent.
 */
const PERMISSIVE_SETTINGS: SettingsData = {
  permissions: {
    allow: [
      'Bash(npm*)',
      'Bash(npx*)',
      'Bash(pnpm*)',
      'Bash(node*)',
      'Bash(git*)',
      'Bash(gh*)',
      'Bash(ls*)',
      'Bash(cat*)',
      'Bash(mkdir*)',
      'Bash(cp*)',
      'Bash(mv*)',
      'Bash(rm*)',
      'Bash(find*)',
      'Bash(grep*)',
      'Bash(echo*)',
      'Bash(cd*)',
      'Bash(pwd)',
      'Bash(which*)',
      'Bash(python*)',
      'Bash(pip*)',
      'Read',
      'Write',
      'Edit',
      'Glob',
      'Grep',
      'WebFetch',
      'WebSearch',
      'NotebookEdit',
    ],
    deny: [],
  },
};

/**
 * The "cautious" preset requires user confirmation for most write
 * operations. Read-only tools are allowed freely.
 */
const CAUTIOUS_SETTINGS: SettingsData = {
  permissions: {
    allow: [
      'Read',
      'Glob',
      'Grep',
      'WebFetch',
      'WebSearch',
      'Bash(ls*)',
      'Bash(cat*)',
      'Bash(pwd)',
      'Bash(which*)',
      'Bash(git status*)',
      'Bash(git log*)',
      'Bash(git diff*)',
    ],
    deny: [],
  },
};

const PRESET_MAP: Record<PermissionPreset, SettingsData> = {
  permissive: PERMISSIVE_SETTINGS,
  cautious: CAUTIOUS_SETTINGS,
};

// ── Public API ──────────────────────────────────────────────────────────────

/**
 * Generate (or update) ~/.claude/settings.json with the chosen
 * permission preset. Existing settings are preserved; only the
 * `permissions` block is overwritten.
 */
export async function generateSettingsJson(preset: PermissionPreset): Promise<void> {
  const claudeDir = path.join(os.homedir(), '.claude');
  const settingsPath = path.join(claudeDir, 'settings.json');
  const backupDir = path.join(os.homedir(), '.ai-packaged', 'backups');

  // 1. Read existing settings
  const existing = await readJsonFile<SettingsData>(settingsPath);

  // 2. Back up if it exists
  await backupFile(settingsPath, backupDir);

  // 3. Merge: keep all existing keys, overlay permissions from preset
  const presetData = PRESET_MAP[preset];
  const merged: SettingsData = {
    ...(existing ?? {}),
    permissions: {
      allow: [
        ...new Set([
          ...(existing?.permissions?.allow ?? []),
          ...(presetData.permissions?.allow ?? []),
        ]),
      ],
      deny: [
        ...new Set([
          ...(existing?.permissions?.deny ?? []),
          ...(presetData.permissions?.deny ?? []),
        ]),
      ],
    },
  };

  // 4. Write
  await ensureDir(claudeDir);
  await writeJsonFile(settingsPath, merged);
}
