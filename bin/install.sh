#!/usr/bin/env bash
# AI Packaged — macOS/Linux Bootstrap Script
# Usage: curl -fsSL https://ai-packaged.dev/install.sh | bash
set -euo pipefail

BOLD='\033[1m'
DIM='\033[2m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
RED='\033[0;31m'
PURPLE='\033[0;35m'
NC='\033[0m'

INSTALL_DIR="$HOME/.ai-packaged"
BOOTSTRAP_URL="https://github.com/ai-packaged/ai-packaged/releases/latest/download/bootstrap.js"
NODE_MIN_VERSION=20

log()    { echo -e "${PURPLE}${BOLD}▸${NC} $1"; }
success(){ echo -e "${GREEN}✓${NC} $1"; }
warn()   { echo -e "${YELLOW}⚠${NC} $1"; }
error()  { echo -e "${RED}✗${NC} $1"; exit 1; }

echo ""
echo -e "${PURPLE}${BOLD}  ⚡ AI Packaged${NC}"
echo -e "${DIM}  Bootstrap your machine for AI-assisted development${NC}"
echo ""

# ── Check macOS or Linux ──────────────────────────────────────────────────────
OS="$(uname -s)"
case "$OS" in
  Darwin) PLATFORM="macos" ;;
  Linux)  PLATFORM="linux" ;;
  *)      error "Unsupported OS: $OS. Use install.ps1 for Windows." ;;
esac
log "Detected platform: $PLATFORM ($(uname -m))"

# ── Ensure Homebrew (macOS) ───────────────────────────────────────────────────
if [ "$PLATFORM" = "macos" ]; then
  if ! command -v brew &>/dev/null; then
    log "Installing Homebrew..."
    /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

    # Add Homebrew to PATH for Apple Silicon
    if [ -f /opt/homebrew/bin/brew ]; then
      eval "$(/opt/homebrew/bin/brew shellenv)"
      echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> "$HOME/.zprofile"
    fi
    success "Homebrew installed"
  else
    success "Homebrew already installed"
  fi
fi

# ── Ensure Node.js ────────────────────────────────────────────────────────────
install_node() {
  if [ "$PLATFORM" = "macos" ]; then
    log "Installing Node.js via Homebrew..."
    brew install node
  else
    log "Installing Node.js via package manager..."
    if command -v apt-get &>/dev/null; then
      curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
      sudo apt-get install -y nodejs
    elif command -v dnf &>/dev/null; then
      curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
      sudo dnf install -y nodejs
    else
      error "No supported package manager found. Install Node.js >= $NODE_MIN_VERSION manually."
    fi
  fi
}

if command -v node &>/dev/null; then
  NODE_VERSION=$(node -v | sed 's/v//' | cut -d. -f1)
  if [ "$NODE_VERSION" -ge "$NODE_MIN_VERSION" ]; then
    success "Node.js v$(node -v | sed 's/v//') already installed"
  else
    warn "Node.js $(node -v) is too old (need >= $NODE_MIN_VERSION)"
    install_node
  fi
else
  install_node
fi

# Verify Node.js
command -v node &>/dev/null || error "Node.js installation failed"
success "Node.js $(node -v | sed 's/v//') ready"

# ── Download and run bootstrap ────────────────────────────────────────────────
mkdir -p "$INSTALL_DIR"

log "Downloading AI Packaged..."
if command -v curl &>/dev/null; then
  curl -fsSL "$BOOTSTRAP_URL" -o "$INSTALL_DIR/bootstrap.js"
elif command -v wget &>/dev/null; then
  wget -q "$BOOTSTRAP_URL" -O "$INSTALL_DIR/bootstrap.js"
else
  error "Neither curl nor wget found"
fi
success "Downloaded bootstrap"

# ── Launch the setup wizard ───────────────────────────────────────────────────
log "Launching setup wizard..."
echo ""
node "$INSTALL_DIR/bootstrap.js" "$@"
