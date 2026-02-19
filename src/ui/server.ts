import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { exec as execCb } from 'node:child_process';
import os from 'node:os';
import { stackRoutes } from './routes/stack.js';
import { mcpRoutes } from './routes/mcp.js';
import { keysRoutes } from './routes/keys.js';
import { installRoutes } from './routes/install.js';
import { getEmbeddedAssets } from './embedded-assets.js';

interface ServerOptions {
  port?: number;
  open?: boolean;
}

/**
 * Create and configure the Express application.
 */
function createApp(): express.Express {
  const app = express();

  // Body parsing
  app.use(express.json());

  // Try filesystem first (dev mode), fall back to embedded assets (exe mode)
  const publicDir = resolvePublicDir();
  const embedded = getEmbeddedAssets();

  if (publicDir) {
    // Dev mode: serve from filesystem
    app.use(express.static(publicDir));
  }

  // API routes
  app.use('/api/stacks', stackRoutes);
  app.use('/api/mcp', mcpRoutes);
  app.use('/api/keys', keysRoutes);
  app.use('/api/install', installRoutes);

  // Serve static files — embedded fallback for exe mode
  app.get('/styles.css', (_req, res) => {
    if (publicDir && fs.existsSync(path.join(publicDir, 'styles.css'))) {
      return res.sendFile(path.join(publicDir, 'styles.css'));
    }
    res.type('text/css').send(embedded.css);
  });

  app.get('/app.js', (_req, res) => {
    if (publicDir && fs.existsSync(path.join(publicDir, 'app.js'))) {
      return res.sendFile(path.join(publicDir, 'app.js'));
    }
    res.type('application/javascript').send(embedded.js);
  });

  // SPA fallback: serve index.html
  app.get('*', (_req, res) => {
    if (publicDir && fs.existsSync(path.join(publicDir, 'index.html'))) {
      return res.sendFile(path.join(publicDir, 'index.html'));
    }
    res.type('text/html').send(embedded.html);
  });

  return app;
}

/**
 * Find the public directory on disk, or return null if not found.
 */
function resolvePublicDir(): string | null {
  // Try several possible locations
  const candidates = [
    // Dev mode (running via tsx from src/)
    path.resolve(process.cwd(), 'src', 'ui', 'public'),
    // Bundled mode (dist/public/)
    typeof __dirname !== 'undefined' ? path.join(__dirname, 'public') : null,
    // Relative to exe
    path.join(path.dirname(process.execPath), 'public'),
  ].filter(Boolean) as string[];

  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'index.html'))) {
      return dir;
    }
  }

  return null;
}

/**
 * Open the browser to the given URL.
 */
function openBrowser(url: string): void {
  const platform = os.platform();
  let command: string;

  if (platform === 'darwin') {
    command = `open "${url}"`;
  } else if (platform === 'win32') {
    command = `start "" "${url}"`;
  } else {
    command = `xdg-open "${url}"`;
  }

  execCb(command, { shell: platform === 'win32' ? 'cmd.exe' : '/bin/bash' }, (err) => {
    if (err) {
      console.log(`  Open ${url} in your browser to continue.`);
    }
  });
}

/**
 * Start the Express server and open the browser.
 */
export function startServer(options: ServerOptions = {}): Promise<void> {
  const port = options.port ?? 3456;
  const shouldOpen = options.open ?? true;

  return new Promise((resolve, reject) => {
    const app = createApp();

    const server = app.listen(port, () => {
      const url = `http://localhost:${port}`;

      console.log('');
      console.log('  ⚡ AI Packaged');
      console.log('  ─────────────────────────────────────');
      console.log(`  Setup wizard running at: ${url}`);
      console.log('');

      if (shouldOpen) {
        console.log('  Opening browser...');
        openBrowser(url);
      }

      console.log('  Keep this window open during setup.');
      console.log('  Press Ctrl+C to stop.');
      console.log('');

      resolve();
    });

    server.on('error', (err: NodeJS.ErrnoException) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`\n  Error: Port ${port} is already in use.`);
        console.error('  Is another instance of AI Packaged running?\n');
      }
      reject(err);
    });
  });
}
