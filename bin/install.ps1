# AI Packaged — Windows Bootstrap Script
# Usage: irm https://ai-packaged.dev/install.ps1 | iex
#Requires -Version 5.1

$ErrorActionPreference = "Stop"

$InstallDir = "$env:USERPROFILE\.ai-packaged"
$BootstrapUrl = "https://github.com/ai-packaged/ai-packaged/releases/latest/download/bootstrap.js"
$NodeMinVersion = 20

function Write-Logo {
    Write-Host ""
    Write-Host "  ⚡ AI Packaged" -ForegroundColor Magenta
    Write-Host "  Bootstrap your machine for AI-assisted development" -ForegroundColor DarkGray
    Write-Host ""
}

function Write-Step  { param($msg) Write-Host "▸ $msg" -ForegroundColor Magenta }
function Write-Ok    { param($msg) Write-Host "✓ $msg" -ForegroundColor Green }
function Write-Warn  { param($msg) Write-Host "⚠ $msg" -ForegroundColor Yellow }
function Write-Fail  { param($msg) Write-Host "✗ $msg" -ForegroundColor Red; exit 1 }

Write-Logo

# ── Check Windows ─────────────────────────────────────────────────────────────
if ($env:OS -ne "Windows_NT") {
    Write-Fail "This script is for Windows. Use install.sh for macOS/Linux."
}
Write-Step "Detected platform: Windows ($env:PROCESSOR_ARCHITECTURE)"

# ── Ensure winget ─────────────────────────────────────────────────────────────
$hasWinget = Get-Command winget -ErrorAction SilentlyContinue
if (-not $hasWinget) {
    Write-Warn "winget not found. It should be pre-installed on Windows 10/11."
    Write-Step "Attempting to install App Installer from Microsoft Store..."
    try {
        Add-AppxPackage -RegisterByFamilyName -MainPackage Microsoft.DesktopAppInstaller_8wekyb3d8bbwe
        Write-Ok "winget installed"
    } catch {
        Write-Fail "Could not install winget. Please install 'App Installer' from the Microsoft Store manually."
    }
} else {
    Write-Ok "winget available"
}

# ── Ensure Node.js ────────────────────────────────────────────────────────────
function Install-NodeJS {
    Write-Step "Installing Node.js via winget..."
    winget install --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements -e
    if ($LASTEXITCODE -ne 0) {
        Write-Fail "Failed to install Node.js"
    }

    # Refresh PATH
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")
}

$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
if ($nodeCmd) {
    $nodeVersion = (node -v) -replace '^v', '' -replace '\..*', ''
    if ([int]$nodeVersion -ge $NodeMinVersion) {
        Write-Ok "Node.js v$((node -v) -replace '^v', '') already installed"
    } else {
        Write-Warn "Node.js v$((node -v) -replace '^v', '') is too old (need >= $NodeMinVersion)"
        Install-NodeJS
    }
} else {
    Install-NodeJS
}

# Verify Node.js
$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCmd) {
    Write-Fail "Node.js installation failed. Please restart your terminal and try again."
}
Write-Ok "Node.js $((node -v) -replace '^v', '') ready"

# ── Download bootstrap ────────────────────────────────────────────────────────
New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null

Write-Step "Downloading AI Packaged..."
try {
    Invoke-WebRequest -Uri $BootstrapUrl -OutFile "$InstallDir\bootstrap.js" -UseBasicParsing
    Write-Ok "Downloaded bootstrap"
} catch {
    Write-Fail "Failed to download bootstrap: $_"
}

# ── Launch setup wizard ──────────────────────────────────────────────────────
Write-Step "Launching setup wizard..."
Write-Host ""
node "$InstallDir\bootstrap.js" $args
