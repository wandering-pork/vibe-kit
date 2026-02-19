# AI Packaged

**Go from a brand-new computer to building software with AI — in minutes.**

AI Packaged is a setup wizard that prepares your Windows or Mac for [Claude Code](https://claude.ai/code), Anthropic's AI coding assistant. It installs everything you need, configures the right plugins for your project type, and securely stores your API keys — no technical experience required.

---

## How It Works

1. **You run AI Packaged** (double-click the `.exe`, or paste one command into your terminal)
2. **A setup wizard opens in your browser** and walks you through a few simple choices
3. **AI Packaged installs everything for you** and shows progress in real time
4. **You're ready to code with AI** — open a terminal and type `claude` to start

That's it. The whole process takes about 5 minutes on a typical internet connection.

---

## Getting Started

### Option A: Download the App (Easiest)

1. Go to the [Releases page](https://github.com/ai-packaged/ai-packaged/releases)
2. Download **`ai-packaged.exe`** (Windows)
3. Double-click the file
4. The setup wizard will open in your web browser automatically

Nothing else needs to be installed first — the `.exe` contains everything it needs.

### Option B: One-Line Install (Terminal)

If you're comfortable with a terminal, paste one of these commands:

**Mac or Linux — open Terminal and paste:**

```bash
curl -fsSL https://ai-packaged.dev/install.sh | bash
```

**Windows — open PowerShell and paste:**

```powershell
irm https://ai-packaged.dev/install.ps1 | iex
```

The setup wizard will open in your browser at `http://localhost:3456`.

---

## What the Wizard Does

The wizard walks you through seven steps:

| Step | What happens |
|------|-------------|
| **1. Welcome** | AI Packaged detects your operating system and checks what's already installed |
| **2. Pick your project type** | Choose what kind of software you want to build (web app, mobile app, game, or all of the above) |
| **3. Choose plugins** | Review which Claude Code plugins will be enabled (pre-selected based on your project type) |
| **4. Enter API keys** | Paste in API keys for services like Anthropic, GitHub, or Vercel (the wizard tells you exactly where to get each one) |
| **5. Set permissions** | Choose how much freedom Claude Code has to run commands on your machine |
| **6. Install** | Watch a live progress bar as tools are downloaded and configured |
| **7. Done** | See a summary of what was set up and how to start using Claude Code |

---

## What Gets Installed

When you pick a project type, AI Packaged installs the developer tools and Claude Code plugins that match it.

### Developer Tools

These are the programs that Claude Code needs to build software on your machine:

| Tool | What it does |
|------|-------------|
| **Node.js** | Runs JavaScript code (the language most web apps use) |
| **pnpm** | Downloads and manages code libraries your project depends on |
| **Git** | Tracks changes to your code so you can undo mistakes and collaborate |
| **VS Code** | A free code editor where you write and browse your project files |
| **Claude Code** | Anthropic's AI assistant that writes, edits, and runs code for you |
| **GitHub CLI** | Lets you interact with GitHub (where developers store and share code) from the terminal |
| **Python** | A programming language used for backend servers, data, and AI (installed with Full Stack only) |

### Project Types

| Type | Best for | What it sets up |
|------|---------|----------------|
| **Web** | Websites, web apps, SaaS products | All core tools + web-focused plugins (Vercel, Supabase, Playwright, Brave Search) |
| **Mobile** | iOS and Android apps | All core tools + mobile plugins (Expo, React Native) |
| **Game Dev** | Browser-based games | All core tools + game-related plugins (Brave Search) |
| **Full Stack** | Large projects that combine web + mobile + backend | Everything above, plus Python |
| **Custom** | You know what you want | Pick exactly which tools and plugins to install |

> **Not sure which to pick?** Choose **Web** if you want to build a website or app. Choose **Full Stack** if you want access to everything.

### Claude Code Plugins (MCP Servers)

Plugins give Claude Code extra abilities beyond writing code. Here's what each one does in plain language:

| Plugin | What it does for you |
|--------|---------------------|
| **Filesystem** | Lets Claude read and write files on your computer |
| **GitHub** | Lets Claude create repositories, open pull requests, and manage your code on GitHub |
| **Fetch** | Lets Claude look up web pages and API documentation while working |
| **Memory** | Lets Claude remember important details across conversations so you don't have to repeat yourself |
| **Vercel** | Lets Claude deploy your website to the internet and check if it's working |
| **Brave Search** | Lets Claude search the web for answers to technical questions |
| **Playwright** | Lets Claude open a web browser and test your website automatically |
| **Supabase** | Lets Claude set up and manage a database for your app |
| **Expo** | Lets Claude build and deploy your mobile app to phones |
| **React Native** | Gives Claude knowledge about building mobile apps that work on both iPhone and Android |
| **Notion** | Lets Claude read and update your Notion workspace |
| **Context7** | Gives Claude access to the latest documentation for any programming library |

Some plugins require an **API key** — a password-like code that grants access to a service. The wizard tells you exactly where to get each key and provides a direct link.

For the full technical reference, see [docs/MCP-CATALOG.md](docs/MCP-CATALOG.md).

---

## Permissions

During setup, you'll choose a permission level that controls what Claude Code can do without asking you first:

| Preset | Who it's for | What Claude can do without asking |
|--------|-------------|----------------------------------|
| **Permissive** | Beginners, personal computers | Run common commands (npm, git, node, python), read and write files, search the web. This is the easiest option — Claude can work faster because it doesn't have to ask for approval on every action. |
| **Cautious** | Experienced developers, shared computers | Read files and search the web. All file writes and command execution require your approval first. |

> **Not sure which to pick?** Choose **Permissive** if this is your personal computer. You can always change it later.

---

## How API Keys Are Stored

AI Packaged treats your API keys like passwords:

- **On Mac:** Stored in the macOS Keychain (the same place your Mac stores Wi-Fi passwords)
- **On Windows:** Stored in Windows Credential Manager (the same place Windows stores your login credentials)
- **Fallback:** If neither is available, keys are encrypted with AES-256-GCM and stored in a protected file

Your keys are **never** stored as plain text, shown in logs, or sent over the internet.

---

## Supported Systems

| Platform | Versions |
|----------|---------|
| **Mac** | macOS 12 or newer (Intel and Apple Silicon) |
| **Windows** | Windows 10 or Windows 11 (64-bit) |

**You'll need:**
- An internet connection (to download tools during setup)
- Admin access on your computer (your login password — needed to install some tools)

---

## After Setup — What's Next?

Once the wizard finishes:

1. **Open a terminal** (Terminal on Mac, PowerShell on Windows)
2. **Type `claude`** and press Enter
3. **Start building!** Tell Claude what you want to create in plain English

Example prompts to try:
- *"Create a personal portfolio website with a dark theme"*
- *"Build a to-do app with a database that saves my tasks"*
- *"Make a simple 2D platformer game using Phaser"*

---

## FAQ

**Q: Do I need to know how to code?**
No. Claude Code writes the code for you. You describe what you want in plain English, and Claude builds it. AI Packaged just sets up the environment so Claude can do its thing.

**Q: Is it free?**
AI Packaged itself is free and open source. However, some services it configures (like the Anthropic API for Claude) require their own paid subscriptions. The wizard will tell you which keys are needed and link you to each service's pricing page.

**Q: Can I run it again if something goes wrong?**
Yes. AI Packaged is safe to re-run. It checks what's already installed and skips anything that's already set up. Your existing settings are preserved.

**Q: What if I already have some of these tools installed?**
No problem. AI Packaged detects existing installations and skips them. It won't overwrite your current setup.

**Q: Can I uninstall everything it installed?**
AI Packaged installs standard developer tools (Node.js, Git, VS Code, etc.) using your system's built-in package manager. You can uninstall them the same way you'd uninstall any other app.

---

## For Developers

<details>
<summary>Building from source, CLI options, and architecture details</summary>

### Building from Source

**Prerequisites:** Node.js >= 20, npm

```bash
git clone https://github.com/ai-packaged/ai-packaged.git
cd ai-packaged
npm install
npm run typecheck   # Type-check
npm test            # Run tests
npm run build       # Bundle to dist/bootstrap.js
npm run dev         # Run in development mode
```

### Building the Standalone Executable

```bash
# 1. Embed wizard assets + bundle CJS + generate SEA blob
npm run build:exe

# 2. Copy the Node.js binary as a base
cp "$(which node)" dist/ai-packaged.exe

# 3. Inject the application blob into the binary
npx postject dist/ai-packaged.exe NODE_SEA_BLOB dist/sea-prep.blob \
  --sentinel-fuse NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2
```

The resulting `dist/ai-packaged.exe` (~68 MB) is fully self-contained.

### Building the Tauri Desktop App (optional)

For a smaller native app (~5 MB) with a system webview:

```bash
# Requires: Rust toolchain (rustup.rs), Visual Studio C++ Build Tools (Windows)
npm run build:sidecar
cd tauri-app && npm install && npm run build
```

### CLI Options

```
ai-packaged              Launch the setup wizard (web UI)
ai-packaged --headless   Run in headless mode (CLI prompts, no browser)
ai-packaged --help       Show help message
ai-packaged --version    Show version

Options:
  --port <number>    Port for the wizard UI (default: 3456)
  --stack <type>     Pre-select stack: web, mobile, gamedev, fullstack
  --no-open          Don't auto-open the browser
```

### Architecture

AI Packaged has three layers:

1. **Shell bootstrapper** (`bin/install.sh`, `bin/install.ps1`) — Downloads and runs the orchestrator
2. **Node.js orchestrator** (`src/installer/`) — Installs tools, generates configs, serves the wizard UI
3. **Web UI** (`src/ui/`) — Express server on port 3456, streams install progress via SSE

For a deep dive, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

</details>

---

## License

MIT
