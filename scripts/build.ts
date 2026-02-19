/**
 * Build script — bundles the orchestrator + UI into a single dist/bootstrap.js
 * Run via: npx tsx scripts/build.ts
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PUBLIC = path.join(ROOT, 'src', 'ui', 'public');

console.log('⚡ Building AI Packaged...\n');

// 1. Run tsup to bundle TypeScript
console.log('▸ Bundling TypeScript with tsup...');
execSync('npx tsup src/cli/index.ts --format esm --out-dir dist --bundle --target node20 --clean --no-splitting', {
  cwd: ROOT,
  stdio: 'inherit',
});

// 2. Copy public assets to dist/public
console.log('\n▸ Copying public assets...');
const distPublic = path.join(DIST, 'public');
fs.mkdirSync(distPublic, { recursive: true });

for (const file of fs.readdirSync(PUBLIC)) {
  fs.copyFileSync(path.join(PUBLIC, file), path.join(distPublic, file));
}

// 3. Add shebang to bootstrap.js
console.log('▸ Adding shebang...');
const bootstrapPath = path.join(DIST, 'index.js');
const content = fs.readFileSync(bootstrapPath, 'utf-8');
if (!content.startsWith('#!/')) {
  fs.writeFileSync(bootstrapPath, `#!/usr/bin/env node\n${content}`);
}

// Rename to bootstrap.js
const finalPath = path.join(DIST, 'bootstrap.js');
if (fs.existsSync(finalPath)) fs.unlinkSync(finalPath);
fs.renameSync(bootstrapPath, finalPath);

console.log(`\n✓ Build complete: ${finalPath}`);
console.log(`  Public assets: ${distPublic}/`);
