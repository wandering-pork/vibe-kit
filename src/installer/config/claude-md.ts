import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { backupFile, ensureDir } from '../platform/common.js';
import type { StackType } from '../types.js';

// ── Template Fragments (inline) ─────────────────────────────────────────────

const BASE_TEMPLATE = `# CLAUDE.md — Project Instructions

This file is loaded automatically by Claude Code and provides persistent
context for every conversation in this repository.

## General Guidelines

- Follow existing code style and conventions in the project.
- Write clear, self-documenting code with descriptive variable names.
- Prefer small, focused functions over large monolithic ones.
- Add comments only where the intent is non-obvious.
- When making changes, run the existing test suite to verify nothing breaks.
- Prefer composition over inheritance.
- Use TypeScript strict mode conventions when working with TS files.

## Commit Conventions

- Use conventional commit messages: \`type(scope): description\`
- Types: feat, fix, docs, style, refactor, test, chore
- Keep commits small and focused on a single change.

## Project Structure

- Keep source code in \`src/\`.
- Keep tests next to the code they test, or in a \`__tests__\` directory.
- Configuration files belong in the project root.
`;

const STACK_FRAGMENTS: Record<StackType, string> = {
  web: `
## Web Stack Notes

- This project uses a modern web stack (React / Next.js / Vite or similar).
- Prefer server components where possible (if using Next.js App Router).
- Use CSS Modules or Tailwind CSS for styling — avoid global CSS overrides.
- Ensure pages are accessible (semantic HTML, ARIA attributes).
- Optimise images and assets for Core Web Vitals.
- Use \`pnpm\` as the package manager.
`,

  mobile: `
## Mobile Stack Notes

- This project targets mobile platforms via React Native / Expo.
- Test on both iOS and Android before considering a change complete.
- Prefer platform-agnostic APIs; use \`Platform.select\` only when necessary.
- Follow React Native performance best practices (avoid unnecessary re-renders, use FlatList for long lists).
- Use \`pnpm\` as the package manager.
`,

  gamedev: `
## Game Development Notes

- This project uses a game engine (Godot, Unity, or similar).
- Keep game logic separated from rendering code.
- Prefer composition-based entity patterns.
- Document any custom editor tools or plugins.
- Be mindful of frame-budget and memory allocations in hot paths.
`,

  fullstack: `
## Full-Stack Notes

- This project spans both front-end and back-end code.
- Keep API contracts well-defined (OpenAPI / tRPC / GraphQL schemas).
- Use environment variables for configuration — never hard-code secrets.
- Database migrations should be idempotent and reversible.
- Validate inputs on both client and server.
- Use \`pnpm\` as the package manager.
`,

  custom: `
## Custom Stack

- Adapt guidelines to the specific tools and frameworks chosen for this project.
- Document any non-standard build steps or dependencies in this file.
`,
};

// ── Public API ──────────────────────────────────────────────────────────────

/**
 * Generate ~/.claude/CLAUDE.md by composing the base template with a
 * stack-specific fragment. Backs up the existing file before overwriting.
 */
export async function generateClaudeMd(stack: StackType): Promise<void> {
  const claudeDir = path.join(os.homedir(), '.claude');
  const claudeMdPath = path.join(claudeDir, 'CLAUDE.md');
  const backupDir = path.join(os.homedir(), '.ai-packaged', 'backups');

  // Back up existing CLAUDE.md if present
  await backupFile(claudeMdPath, backupDir);

  // Compose content
  const fragment = STACK_FRAGMENTS[stack] ?? STACK_FRAGMENTS.custom;
  const content = BASE_TEMPLATE + fragment;

  // Write
  await ensureDir(claudeDir);
  await fs.writeFile(claudeMdPath, content, 'utf-8');
}
