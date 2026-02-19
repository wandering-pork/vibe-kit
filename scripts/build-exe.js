/**
 * Build a standalone .exe using Node.js Single Executable Applications (SEA).
 *
 * Steps:
 * 1. Bundle to CJS with tsup
 * 2. Create SEA config
 * 3. Generate SEA blob
 * 4. Copy node.exe and inject the blob
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const CJS_DIST = path.join(ROOT, 'dist-cjs');

console.log('⚡ Building AI Packaged standalone .exe\n');

// 1. Bundle CJS
console.log('▸ Bundling to CJS...');
execSync('npx tsup src/cli/index.ts --format cjs --out-dir dist-cjs --target node20 --clean --no-splitting', {
  cwd: ROOT,
  stdio: 'inherit',
});

// 2. Copy public assets into dist-cjs
console.log('\n▸ Copying public assets...');
const publicSrc = path.join(ROOT, 'src', 'ui', 'public');
const publicDest = path.join(CJS_DIST, 'public');
fs.mkdirSync(publicDest, { recursive: true });
for (const file of fs.readdirSync(publicSrc)) {
  fs.copyFileSync(path.join(publicSrc, file), path.join(publicDest, file));
}

// 3. Create SEA config
console.log('▸ Creating SEA config...');
const seaConfig = {
  main: 'dist-cjs/index.cjs',
  output: 'dist/sea-prep.blob',
  disableExperimentalSEAWarning: true,
  useSnapshot: false,
  useCodeCache: true,
  assets: {
    'public/index.html': 'src/ui/public/index.html',
    'public/styles.css': 'src/ui/public/styles.css',
    'public/app.js': 'src/ui/public/app.js',
  },
};

fs.mkdirSync(DIST, { recursive: true });
fs.writeFileSync(path.join(ROOT, 'sea-config.json'), JSON.stringify(seaConfig, null, 2));

// 4. Generate blob
console.log('▸ Generating SEA blob...');
execSync('node --experimental-sea-config sea-config.json', {
  cwd: ROOT,
  stdio: 'inherit',
});

// 5. Copy node.exe
const exePath = path.join(DIST, 'ai-packaged.exe');
console.log('▸ Copying Node.js binary...');
fs.copyFileSync(process.execPath, exePath);

// 6. Remove signature (Windows)
console.log('▸ Removing signature...');
try {
  execSync(`signtool remove /s "${exePath}"`, { stdio: 'pipe' });
} catch {
  // signtool may not be available — try postject directly
  console.log('  (signtool not found, skipping signature removal)');
}

// 7. Inject blob
console.log('▸ Injecting SEA blob...');
execSync(
  `npx postject "${exePath}" NODE_SEA_BLOB dist/sea-prep.blob --sentinel-fuse NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2`,
  {
    cwd: ROOT,
    stdio: 'inherit',
  }
);

// Clean up
fs.unlinkSync(path.join(ROOT, 'sea-config.json'));

const stats = fs.statSync(exePath);
const sizeMB = (stats.size / 1024 / 1024).toFixed(1);
console.log(`\n✓ Built: ${exePath} (${sizeMB} MB)`);
console.log('  Run it with: .\\dist\\ai-packaged.exe');
