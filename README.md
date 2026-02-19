<div align="center">

<br>

<img src="https://img.shields.io/badge/%E2%9A%A1-vibe--kit-blueviolet?style=for-the-badge&labelColor=1a1a2e&color=6c5ce7" alt="vibe-kit" height="40">

<h3>Go from a brand-new computer to building software with AI — in minutes.</h3>

<p>
  <a href="https://github.com/wandering-pork/vibe-kit/releases"><img src="https://img.shields.io/badge/Download-.exe-blue?style=flat-square&logo=windows&logoColor=white" alt="Download exe"></a>
  <a href="#-one-line-install"><img src="https://img.shields.io/badge/Install-curl | bash-green?style=flat-square&logo=gnubash&logoColor=white" alt="Install via curl"></a>
  <img src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square" alt="MIT License">
  <img src="https://img.shields.io/badge/Platform-Windows%20%7C%20macOS-lightgrey?style=flat-square" alt="Platform">
  <img src="https://img.shields.io/badge/Node.js-%3E%3D%2020-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js >= 20">
</p>

<p><strong>Vibe Kit</strong> is a setup wizard that prepares your Windows or Mac for <a href="https://claude.ai/code">Claude Code</a>, Anthropic's AI coding assistant.<br>It installs everything you need, configures the right plugins, and securely stores your API keys — no technical experience required.</p>

<br>

</div>

---

## How It Works

```
  +------------------+       +------------------+       +------------------+       +------------------+
  |                  |       |                  |       |                  |       |                  |
  |   1. RUN IT      |  -->  |   2. CHOOSE      |  -->  |   3. INSTALL     |  -->  |   4. CODE!       |
  |                  |       |                  |       |                  |       |                  |
  |  Double-click    |       |  Pick your       |       |  Vibe Kit sets   |       |  Type "claude"   |
  |  the .exe or     |       |  project type    |       |  up everything   |       |  and start       |
  |  paste one       |       |  and plugins     |       |  automatically   |       |  building        |
  |  command         |       |  in a wizard     |       |  with live       |       |  in plain        |
  |                  |       |                  |       |  progress        |       |  English         |
  +------------------+       +------------------+       +------------------+       +------------------+
```

> The whole process takes about **5 minutes** on a typical internet connection.

---

## Getting Started

### Download the App (Easiest)

> 1. Go to the [**Releases page**](https://github.com/wandering-pork/vibe-kit/releases)
> 2. Download **`vibe-kit.exe`** (Windows)
> 3. Double-click the file
> 4. The setup wizard opens in your browser automatically
>
> Nothing else needs to be installed first — the `.exe` contains everything it needs.

### One-Line Install

If you're comfortable with a terminal:

<table>
<tr>
<td><strong>Mac / Linux</strong></td>
<td><strong>Windows (PowerShell)</strong></td>
</tr>
<tr>
<td>

```bash
curl -fsSL https://vibe-kit.dev/install.sh | bash
```

</td>
<td>

```powershell
irm https://vibe-kit.dev/install.ps1 | iex
```

</td>
</tr>
</table>

The setup wizard will open in your browser at `http://localhost:3456`.

---

## What the Wizard Does

<table>
<tr><td width="50">

**1**
</td><td>

**Welcome** — Vibe Kit detects your OS and checks what's already installed
</td></tr>
<tr><td>

**2**
</td><td>

**Pick your project type** — Web app, mobile app, game, or all of the above
</td></tr>
<tr><td>

**3**
</td><td>

**Choose plugins** — Review which Claude Code plugins will be enabled
</td></tr>
<tr><td>

**4**
</td><td>

**Enter API keys** — Paste in keys for Anthropic, GitHub, Vercel, etc. (direct links provided)
</td></tr>
<tr><td>

**5**
</td><td>

**Set permissions** — Choose how much freedom Claude Code has on your machine
</td></tr>
<tr><td>

**6**
</td><td>

**Install** — Watch a live progress bar as tools are downloaded and configured
</td></tr>
<tr><td>

**7**
</td><td>

**Done** — Summary of what was set up and how to start using Claude Code
</td></tr>
</table>

---

## What Gets Installed

### Developer Tools

> These are the programs that Claude Code needs to build software on your machine.

| | Tool | What it does |
|---|------|-------------|
| <img src="https://img.shields.io/badge/-Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js"> | **Node.js** | Runs JavaScript code (the language most web apps use) |
| <img src="https://img.shields.io/badge/-pnpm-F69220?style=flat-square&logo=pnpm&logoColor=white" alt="pnpm"> | **pnpm** | Downloads and manages code libraries your project depends on |
| <img src="https://img.shields.io/badge/-Git-F05032?style=flat-square&logo=git&logoColor=white" alt="Git"> | **Git** | Tracks changes to your code so you can undo mistakes and collaborate |
| <img src="https://img.shields.io/badge/-VS%20Code-007ACC?style=flat-square&logo=visualstudiocode&logoColor=white" alt="VS Code"> | **VS Code** | A free code editor where you write and browse your project files |
| <img src="https://img.shields.io/badge/-Claude%20Code-d4a574?style=flat-square&logo=anthropic&logoColor=white" alt="Claude Code"> | **Claude Code** | Anthropic's AI that writes, edits, and runs code for you |
| <img src="https://img.shields.io/badge/-GitHub%20CLI-181717?style=flat-square&logo=github&logoColor=white" alt="GitHub CLI"> | **GitHub CLI** | Interact with GitHub from the terminal |
| <img src="https://img.shields.io/badge/-Python-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python"> | **Python** | Backend servers, data, and AI (Full Stack only) |

### Project Types

<table>
<tr>
<td align="center" width="20%">

**Web**

<sub>Websites, web apps, SaaS</sub>
</td>
<td align="center" width="20%">

**Mobile**

<sub>iOS and Android apps</sub>
</td>
<td align="center" width="20%">

**Game Dev**

<sub>Browser-based games</sub>
</td>
<td align="center" width="20%">

**Full Stack**

<sub>Web + mobile + backend</sub>
</td>
<td align="center" width="20%">

**Custom**

<sub>Pick your own</sub>
</td>
</tr>
<tr>
<td>Core tools + Vercel, Supabase, Playwright, Brave Search</td>
<td>Core tools + Expo, React Native</td>
<td>Core tools + Brave Search</td>
<td>Everything above + Python</td>
<td>Choose exactly what you want</td>
</tr>
</table>

> **Not sure which to pick?** Choose **Web** for websites/apps. Choose **Full Stack** for access to everything.

### Claude Code Plugins

> Plugins give Claude extra abilities. Here's what each one does:

| Plugin | What it does for you |
|--------|---------------------|
| **Filesystem** | Lets Claude read and write files on your computer |
| **GitHub** | Lets Claude create repos, open pull requests, manage code on GitHub |
| **Fetch** | Lets Claude look up web pages and API docs while working |
| **Memory** | Lets Claude remember details across conversations |
| **Vercel** | Lets Claude deploy your website to the internet |
| **Brave Search** | Lets Claude search the web for technical answers |
| **Playwright** | Lets Claude open a browser and test your website automatically |
| **Supabase** | Lets Claude set up and manage a database for your app |
| **Expo** | Lets Claude build and deploy your mobile app |
| **React Native** | Gives Claude knowledge about cross-platform mobile apps |
| **Notion** | Lets Claude read and update your Notion workspace |
| **Context7** | Gives Claude access to the latest docs for any library |

Some plugins require an **API key** — a password-like code that grants access to a service. The wizard tells you exactly where to get each one.

For the full technical reference, see [docs/MCP-CATALOG.md](docs/MCP-CATALOG.md).

---

## Permissions

<table>
<tr>
<td align="center" width="50%">

**Permissive**

*Beginners / personal computers*

Claude can run commands, read/write files, and search the web without asking. Fastest workflow.
</td>
<td align="center" width="50%">

**Cautious**

*Experienced devs / shared computers*

Claude can only read files and search the web. All writes and commands need your approval.
</td>
</tr>
</table>

> **Not sure?** Choose **Permissive** on your personal computer. You can always change it later.

---

## Security

> Vibe Kit treats your API keys like passwords.

| Platform | Where keys are stored |
|----------|----------------------|
| <img src="https://img.shields.io/badge/-macOS-000000?style=flat-square&logo=apple&logoColor=white"> | **macOS Keychain** — same place your Mac stores Wi-Fi passwords |
| <img src="https://img.shields.io/badge/-Windows-0078D4?style=flat-square&logo=windows&logoColor=white"> | **Credential Manager** — same place Windows stores login credentials |
| <img src="https://img.shields.io/badge/-Fallback-grey?style=flat-square"> | **AES-256-GCM encrypted file** — when no native manager is available |

Your keys are **never** stored as plain text, shown in logs, or sent over the internet.

---

## Supported Systems

| | Platform | Versions |
|---|----------|---------|
| <img src="https://img.shields.io/badge/-macOS-000000?style=flat-square&logo=apple&logoColor=white"> | **Mac** | macOS 12+ (Intel and Apple Silicon) |
| <img src="https://img.shields.io/badge/-Windows-0078D4?style=flat-square&logo=windows&logoColor=white"> | **Windows** | Windows 10 and 11 (64-bit) |

**You'll need:** an internet connection and admin access on your computer.

---

## After Setup — What's Next?

```
  1. Open a terminal            2. Type "claude"             3. Tell it what to build
  +------------------------+    +------------------------+    +------------------------+
  |  $                     |    |  $ claude              |    |  > Create a portfolio  |
  |                        |    |                        |    |    website with a      |
  |                        |    |  Claude Code v1.x      |    |    dark theme          |
  |                        |    |  Ready.                |    |                        |
  +------------------------+    +------------------------+    +------------------------+
```

**Example prompts to try:**
- *"Create a personal portfolio website with a dark theme"*
- *"Build a to-do app with a database that saves my tasks"*
- *"Make a simple 2D platformer game using Phaser"*

---

## FAQ

<details>
<summary><strong>Do I need to know how to code?</strong></summary>
<br>
No. Claude Code writes the code for you. You describe what you want in plain English, and Claude builds it. Vibe Kit just sets up the environment so Claude can do its thing.
</details>

<details>
<summary><strong>Is it free?</strong></summary>
<br>
Vibe Kit itself is free and open source. However, some services it configures (like the Anthropic API for Claude) require their own paid subscriptions. The wizard tells you which keys are needed and links to each service's pricing page.
</details>

<details>
<summary><strong>Can I run it again if something goes wrong?</strong></summary>
<br>
Yes. Vibe Kit is safe to re-run. It checks what's already installed and skips anything that's already set up. Your existing settings are preserved.
</details>

<details>
<summary><strong>What if I already have some of these tools installed?</strong></summary>
<br>
No problem. Vibe Kit detects existing installations and skips them. It won't overwrite your current setup.
</details>

<details>
<summary><strong>Can I uninstall everything it installed?</strong></summary>
<br>
Vibe Kit installs standard developer tools (Node.js, Git, VS Code, etc.) using your system's package manager. You can uninstall them the same way you'd uninstall any other app.
</details>

---

## For Developers

<details>
<summary><strong>Building from source, CLI options, and architecture details</strong></summary>

<br>

### Building from Source

**Prerequisites:** Node.js >= 20, npm

```bash
git clone https://github.com/wandering-pork/vibe-kit.git
cd vibe-kit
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
cp "$(which node)" dist/vibe-kit.exe

# 3. Inject the application blob into the binary
npx postject dist/vibe-kit.exe NODE_SEA_BLOB dist/sea-prep.blob \
  --sentinel-fuse NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2
```

The resulting `dist/vibe-kit.exe` (~68 MB) is fully self-contained.

### Building the Tauri Desktop App (optional)

For a smaller native app (~5 MB) with a system webview:

```bash
# Requires: Rust toolchain (rustup.rs), Visual Studio C++ Build Tools (Windows)
npm run build:sidecar
cd tauri-app && npm install && npm run build
```

### CLI Options

```
vibe-kit              Launch the setup wizard (web UI)
vibe-kit --headless   Run in headless mode (CLI prompts, no browser)
vibe-kit --help       Show help message
vibe-kit --version    Show version

Options:
  --port <number>    Port for the wizard UI (default: 3456)
  --stack <type>     Pre-select stack: web, mobile, gamedev, fullstack
  --no-open          Don't auto-open the browser
```

### Architecture

Vibe Kit has three layers:

```
  Shell Bootstrapper ──> Node.js Orchestrator ──> Web UI Wizard
  (install.sh/.ps1)      (src/installer/)         (src/ui/ on :3456)
        |                       |                        |
   Ensures Node.js        Installs tools           Streams progress
   Downloads bundle       Generates configs        via SSE to browser
```

For a deep dive, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

</details>

---

<div align="center">

<sub>Built with care by <a href="https://github.com/wandering-pork">@wandering-pork</a> — MIT License</sub>

</div>
