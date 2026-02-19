# Architecture

This document describes the internal architecture of AI Packaged in detail.

## Three-Layer Design

AI Packaged is structured as three distinct layers, each with a clear responsibility:

### Layer 1: Shell Bootstrapper

**Files:** `bin/install.sh` (macOS/Linux), `bin/install.ps1` (Windows)

The bootstrapper is the entry point for new users. It is designed to run from a single curl/irm command on a machine that may have nothing installed yet.

Responsibilities:
- Detect the operating system and CPU architecture
- Ensure a package manager is available (Homebrew on macOS, winget on Windows)
- Install Node.js >= 20 if not present
- Download the bundled `bootstrap.js` from the latest GitHub release into `~/.ai-packaged/`
- Launch the Node.js orchestrator

The bootstrapper is intentionally minimal. It does the bare minimum to get Node.js running, then hands off to the orchestrator for everything else.

### Layer 2: Node.js Orchestrator

**Files:** `src/installer/orchestrator.ts`, `src/installer/types.ts`, `src/cli/index.ts`

The orchestrator is the core engine. It receives an `InstallPlan` object (from the web UI or CLI) and executes it sequentially.

Responsibilities:
- Platform detection (OS, architecture, available package managers)
- Tool installation (Node.js, Git, pnpm, VS Code, Claude Code, GitHub CLI, Python)
- Environment variable setup (API keys persisted to shell profiles or Windows env vars)
- Config file generation (MCP servers, permissions, global instructions)
- Progress reporting via EventEmitter

The orchestrator is the only layer that modifies the system. Both the web UI and headless CLI mode use the same orchestrator.

### Layer 3: Web UI

**Files:** `src/ui/server.ts`, `src/ui/routes/`, `src/ui/public/`

The web UI is an Express server that serves a step-by-step wizard as a single-page application. It runs on `localhost:3456` by default.

Responsibilities:
- Serve the wizard HTML/CSS/JS from `src/ui/public/`
- Provide REST API endpoints under `/api/` for stack info, MCP config, key validation, and installation
- Stream installation progress to the browser via Server-Sent Events (SSE)
- SPA fallback: all non-API GET requests return `index.html`

## Data Flow

```
User opens terminal
        |
        v
Shell bootstrapper (install.sh / install.ps1)
        |
        | Ensures Node.js, downloads bootstrap.js
        v
CLI entry point (src/cli/index.ts)
        |
        +-- --headless flag? --> Headless mode (CLI-only)
        |                              |
        +-- default ----------> Web UI mode
                                       |
                                       v
                              Express server starts on :3456
                              Browser opens automatically
                                       |
                                       v
                              User walks through wizard:
                              1. Welcome (platform detected)
                              2. Select stack (GET /api/stacks)
                              3. Configure MCP servers (GET /api/mcp)
                              4. Enter API keys (POST /api/keys/validate)
                              5. Choose permissions
                              6. Start install (POST /api/install)
                                       |
                                       v
                              InstallPlan submitted to orchestrator
                                       |
                                       v
                              Orchestrator.run(plan):
                              Phase 1 -- detectPlatform()
                              Phase 2 -- ensurePackageManager()
                              Phase 3 -- installTools(plan.tools)
                              Phase 4 -- setupEnvironment(plan.apiKeys)
                              Phase 5 -- generateConfigs(plan)
                                       |
                                       | ProgressEvents emitted at each step
                                       | Forwarded as SSE data: frames
                                       v
                              Browser displays real-time progress
                                       |
                                       v
                              Config files written, wizard shows "Done"
```

## Config File Locations

AI Packaged writes three configuration files for Claude Code:

### `~/.claude.json` -- MCP Server Configuration

Contains the `mcpServers` object that tells Claude Code which MCP servers are available and how to launch them.

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@anthropic-ai/mcp-filesystem"]
    },
    "github": {
      "command": "npx",
      "args": ["-y", "@anthropic-ai/mcp-github"],
      "env": {
        "GITHUB_TOKEN": "ghp_..."
      }
    }
  }
}
```

**Merge strategy:** The generator reads the existing file, preserves all existing keys, and merges new `mcpServers` entries. Existing server configs for the same ID are overwritten; servers not in the install plan are left untouched.

### `~/.claude/settings.json` -- Permissions

Controls which tools Claude Code can use without asking for confirmation.

Two presets are available:

- **Permissive:** Allows Bash commands (npm, git, node, python, file operations), plus Read, Write, Edit, Glob, Grep, WebFetch, WebSearch, and NotebookEdit. Suited for personal machines.
- **Cautious:** Only allows read-only tools (Read, Glob, Grep, WebFetch, WebSearch, git status/log/diff). All write operations require user confirmation.

**Merge strategy:** The generator reads existing settings, then unions the `allow` and `deny` arrays from the preset with the existing arrays. No existing permissions are removed.

### `~/.claude/CLAUDE.md` -- Global Instructions

A markdown file with coding guidelines tailored to the chosen stack (Web, Mobile, Game Dev, Full Stack, or Custom). Includes general conventions (code style, commit messages, project structure) plus stack-specific notes.

**Merge strategy:** This file is replaced entirely (with a backup). It is regenerated from templates each time.

## Orchestrator Event System

The `Orchestrator` class extends Node.js `EventEmitter`. It emits a single event type, `'progress'`, carrying a `ProgressEvent` payload.

### ProgressEvent Types

| Type | Payload Fields | When Emitted |
|------|---------------|--------------|
| `phase` | `phase` (string) | At the start of each major phase |
| `tool` | `tool` (ToolProgress) | For each tool: checking, installing, installed, failed |
| `mcp` | `mcp` (id, status, message) | When configuring each MCP server |
| `config` | `config` (file, status, message) | When writing each config file |
| `complete` | `complete` (success, summary) | When the entire plan finishes |
| `error` | `error` (message, recoverable) | On failure |

### SSE Transport

The `/api/install` POST endpoint sets up SSE headers and listens for `'progress'` events from the orchestrator. Each event is serialized as JSON and written as an SSE `data:` frame:

```
data: {"type":"tool","tool":{"toolId":"node","status":"installed","message":"Node.js already installed","version":"22.5.0"},"timestamp":1700000000000}

data: {"type":"config","config":{"file":"~/.claude.json","status":"done","message":"MCP servers configured"},"timestamp":1700000001000}
```

The browser reads these with the `EventSource` API or a `fetch()` stream reader.

## Tool Installer Pattern

Every tool installer (`src/installer/tools/`) implements the `ToolDefinition` interface:

```typescript
interface ToolDefinition {
  id: ToolId;
  name: string;
  description: string;
  required: boolean;
  check: () => Promise<ToolCheckResult>;
  install: () => Promise<void>;
  verify: () => Promise<boolean>;
}
```

The orchestrator runs each tool through a three-step sequence:

1. **Check** -- Is the tool already installed? What version? (`check()`)
2. **Install** -- If not present, install it using the platform-appropriate method (`install()`)
3. **Verify** -- Confirm the installation succeeded by checking again (`verify()`)

This pattern is idempotent: running the installer multiple times will skip tools that are already present. If a tool fails to install, the orchestrator logs the error and continues with the remaining tools.

### Platform-Specific Installation

The `exec()` helper in `src/installer/platform/common.ts` uses PowerShell on Windows and Bash on macOS/Linux. Tool installers call platform-appropriate commands:

- **macOS:** `brew install <package>`
- **Windows:** `winget install --id <package-id>`

## Secret Storage Strategy

API keys are stored using a platform-appropriate backend selected by `getSecretStore()` in `src/secrets/store.ts`:

### macOS: Keychain Services

Uses the `security` command-line tool to interact with the macOS Keychain. Keys are stored as generic passwords under the service name `ai-packaged`. The account name is the environment variable name (e.g., `ANTHROPIC_API_KEY`).

### Windows: Credential Manager

Uses `cmdkey` to store credentials in the Windows Credential Manager. Target names are prefixed with `ai-packaged:` (e.g., `ai-packaged:ANTHROPIC_API_KEY`). Retrieval uses PowerShell interop with the `advapi32.dll` CredRead API.

### Fallback: AES-256-GCM Encrypted File

When no native credential manager is available (e.g., headless Linux), keys are encrypted using AES-256-GCM with a randomly generated 256-bit key. The encrypted store is written to `~/.ai-packaged/secrets.enc` and the encryption key to `~/.ai-packaged/.key` (mode 0600). Each value is encrypted with a unique IV. The format is `iv:authTag:ciphertext` (all hex-encoded).

### Environment Variable Persistence

In addition to the credential store, API keys are persisted as environment variables so MCP servers can access them:

- **macOS/Linux:** `export KEY='value'` lines are appended to the shell profile (`~/.zshrc` on macOS, `~/.bashrc` or `~/.bash_profile` on Linux). Duplicate exports are detected and skipped.
- **Windows:** `setx KEY "value"` sets user-level environment variables that persist across sessions.

## Standalone Executable (Node.js SEA)

The primary distribution format is a standalone `.exe` built using Node.js [Single Executable Applications](https://nodejs.org/api/single-executable-applications.html) (SEA). This bundles the Node.js runtime, Express server, and the wizard UI into a single file.

### How it works

1. **Asset embedding** -- `scripts/embed-assets.ts` reads `src/ui/public/` (HTML, CSS, JS) and generates `src/ui/embedded-assets.ts` with the files inlined as template literal strings.
2. **CJS bundling** -- `tsup` bundles everything (including Express and all dependencies) into a single CJS file at `dist-cjs/index.cjs` using `tsup-exe.config.ts` with `noExternal: [/.*/]`.
3. **SEA blob generation** -- `node --experimental-sea-config sea-config.json` compiles the CJS bundle into a binary blob.
4. **Binary injection** -- `postject` injects the blob into a copy of `node.exe`, producing `dist/ai-packaged.exe`.

### Embedded asset serving

The Express server (`src/ui/server.ts`) has a dual-mode asset strategy:

- **Dev mode:** Serves files from `src/ui/public/` on disk via `express.static()`
- **Exe mode:** When the filesystem public directory is not found, serves the inlined HTML/CSS/JS from `embedded-assets.ts`

The server checks for `public/index.html` at several candidate paths (cwd, __dirname, exe directory). If none exist, it falls back to embedded strings.

## Tauri Desktop App (Optional)

For a smaller native app experience, a Tauri v2 wrapper is available in `tauri-app/`. It uses the Node.js orchestrator compiled to a sidecar binary via `@yao-pkg/pkg`.

### Sidecar pattern

1. The Tauri app starts and spawns the sidecar (`ai-packaged-sidecar`) with `--no-open --port 3456`
2. It polls `http://localhost:3456` until the Express server is ready (up to 15 seconds)
3. The Tauri webview loads `http://localhost:3456` to display the wizard
4. On window close, the sidecar process is killed

### Binary naming

Tauri requires sidecar binaries to follow target-triple naming:
- `ai-packaged-sidecar-x86_64-pc-windows-msvc.exe` (Windows x64)
- `ai-packaged-sidecar-aarch64-apple-darwin` (macOS ARM)
- `ai-packaged-sidecar-x86_64-apple-darwin` (macOS Intel)

## Build Pipeline

### Development

- `npm run dev` uses [tsx](https://github.com/privatenumber/tsx) to run the CLI entry point directly from TypeScript source without a build step.

### Production Bundle

- `npm run build` uses [tsup](https://tsup.egoist.dev/) to bundle `src/cli/index.ts` and all its dependencies into a single ESM file at `dist/bootstrap.js`.
- Target: Node.js 20
- Format: ESM
- A `#!/usr/bin/env node` shebang is prepended so the file is directly executable.
- The `--clean` flag ensures stale output is removed before each build.

### Binary Distribution (Future)

- [pkg](https://github.com/vercel/pkg) will be used to compile `dist/bootstrap.js` into standalone binaries for macOS (x64 + arm64) and Windows (x64).
- Binaries will be uploaded to GitHub Releases and referenced by the shell bootstrapper download URLs.

### Type Checking

- `npm run typecheck` runs `tsc --noEmit` with strict settings (`strict: true`, `noUncheckedIndexedAccess: true`).
- TypeScript targets ES2022 with `bundler` module resolution.

### Testing

- [Vitest](https://vitest.dev/) is used for unit and e2e tests.
- `npm test` runs `vitest run` (single pass, no watch mode).
- `npm run test:watch` runs Vitest in watch mode for development.
