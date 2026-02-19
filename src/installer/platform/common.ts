import { exec as execCb, spawn } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs/promises';
import path from 'node:path';
import https from 'node:https';
import http from 'node:http';

const execAsync = promisify(execCb);

export interface ExecResult {
  stdout: string;
  stderr: string;
  exitCode: number;
}

/**
 * Execute a command and return stdout/stderr/exitCode.
 */
export async function exec(command: string, options?: { cwd?: string; env?: NodeJS.ProcessEnv; timeout?: number }): Promise<ExecResult> {
  try {
    const { stdout, stderr } = await execAsync(command, {
      cwd: options?.cwd,
      env: { ...process.env, ...options?.env },
      timeout: options?.timeout ?? 120_000,
      shell: process.platform === 'win32' ? 'powershell.exe' : '/bin/bash',
    });
    return { stdout: stdout.trim(), stderr: stderr.trim(), exitCode: 0 };
  } catch (err: any) {
    return {
      stdout: (err.stdout ?? '').trim(),
      stderr: (err.stderr ?? err.message ?? '').trim(),
      exitCode: err.code ?? 1,
    };
  }
}

/**
 * Spawn a command with real-time output streaming.
 */
export function spawnWithProgress(
  command: string,
  args: string[],
  onData: (line: string) => void,
  options?: { cwd?: string; env?: NodeJS.ProcessEnv }
): Promise<number> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: options?.cwd,
      env: { ...process.env, ...options?.env },
      shell: process.platform === 'win32' ? 'powershell.exe' : '/bin/bash',
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    child.stdout?.on('data', (data) => {
      for (const line of data.toString().split('\n')) {
        if (line.trim()) onData(line.trim());
      }
    });

    child.stderr?.on('data', (data) => {
      for (const line of data.toString().split('\n')) {
        if (line.trim()) onData(line.trim());
      }
    });

    child.on('close', (code) => resolve(code ?? 0));
    child.on('error', reject);
  });
}

/**
 * Check if a command exists on the system.
 */
export async function commandExists(command: string): Promise<boolean> {
  const check = process.platform === 'win32'
    ? `Get-Command ${command} -ErrorAction SilentlyContinue`
    : `command -v ${command}`;

  const result = await exec(check);
  return result.exitCode === 0 && result.stdout.length > 0;
}

/**
 * Get the version output of a command.
 */
export async function getVersion(command: string, flag = '--version'): Promise<string | null> {
  const result = await exec(`${command} ${flag}`);
  if (result.exitCode !== 0) return null;
  // Extract version number pattern
  const match = result.stdout.match(/(\d+\.\d+\.\d+)/);
  return match?.[1] ?? result.stdout.split('\n')[0] ?? null;
}

/**
 * Add a directory to the system PATH for the current session.
 */
export async function addToPath(dir: string): Promise<void> {
  const sep = process.platform === 'win32' ? ';' : ':';
  if (!process.env['PATH']?.includes(dir)) {
    process.env['PATH'] = `${dir}${sep}${process.env['PATH']}`;
  }
}

/**
 * Download a file from URL to a local path.
 */
export async function downloadFile(url: string, destPath: string): Promise<void> {
  await fs.mkdir(path.dirname(destPath), { recursive: true });

  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    const request = client.get(url, (response) => {
      if (response.statusCode === 301 || response.statusCode === 302) {
        const redirectUrl = response.headers.location;
        if (redirectUrl) {
          downloadFile(redirectUrl, destPath).then(resolve).catch(reject);
          return;
        }
      }

      if (response.statusCode !== 200) {
        reject(new Error(`Download failed: HTTP ${response.statusCode}`));
        return;
      }

      const file = fs.open(destPath, 'w').then((fh) => {
        const writeStream = fh.createWriteStream();
        response.pipe(writeStream);
        writeStream.on('finish', () => {
          fh.close().then(resolve);
        });
        writeStream.on('error', reject);
      });

      file.catch(reject);
    });

    request.on('error', reject);
  });
}

/**
 * Ensure a directory exists.
 */
export async function ensureDir(dirPath: string): Promise<void> {
  await fs.mkdir(dirPath, { recursive: true });
}

/**
 * Read a JSON file, returning null if it doesn't exist.
 */
export async function readJsonFile<T = any>(filePath: string): Promise<T | null> {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(content) as T;
  } catch {
    return null;
  }
}

/**
 * Write a JSON file with pretty printing.
 */
export async function writeJsonFile(filePath: string, data: any): Promise<void> {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2) + '\n', 'utf-8');
}

/**
 * Backup a file before overwriting.
 */
export async function backupFile(filePath: string, backupDir: string): Promise<string | null> {
  try {
    await fs.access(filePath);
  } catch {
    return null; // file doesn't exist, nothing to back up
  }

  await ensureDir(backupDir);
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const basename = path.basename(filePath);
  const backupPath = path.join(backupDir, `${basename}.${timestamp}.bak`);
  await fs.copyFile(filePath, backupPath);
  return backupPath;
}
