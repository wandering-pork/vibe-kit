// ===================================================================
// AI Packaged — Setup Wizard Logic
// ===================================================================

// --- State ---
const state = {
  currentStep: 0,
  stack: null,
  mcpServers: [],
  apiKeys: {},
  permissionPreset: null,
};

const STEPS = ['welcome', 'stack', 'mcp', 'keys', 'permissions', 'install', 'done'];

// --- Data ---

const STACKS = [
  {
    id: 'web',
    name: 'Web App',
    icon: '🌐',
    desc: 'Build web applications with React, Next.js, and modern tooling',
  },
  {
    id: 'mobile',
    name: 'Mobile App',
    icon: '📱',
    desc: 'Build cross-platform mobile apps with React Native and Expo',
  },
  {
    id: 'gamedev',
    name: 'Game Dev',
    icon: '🎮',
    desc: 'Create browser games with Phaser, Three.js, or Kaboom',
  },
  {
    id: 'fullstack',
    name: 'Full Stack',
    icon: '🚀',
    desc: 'Everything included — web, mobile, and backend tools',
    badge: 'Recommended',
  },
  {
    id: 'custom',
    name: 'Custom',
    icon: '⚙️',
    desc: 'Pick and choose exactly what you need',
  },
];

const MCP_SERVERS = [
  { id: 'filesystem',   name: 'Filesystem',    icon: '📁', desc: 'Read, write, and manage files on your local machine',                         keys: [],                                               stacks: ['web','mobile','gamedev','fullstack'] },
  { id: 'github',       name: 'GitHub',         icon: '🐙', desc: 'Create repos, manage issues/PRs, search code on GitHub',                      keys: [{ key: 'GITHUB_TOKEN', name: 'GitHub Token', desc: 'Personal access token for GitHub API access', url: 'https://github.com/settings/tokens' }], stacks: ['web','mobile','gamedev','fullstack'] },
  { id: 'fetch',        name: 'Fetch',          icon: '🌍', desc: 'Fetch and parse web content, APIs, and documentation',                        keys: [],                                               stacks: ['web','mobile','gamedev','fullstack'] },
  { id: 'memory',       name: 'Memory',         icon: '🧠', desc: 'Persistent knowledge graph for storing and retrieving information',            keys: [],                                               stacks: ['web','mobile','gamedev','fullstack'] },
  { id: 'brave-search', name: 'Brave Search',   icon: '🔍', desc: 'Search the web using Brave Search API for up-to-date information',             keys: [{ key: 'BRAVE_API_KEY', name: 'Brave Search API Key', desc: 'API key for Brave Search web queries', url: 'https://brave.com/search/api/' }], stacks: ['web','gamedev','fullstack'] },
  { id: 'vercel',       name: 'Vercel',         icon: '▲',  desc: 'Deploy and manage Vercel projects, check deployments and logs',                keys: [{ key: 'VERCEL_TOKEN', name: 'Vercel Token', desc: 'API token for managing Vercel deployments', url: 'https://vercel.com/account/tokens' }], stacks: ['web','fullstack'] },
  { id: 'supabase',     name: 'Supabase',       icon: '⚡', desc: 'Manage Supabase databases, auth, and storage',                                keys: [{ key: 'SUPABASE_ACCESS_TOKEN', name: 'Supabase Access Token', desc: 'Access token for Supabase project management', url: 'https://supabase.com/dashboard/account/tokens' }], stacks: ['web','fullstack'] },
  { id: 'playwright',   name: 'Playwright',     icon: '🎭', desc: 'Browser automation for testing, scraping, and interacting with web pages',     keys: [],                                               stacks: ['web','fullstack'] },
  { id: 'expo',         name: 'Expo',           icon: '📲', desc: 'Manage Expo projects, builds, and deployments for React Native',               keys: [{ key: 'EXPO_ACCESS_TOKEN', name: 'Expo Access Token', desc: 'Access token for Expo build and deployment services', url: 'https://expo.dev/accounts/[account]/settings/access-tokens' }], stacks: ['mobile','fullstack'] },
  { id: 'react-native', name: 'React Native',   icon: '⚛️', desc: 'React Native development tools and documentation access',                     keys: [],                                               stacks: ['mobile','fullstack'] },
  { id: 'notion',       name: 'Notion',         icon: '📝', desc: 'Read and manage Notion pages, databases, and content',                        keys: [{ key: 'NOTION_API_KEY', name: 'Notion API Key', desc: 'Internal integration token for Notion API access', url: 'https://www.notion.so/my-integrations' }], stacks: [] },
  { id: 'context7',     name: 'Context7',       icon: '📚', desc: 'Access up-to-date documentation for any library or framework',                keys: [],                                               stacks: [] },
];

const PERMISSIONS = [
  {
    id: 'permissive',
    name: 'Permissive',
    icon: '🟢',
    desc: 'Claude can run commands, edit files, and browse the web automatically. Best for beginners and fast iteration.',
    badge: 'Recommended',
  },
  {
    id: 'cautious',
    name: 'Cautious',
    icon: '🟡',
    desc: 'Claude asks before running commands or making changes. Better for experienced developers who want control.',
  },
];

const TOOLS_BY_STACK = {
  web:       ['node', 'git', 'vscode', 'pnpm'],
  mobile:    ['node', 'git', 'vscode', 'pnpm', 'expo-cli'],
  gamedev:   ['node', 'git', 'vscode', 'pnpm'],
  fullstack: ['node', 'git', 'vscode', 'pnpm', 'expo-cli', 'docker'],
  custom:    ['node', 'git', 'vscode'],
};

// --- Init ---
document.addEventListener('DOMContentLoaded', () => {
  renderStepIndicator();
  renderStackCards();
  renderPermissionCards();
});

// --- Navigation ---

function showStep(index) {
  STEPS.forEach((stepId, i) => {
    const el = document.getElementById(`step-${stepId}`);
    if (i === index) {
      el.classList.remove('hidden');
      // Re-trigger animation
      el.style.animation = 'none';
      el.offsetHeight; // force reflow
      el.style.animation = '';
    } else {
      el.classList.add('hidden');
    }
  });
  state.currentStep = index;
  updateStepIndicator();
}

function nextStep() {
  const next = state.currentStep + 1;
  if (next >= STEPS.length) return;

  // Pre-render step content before showing
  const stepName = STEPS[next];
  if (stepName === 'mcp') renderMCPList();
  if (stepName === 'keys') renderKeysForm();
  if (stepName === 'install') startInstall();

  showStep(next);
}

function prevStep() {
  if (state.currentStep <= 0) return;
  showStep(state.currentStep - 1);
}

// --- Step Indicator ---

function renderStepIndicator() {
  const container = document.getElementById('stepIndicator');
  container.innerHTML = '';
  STEPS.forEach((_, i) => {
    if (i > 0) {
      const conn = document.createElement('div');
      conn.className = 'step-dot-connector';
      conn.dataset.index = i;
      container.appendChild(conn);
    }
    const dot = document.createElement('div');
    dot.className = 'step-dot';
    dot.dataset.index = i;
    container.appendChild(dot);
  });
  updateStepIndicator();
}

function updateStepIndicator() {
  const dots = document.querySelectorAll('.step-dot');
  const conns = document.querySelectorAll('.step-dot-connector');

  dots.forEach((dot, i) => {
    dot.classList.remove('active', 'completed');
    if (i === state.currentStep) {
      dot.classList.add('active');
    } else if (i < state.currentStep) {
      dot.classList.add('completed');
    }
  });

  conns.forEach((conn) => {
    const idx = parseInt(conn.dataset.index);
    conn.classList.toggle('completed', idx <= state.currentStep);
  });
}

// --- Stack Selection ---

function renderStackCards() {
  const grid = document.getElementById('stackGrid');
  grid.innerHTML = STACKS.map(s => `
    <div class="card${state.stack === s.id ? ' selected' : ''}" onclick="selectStack('${s.id}')">
      <div class="card-check"></div>
      <div class="card-icon">${s.icon}</div>
      <div class="card-title">
        ${s.name}
        ${s.badge ? `<span class="card-badge">${s.badge}</span>` : ''}
      </div>
      <div class="card-desc">${s.desc}</div>
    </div>
  `).join('');
}

function selectStack(stackId) {
  state.stack = stackId;
  renderStackCards();

  // Set default MCP servers based on stack
  if (stackId === 'custom') {
    // For custom, select all servers
    state.mcpServers = MCP_SERVERS.map(s => s.id);
  } else {
    state.mcpServers = MCP_SERVERS
      .filter(s => s.stacks.includes(stackId))
      .map(s => s.id);
  }

  document.getElementById('stackNext').disabled = false;
}

// --- MCP Server List ---

function renderMCPList() {
  const list = document.getElementById('mcpList');
  list.innerHTML = MCP_SERVERS.map(server => {
    const enabled = state.mcpServers.includes(server.id);
    const hasKeys = server.keys.length > 0;
    return `
      <div class="mcp-item${enabled ? ' enabled' : ''}">
        <div class="mcp-info">
          <div class="mcp-icon">${server.icon}</div>
          <div class="mcp-details">
            <div class="mcp-name">${server.name}</div>
            <div class="mcp-desc">${server.desc}</div>
            ${hasKeys ? `<span class="mcp-keys-badge">Requires API key</span>` : ''}
          </div>
        </div>
        <label class="toggle-switch">
          <input type="checkbox" ${enabled ? 'checked' : ''} onchange="toggleMCP('${server.id}')">
          <span class="toggle-slider"></span>
        </label>
      </div>
    `;
  }).join('');
}

function toggleMCP(id) {
  const idx = state.mcpServers.indexOf(id);
  if (idx >= 0) {
    state.mcpServers.splice(idx, 1);
  } else {
    state.mcpServers.push(id);
  }
  renderMCPList();
}

// --- API Keys Form ---

function getRequiredKeys() {
  const keys = [];
  // Always include Anthropic key first
  keys.push({
    key: 'ANTHROPIC_API_KEY',
    name: 'Anthropic API Key',
    desc: 'Required for Claude Code to function',
    url: 'https://console.anthropic.com/settings/keys',
    required: true,
  });

  // Add keys for enabled MCP servers
  for (const serverId of state.mcpServers) {
    const server = MCP_SERVERS.find(s => s.id === serverId);
    if (server) {
      for (const k of server.keys) {
        if (!keys.find(existing => existing.key === k.key)) {
          keys.push({ ...k, required: true });
        }
      }
    }
  }
  return keys;
}

function renderKeysForm() {
  const form = document.getElementById('keysForm');
  const requiredKeys = getRequiredKeys();

  form.innerHTML = requiredKeys.map(k => `
    <div class="key-input-group">
      <div class="key-input-label">
        <span>${k.name}${k.required ? '<span class="key-input-required">*</span>' : ''}</span>
        ${k.url ? `<a href="${k.url}" target="_blank" rel="noopener">Get key →</a>` : ''}
      </div>
      <div class="key-input-desc">${k.desc}</div>
      <div class="key-input-wrapper">
        <input
          type="password"
          class="key-input"
          id="key-${k.key}"
          placeholder="${getPlaceholder(k.key)}"
          value="${state.apiKeys[k.key] || ''}"
          oninput="handleKeyInput('${k.key}', this)"
          autocomplete="off"
          spellcheck="false"
        >
        <span class="key-input-icon" id="icon-${k.key}"></span>
      </div>
    </div>
  `).join('');
}

function getPlaceholder(key) {
  const placeholders = {
    'ANTHROPIC_API_KEY': 'sk-ant-...',
    'GITHUB_TOKEN': 'ghp_... or github_pat_...',
    'BRAVE_API_KEY': 'BSA...',
    'VERCEL_TOKEN': 'Bearer ...',
    'SUPABASE_ACCESS_TOKEN': 'sbp_...',
    'EXPO_ACCESS_TOKEN': 'expo_...',
    'NOTION_API_KEY': 'ntn_...',
  };
  return placeholders[key] || 'Enter your API key...';
}

function handleKeyInput(key, input) {
  const value = input.value.trim();
  state.apiKeys[key] = value;

  const icon = document.getElementById(`icon-${key}`);
  const valid = validateSingleKey(key, value);

  input.classList.remove('valid', 'invalid');
  if (value.length > 0) {
    input.classList.add(valid ? 'valid' : 'invalid');
    icon.textContent = valid ? '✓' : '✗';
  } else {
    icon.textContent = '';
  }

  updateKeysNextButton();
}

function validateSingleKey(key, value) {
  if (!value) return false;
  switch (key) {
    case 'ANTHROPIC_API_KEY':
      return value.startsWith('sk-ant-');
    case 'GITHUB_TOKEN':
      return value.startsWith('ghp_') || value.startsWith('github_pat_');
    default:
      return value.length > 0;
  }
}

function updateKeysNextButton() {
  const requiredKeys = getRequiredKeys().filter(k => k.required);
  const allValid = requiredKeys.every(k => validateSingleKey(k.key, state.apiKeys[k.key]));
  document.getElementById('keysNext').disabled = !allValid;
}

async function validateKeys() {
  try {
    const resp = await fetch('/api/keys/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ keys: state.apiKeys }),
    });
    return await resp.json();
  } catch {
    return { valid: false };
  }
}

// --- Permissions ---

function renderPermissionCards() {
  const grid = document.getElementById('permGrid');
  grid.innerHTML = PERMISSIONS.map(p => `
    <div class="card${state.permissionPreset === p.id ? ' selected' : ''}" onclick="selectPermission('${p.id}')">
      <div class="card-check"></div>
      <div class="card-icon">${p.icon}</div>
      <div class="card-title">
        ${p.name}
        ${p.badge ? `<span class="card-badge">${p.badge}</span>` : ''}
      </div>
      <div class="card-desc">${p.desc}</div>
    </div>
  `).join('');
}

function selectPermission(preset) {
  state.permissionPreset = preset;
  renderPermissionCards();
  document.getElementById('permNext').disabled = false;
}

// --- Install ---

function getToolsForStack(stack) {
  return TOOLS_BY_STACK[stack] || TOOLS_BY_STACK.custom;
}

async function startInstall() {
  const progressList = document.getElementById('progressList');
  const progressBar = document.getElementById('progressBar');
  const progressStatus = document.getElementById('progressStatus');

  progressList.innerHTML = '';
  progressBar.style.width = '0%';
  progressStatus.textContent = 'Starting installation...';

  const plan = {
    stack: state.stack,
    tools: getToolsForStack(state.stack),
    mcpServers: state.mcpServers,
    permissionPreset: state.permissionPreset,
    apiKeys: state.apiKeys,
  };

  try {
    const response = await fetch('/api/install', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(plan),
    });

    if (!response.ok) {
      addProgressItem('❌', `Server error: ${response.status}`, 'error');
      progressStatus.textContent = 'Installation failed.';
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      // Keep last incomplete line in buffer
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6).trim();
          if (data) {
            try {
              const event = JSON.parse(data);
              handleSSE(event);
            } catch {
              // Not valid JSON, skip
            }
          }
        }
      }
    }

    // Process any remaining buffer
    if (buffer.startsWith('data: ')) {
      try {
        const event = JSON.parse(buffer.slice(6).trim());
        handleSSE(event);
      } catch {
        // ignore
      }
    }

  } catch (err) {
    addProgressItem('❌', `Connection error: ${err.message}`, 'error');
    progressStatus.textContent = 'Installation failed. Check your connection.';
  }
}

function handleSSE(event) {
  const { type, message, progress, status, error } = event;

  switch (type) {
    case 'progress':
      addProgressItem('⏳', message, 'running');
      if (typeof progress === 'number') {
        updateProgressBar(progress);
      }
      document.getElementById('progressStatus').textContent = message;
      break;

    case 'success':
      // Update the last running item to success
      updateLastRunningItem('✅', 'success');
      if (typeof progress === 'number') {
        updateProgressBar(progress);
      }
      if (message) {
        document.getElementById('progressStatus').textContent = message;
      }
      break;

    case 'error':
      updateLastRunningItem('❌', 'error');
      addProgressItem('❌', error || message || 'Unknown error', 'error');
      document.getElementById('progressStatus').textContent = 'An error occurred.';
      break;

    case 'warning':
      addProgressItem('⚠️', message, 'warning');
      break;

    case 'complete':
      updateProgressBar(100);
      document.getElementById('progressStatus').textContent = 'Installation complete!';
      // Auto-advance to done step after a moment
      setTimeout(() => showStep(STEPS.indexOf('done')), 1200);
      break;

    case 'step':
      addProgressItem('⏳', message, 'running');
      if (typeof progress === 'number') {
        updateProgressBar(progress);
      }
      document.getElementById('progressStatus').textContent = message;
      break;

    case 'step:done':
      updateLastRunningItem('✅', 'success');
      break;

    default:
      if (message) {
        addProgressItem('ℹ️', message, '');
      }
  }
}

function addProgressItem(icon, text, status) {
  const list = document.getElementById('progressList');
  const item = document.createElement('div');
  item.className = `progress-item ${status || ''}`;
  item.innerHTML = `
    <span class="progress-icon${status === 'running' ? ' spinning' : ''}">${icon}</span>
    <span class="progress-text">${escapeHtml(text)}</span>
  `;
  list.appendChild(item);
  // Auto scroll
  list.scrollTop = list.scrollHeight;
}

function updateLastRunningItem(icon, status) {
  const items = document.querySelectorAll('.progress-item.running');
  const last = items[items.length - 1];
  if (last) {
    last.classList.remove('running');
    last.classList.add(status);
    const iconEl = last.querySelector('.progress-icon');
    if (iconEl) {
      iconEl.classList.remove('spinning');
      iconEl.textContent = icon;
    }
  }
}

function updateProgressBar(percent) {
  const bar = document.getElementById('progressBar');
  bar.style.width = `${Math.min(100, Math.max(0, percent))}%`;
}

// --- Helpers ---

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
