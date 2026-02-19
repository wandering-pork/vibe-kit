import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/cli/index.ts'],
  format: ['cjs'],
  outDir: 'dist-cjs',
  target: 'node20',
  clean: true,
  splitting: false,
  noExternal: [/.*/], // Bundle everything including node_modules
  banner: {},
});
