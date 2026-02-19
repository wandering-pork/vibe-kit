/**
 * Build sidecar script — compiles dist/bootstrap.js into platform-specific
 * standalone binaries using @yao-pkg/pkg for use as Tauri sidecars.
 *
 * Run via: npx tsx scripts/build-sidecar.ts
 *
 * Output goes to tauri-app/src-tauri/binaries/ with names following
 * Tauri's triple naming convention.
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const BOOTSTRAP = path.join(DIST, 'bootstrap.js');
const BINARIES_DIR = path.join(ROOT, 'tauri-app', 'src-tauri', 'binaries');

/** Mapping from pkg target triples to Tauri sidecar naming convention */
const TARGETS = [
  {
    pkg: 'node20-win-x64',
    output: 'ai-packaged-sidecar-x86_64-pc-windows-msvc.exe',
  },
  {
    pkg: 'node20-macos-arm64',
    output: 'ai-packaged-sidecar-aarch64-apple-darwin',
  },
  {
    pkg: 'node20-macos-x64',
    output: 'ai-packaged-sidecar-x86_64-apple-darwin',
  },
] as const;

async function main() {
  console.log('⚡ Building sidecar binaries...\n');

  // 1. Run the project build to produce dist/bootstrap.js
  console.log('▸ Step 1: Building dist/bootstrap.js...');
  execSync('npm run build', { cwd: ROOT, stdio: 'inherit' });

  if (!fs.existsSync(BOOTSTRAP)) {
    console.error(`✗ Expected build output not found: ${BOOTSTRAP}`);
    process.exit(1);
  }

  // 2. Ensure the binaries output directory exists
  fs.mkdirSync(BINARIES_DIR, { recursive: true });

  // 3. Also copy public assets next to bootstrap.js so pkg can include them
  //    pkg uses --assets to bundle extra files into the binary's snapshot fs.
  const distPublic = path.join(DIST, 'public');
  if (!fs.existsSync(distPublic)) {
    console.error('✗ dist/public/ not found — build may have failed.');
    process.exit(1);
  }

  // 4. Compile for each target using pkg
  const targetFlag = process.argv.find((a) => a.startsWith('--target='));
  const onlyTarget = targetFlag ? targetFlag.split('=')[1] : undefined;

  for (const target of TARGETS) {
    if (onlyTarget && !target.output.includes(onlyTarget)) {
      console.log(`  ⊘ Skipping ${target.output} (filtered)`);
      continue;
    }

    console.log(`\n▸ Compiling for ${target.pkg} → ${target.output}`);

    const outputPath = path.join(BINARIES_DIR, target.output);

    // pkg compiles the JS file into a standalone executable
    // --targets specifies the platform, --output the destination
    // --assets bundles the public directory into the snapshot filesystem
    const pkgCmd = [
      'npx @yao-pkg/pkg',
      `"${BOOTSTRAP}"`,
      `--targets ${target.pkg}`,
      `--output "${outputPath}"`,
      `--assets "${distPublic}/**/*"`,
      '--compress GZip',
    ].join(' ');

    try {
      execSync(pkgCmd, { cwd: ROOT, stdio: 'inherit' });
      console.log(`  ✓ Built ${target.output}`);
    } catch (err) {
      console.error(`  ✗ Failed to build ${target.output}`);
      console.error(err);
      process.exit(1);
    }
  }

  console.log('\n✓ Sidecar binaries built successfully.');
  console.log(`  Output: ${BINARIES_DIR}`);

  // List what was produced
  const files = fs.readdirSync(BINARIES_DIR).filter((f) => f !== '.gitkeep');
  for (const f of files) {
    const stat = fs.statSync(path.join(BINARIES_DIR, f));
    const sizeMB = (stat.size / 1024 / 1024).toFixed(1);
    console.log(`  • ${f} (${sizeMB} MB)`);
  }
}

main().catch((err) => {
  console.error('Fatal error:', err.message);
  process.exit(1);
});
