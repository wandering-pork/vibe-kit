import { startServer } from '../ui/server.js';
import { Orchestrator } from '../installer/orchestrator.js';
import { detectPlatform } from '../installer/platform/detect.js';
import type { InstallPlan, StackType, PermissionPreset } from '../installer/types.js';
import { STACK_TOOLS, STACK_MCP_SERVERS } from '../installer/types.js';

const args = process.argv.slice(2);

const HELP = `
⚡ AI Packaged — Bootstrap your machine for AI-assisted development

Usage:
  ai-packaged              Launch the setup wizard (web UI)
  ai-packaged --headless   Run in headless mode (CLI prompts)
  ai-packaged --help       Show this help message
  ai-packaged --version    Show version

Options:
  --port <number>    Port for the wizard UI (default: 3456)
  --stack <type>     Pre-select stack: web, mobile, gamedev, fullstack
  --no-open          Don't auto-open the browser
`;

async function main() {
  if (args.includes('--help') || args.includes('-h')) {
    console.log(HELP);
    process.exit(0);
  }

  if (args.includes('--version') || args.includes('-v')) {
    console.log('ai-packaged v0.1.0');
    process.exit(0);
  }

  const portFlag = args.indexOf('--port');
  const port = portFlag !== -1 ? parseInt(args[portFlag + 1] ?? '3456', 10) : 3456;
  const noOpen = args.includes('--no-open');

  if (args.includes('--headless')) {
    await runHeadless();
  } else {
    await startServer({ port, open: !noOpen });
  }
}

async function runHeadless() {
  console.log('\n⚡ AI Packaged — Headless Mode\n');

  const platform = await detectPlatform();
  console.log(`Platform: ${platform.platform} (${platform.arch})`);
  console.log(`Package manager: ${platform.preferredPackageManager}\n`);

  // In headless mode, use the stack from --stack flag or default to 'web'
  const stackIdx = args.indexOf('--stack');
  const stack = (stackIdx !== -1 ? args[stackIdx + 1] : 'web') as StackType;

  if (!['web', 'mobile', 'gamedev', 'fullstack'].includes(stack)) {
    console.error(`Unknown stack: ${stack}. Use: web, mobile, gamedev, fullstack`);
    process.exit(1);
  }

  const plan: InstallPlan = {
    stack,
    tools: STACK_TOOLS[stack as Exclude<StackType, 'custom'>] ?? STACK_TOOLS.web,
    mcpServers: STACK_MCP_SERVERS[stack as Exclude<StackType, 'custom'>] ?? STACK_MCP_SERVERS.web,
    permissionPreset: 'permissive' as PermissionPreset,
    apiKeys: {},
  };

  // Check for ANTHROPIC_API_KEY in environment
  if (process.env['ANTHROPIC_API_KEY']) {
    plan.apiKeys['ANTHROPIC_API_KEY'] = process.env['ANTHROPIC_API_KEY'];
  }
  if (process.env['GITHUB_TOKEN']) {
    plan.apiKeys['GITHUB_TOKEN'] = process.env['GITHUB_TOKEN'];
  }

  console.log(`Stack: ${stack}`);
  console.log(`Tools: ${plan.tools.join(', ')}`);
  console.log(`MCP Servers: ${plan.mcpServers.join(', ')}\n`);

  const orchestrator = new Orchestrator();

  orchestrator.on('progress', (event) => {
    if (event.phase) {
      console.log(`\n▸ ${event.phase}`);
    }
    if (event.tool) {
      const icon = event.tool.status === 'installed' ? '✓' :
                   event.tool.status === 'installing' ? '…' :
                   event.tool.status === 'failed' ? '✗' :
                   event.tool.status === 'checking' ? '?' : ' ';
      console.log(`  ${icon} ${event.tool.message}`);
    }
    if (event.config) {
      const icon = event.config.status === 'done' ? '✓' : '…';
      console.log(`  ${icon} ${event.config.message}`);
    }
    if (event.complete) {
      console.log(`\n${event.complete.success ? '✓' : '✗'} ${event.complete.summary}`);
    }
    if (event.error) {
      console.error(`\n✗ Error: ${event.error.message}`);
    }
  });

  try {
    await orchestrator.run(plan);
    console.log('\n⚡ Setup complete! Run "claude" to get started.\n');
  } catch (err: any) {
    console.error(`\nSetup failed: ${err.message}`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('Fatal error:', err.message);
  process.exit(1);
});
