import { EventEmitter } from 'node:events';
import { detectPlatform } from './platform/detect.js';
import { ensureHomebrew } from './platform/macos.js';
import { refreshPath } from './platform/windows.js';
import type {
  InstallPlan,
  ProgressEvent,
  ToolId,
  ToolStatus,
  PlatformInfo,
  MCPServerId,
} from './types.js';
import { getToolInstaller } from './tools/index.js';
import { generateClaudeJson } from './config/claude-json.js';
import { generateSettingsJson } from './config/settings-json.js';
import { generateClaudeMd } from './config/claude-md.js';
import { setupEnvironment } from './config/env-setup.js';

export class Orchestrator extends EventEmitter {
  private platform: PlatformInfo | null = null;

  private emit_progress(event: ProgressEvent): void {
    this.emit('progress', event);
  }

  /**
   * Run the full installation sequence.
   */
  async run(plan: InstallPlan): Promise<void> {
    try {
      // Phase 1: Detect platform
      this.emit_progress({
        type: 'phase',
        phase: 'Detecting platform...',
        timestamp: Date.now(),
      });
      this.platform = await detectPlatform();

      // Phase 2: Ensure package manager
      this.emit_progress({
        type: 'phase',
        phase: 'Setting up package manager...',
        timestamp: Date.now(),
      });
      await this.ensurePackageManager();

      // Phase 3: Install tools
      this.emit_progress({
        type: 'phase',
        phase: 'Installing development tools...',
        timestamp: Date.now(),
      });
      await this.installTools(plan.tools);

      // Phase 4: Set up environment variables
      this.emit_progress({
        type: 'phase',
        phase: 'Configuring environment...',
        timestamp: Date.now(),
      });
      await setupEnvironment(plan.apiKeys);

      // Phase 5: Generate configs
      this.emit_progress({
        type: 'phase',
        phase: 'Generating Claude Code configuration...',
        timestamp: Date.now(),
      });
      await this.generateConfigs(plan);

      // Done
      this.emit_progress({
        type: 'complete',
        complete: {
          success: true,
          summary: `Successfully installed ${plan.tools.length} tools and configured ${plan.mcpServers.length} MCP servers.`,
        },
        timestamp: Date.now(),
      });
    } catch (err: any) {
      this.emit_progress({
        type: 'error',
        error: {
          message: err.message ?? String(err),
          recoverable: false,
        },
        timestamp: Date.now(),
      });
      throw err;
    }
  }

  private async ensurePackageManager(): Promise<void> {
    if (!this.platform) throw new Error('Platform not detected');

    if (this.platform.platform === 'macos') {
      await ensureHomebrew();
    } else if (this.platform.platform === 'windows') {
      await refreshPath();
    }
  }

  private async installTools(toolIds: ToolId[]): Promise<void> {
    for (const toolId of toolIds) {
      const installer = getToolInstaller(toolId);

      // Check if already installed
      this.emit_progress({
        type: 'tool',
        tool: { toolId, status: 'checking', message: `Checking ${installer.name}...` },
        timestamp: Date.now(),
      });

      const checkResult = await installer.check();

      if (checkResult.installed) {
        this.emit_progress({
          type: 'tool',
          tool: {
            toolId,
            status: 'installed',
            message: `${installer.name} already installed`,
            version: checkResult.version,
          },
          timestamp: Date.now(),
        });
        continue;
      }

      // Install
      this.emit_progress({
        type: 'tool',
        tool: { toolId, status: 'installing', message: `Installing ${installer.name}...` },
        timestamp: Date.now(),
      });

      try {
        await installer.install();

        // Verify
        const verified = await installer.verify();
        if (!verified) {
          throw new Error(`${installer.name} installed but verification failed`);
        }

        const postCheck = await installer.check();
        this.emit_progress({
          type: 'tool',
          tool: {
            toolId,
            status: 'installed',
            message: `${installer.name} installed successfully`,
            version: postCheck.version,
          },
          timestamp: Date.now(),
        });
      } catch (err: any) {
        this.emit_progress({
          type: 'tool',
          tool: {
            toolId,
            status: 'failed',
            message: `Failed to install ${installer.name}`,
            error: err.message,
          },
          timestamp: Date.now(),
        });
        // Continue with other tools — don't fail the whole process
      }
    }
  }

  private async generateConfigs(plan: InstallPlan): Promise<void> {
    // Generate claude.json (MCP servers)
    this.emit_progress({
      type: 'config',
      config: { file: '~/.claude.json', status: 'writing', message: 'Configuring MCP servers...' },
      timestamp: Date.now(),
    });
    await generateClaudeJson(plan);
    this.emit_progress({
      type: 'config',
      config: { file: '~/.claude.json', status: 'done', message: 'MCP servers configured' },
      timestamp: Date.now(),
    });

    // Generate settings.json
    this.emit_progress({
      type: 'config',
      config: { file: '~/.claude/settings.json', status: 'writing', message: 'Setting permissions...' },
      timestamp: Date.now(),
    });
    await generateSettingsJson(plan.permissionPreset);
    this.emit_progress({
      type: 'config',
      config: { file: '~/.claude/settings.json', status: 'done', message: 'Permissions configured' },
      timestamp: Date.now(),
    });

    // Generate CLAUDE.md
    this.emit_progress({
      type: 'config',
      config: { file: '~/.claude/CLAUDE.md', status: 'writing', message: 'Writing global instructions...' },
      timestamp: Date.now(),
    });
    await generateClaudeMd(plan.stack);
    this.emit_progress({
      type: 'config',
      config: { file: '~/.claude/CLAUDE.md', status: 'done', message: 'Global instructions written' },
      timestamp: Date.now(),
    });
  }
}
