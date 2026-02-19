import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import type { SecretStore } from './store.js';

const STORE_DIR = path.join(os.homedir(), '.ai-packaged');
const STORE_FILE = path.join(STORE_DIR, 'secrets.enc');
const KEY_FILE = path.join(STORE_DIR, '.key');

const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32;
const IV_LENGTH = 16;
const TAG_LENGTH = 16;

async function getOrCreateKey(): Promise<Buffer> {
  try {
    const keyHex = await fs.readFile(KEY_FILE, 'utf-8');
    return Buffer.from(keyHex.trim(), 'hex');
  } catch {
    await fs.mkdir(STORE_DIR, { recursive: true });
    const key = crypto.randomBytes(KEY_LENGTH);
    await fs.writeFile(KEY_FILE, key.toString('hex'), { mode: 0o600 });
    return key;
  }
}

function encrypt(text: string, key: Buffer): string {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(text, 'utf-8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  // Format: iv:tag:encrypted (all hex)
  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

function decrypt(data: string, key: Buffer): string {
  const [ivHex, tagHex, encryptedHex] = data.split(':');
  if (!ivHex || !tagHex || !encryptedHex) throw new Error('Invalid encrypted data format');

  const iv = Buffer.from(ivHex, 'hex');
  const tag = Buffer.from(tagHex, 'hex');
  const encrypted = Buffer.from(encryptedHex, 'hex');

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);
  return decipher.update(encrypted) + decipher.final('utf-8');
}

async function readStore(key: Buffer): Promise<Record<string, string>> {
  try {
    const raw = await fs.readFile(STORE_FILE, 'utf-8');
    const decrypted = decrypt(raw.trim(), key);
    return JSON.parse(decrypted);
  } catch {
    return {};
  }
}

async function writeStore(store: Record<string, string>, key: Buffer): Promise<void> {
  await fs.mkdir(STORE_DIR, { recursive: true });
  const json = JSON.stringify(store);
  const encrypted = encrypt(json, key);
  await fs.writeFile(STORE_FILE, encrypted, { mode: 0o600 });
}

export const fallbackStore: SecretStore = {
  async set(name: string, value: string): Promise<void> {
    const key = await getOrCreateKey();
    const store = await readStore(key);
    store[name] = value;
    await writeStore(store, key);
  },

  async get(name: string): Promise<string | null> {
    const key = await getOrCreateKey();
    const store = await readStore(key);
    return store[name] ?? null;
  },

  async delete(name: string): Promise<boolean> {
    const key = await getOrCreateKey();
    const store = await readStore(key);
    if (!(name in store)) return false;
    delete store[name];
    await writeStore(store, key);
    return true;
  },

  async has(name: string): Promise<boolean> {
    const key = await getOrCreateKey();
    const store = await readStore(key);
    return name in store;
  },
};
