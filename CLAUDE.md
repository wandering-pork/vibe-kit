# CLAUDE.md — AI Packaged

This file is loaded automatically by Claude Code and provides persistent
context for working on the ai-packaged codebase.

## Quick Reference

```bash
npm run build       # Bundle to dist/bootstrap.js (tsup, ESM, Node 20 target)
npm run build:exe   # Embed assets + bundle CJS + generate SEA blob (then inject into exe)
npm run dev         # Run in development mode (tsx)
npm test            # Run tests (vitest)
npm run typecheck   # Type-check without emitting (tsc --noEmit)
```

### Building the standalone .exe

```bash
npm run build:exe                    # 1. Embed assets, bundle CJS, generate SEA blob
cp "$(which node)" dist/ai-packaged.exe   # 2. Copy Node.js binary
npx postject dist/ai-packaged.exe NODE_SEA_BLOB dist/sea-prep.blob \
  --sentinel-fuse NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2  # 3. Inject blob
```

## Architecture

AI Packaged has three layers:

1. **Shell bootstrapper** (`bin/install.sh`, `bin/install.ps1`) -- Downloadable one-liner that ensures Node.js exists, then downloads and runs the bundled orchestrator.
2. **Node.js orchestrator** (`src/installer/`) -- Detects the platform, installs dev tools, stores API keys, and writes Claude Code config files. Communicates progress via an EventEmitter.
3. **Web UI** (`src/ui/`) -- Express server on port 3456 serving a step-by-step wizard. The install route streams progress to the browser over SSE (`text/event-stream`).

Data flows: shell bootstrapper starts the Node process, the CLI entry point (`src/cli/index.ts`) launches either the web UI or headless mode, the web UI collects user choices into an `InstallPlan`, the orchestrator executes the plan, and progress events stream back to the browser.

## File Structure

```
bin/                    Shell bootstrap scripts (install.sh, install.ps1)
src/
  cli/index.ts          CLI entry point (web UI or --headless)
  installer/
    types.ts            Core types, stack-to-tool/MCP mappings
    orchestrator.ts     Main install runner (EventEmitter)
    platform/           Platform detection, exec helpers, common utilities
    tools/              Per-tool installers (node, git, pnpm, vscode, claude-code, gh-cli, python)
    config/             Config generators (claude-json, settings-json, claude-md, env-setup)
  secrets/              Secret storage (macOS Keychain, Windows Credential Manager, AES-256-GCM fallback)
  templates/
    mcp-configs/        JSON definitions for each MCP server
    settings/           Permission preset templates (permissive, cautious)
    claude-md/          Stack-specific CLAUDE.md fragments (base, web, mobile, gamedev)
  ui/
    server.ts           Express app, embedded asset fallback, SPA routing
    embedded-assets.ts  Auto-generated: inlined HTML/CSS/JS for exe mode
    routes/             API routes: stack, mcp, keys, install (SSE)
    validation/         API key validators (anthropic, github, generic)
    public/             Static HTML/CSS/JS for the wizard (dev mode source)
scripts/
  embed-assets.ts       Reads public/ files → generates embedded-assets.ts
  build.ts              Full ESM build pipeline
  build-exe.js          Full SEA exe build pipeline
  build-sidecar.ts      Compile to Tauri sidecar binaries via pkg
tauri-app/              Native app wrapper (Tauri v2)
  src-tauri/            Rust source, capabilities, Cargo.toml
  index.html            Loading page shown while sidecar starts
tests/                  Unit and e2e tests (currently empty — placeholder)
tsup-exe.config.ts      CJS bundling config for exe (noExternal: all deps bundled)
sea-config.json         Node.js SEA blob generation config
```

## Key Conventions

- **ESM only.** The project uses `"type": "module"` and ES2022 target. Always use `.js` extensions in import paths (even when the source file is `.ts`).
- **No native modules.** All dependencies must be pure JS/WASM so the bundle stays portable across macOS and Windows.
- **Idempotent installs.** Every tool installer follows a check-install-verify pattern. If a tool is already present, it is skipped. Running the installer twice must produce the same result.
- **Merge, don't overwrite.** Config generators (`claude-json.ts`, `settings-json.ts`) read the existing file first, merge new values in, and write the result. Existing user settings are preserved.
- **Back up before writing.** Before modifying any config file, back it up to `~/.ai-packaged/backups/` with a timestamped filename.
- **Strict TypeScript.** `strict: true` and `noUncheckedIndexedAccess: true` are enabled. Do not weaken these settings.
- **Express for the UI.** The web server uses Express 4 with JSON body parsing. API routes are under `/api/`. The SPA fallback serves `index.html` for all non-API GET requests.
- **SSE for progress.** The `/api/install` POST endpoint streams `ProgressEvent` objects as SSE `data:` frames. The browser reads these to update the UI in real time.
- **Embedded assets for exe mode.** When running as a standalone `.exe`, the wizard HTML/CSS/JS are served from inline strings (generated by `scripts/embed-assets.ts`). In dev mode, files are served from the filesystem. The server auto-detects which mode to use.
- **MCP server metadata is inline.** The `/api/mcp` route uses inline data (not filesystem JSON reads) so it works inside both bundled and exe modes.

## Config Files Written

The installer writes three files into the user's home directory:

| File | Purpose |
|------|---------|
| `~/.claude.json` | MCP server definitions (merged into existing) |
| `~/.claude/settings.json` | Permission presets for Claude Code tools (merged) |
| `~/.claude/CLAUDE.md` | Global project instructions based on chosen stack |

## Testing

- Unit tests live in `tests/unit/`, e2e tests in `tests/e2e/` (both currently empty).
- Run a single test file: `npx vitest run tests/unit/some-test.ts`
- Vitest is configured to run in non-watch mode with `npm test`.
- To run the dev server without auto-opening the browser: `npm run dev -- --no-open`

## Common Pitfalls

- Forgetting `.js` in import paths will cause runtime errors in ESM mode.
- The `exec()` helper in `platform/common.ts` uses PowerShell on Windows and Bash on macOS/Linux. Commands must be written to work in the appropriate shell.
- `setx` on Windows has a 1024-character limit for environment variable values.
- The `startServer` function signature accepts `{ port, open }` options. The default port is 3456.
