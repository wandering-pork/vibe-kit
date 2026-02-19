import { exec } from '../installer/platform/common.js';
import type { SecretStore } from './store.js';

const SERVICE_NAME = 'ai-packaged';

export const macosKeychainStore: SecretStore = {
  async set(key: string, value: string): Promise<void> {
    // Delete existing entry first (ignore errors if it doesn't exist)
    await exec(`security delete-generic-password -s "${SERVICE_NAME}" -a "${key}" 2>/dev/null`);

    const result = await exec(
      `security add-generic-password -s "${SERVICE_NAME}" -a "${key}" -w "${value}" -U`
    );

    if (result.exitCode !== 0) {
      throw new Error(`Failed to store secret in Keychain: ${result.stderr}`);
    }
  },

  async get(key: string): Promise<string | null> {
    const result = await exec(
      `security find-generic-password -s "${SERVICE_NAME}" -a "${key}" -w 2>/dev/null`
    );

    if (result.exitCode !== 0) return null;
    return result.stdout || null;
  },

  async delete(key: string): Promise<boolean> {
    const result = await exec(
      `security delete-generic-password -s "${SERVICE_NAME}" -a "${key}" 2>/dev/null`
    );
    return result.exitCode === 0;
  },

  async has(key: string): Promise<boolean> {
    const value = await macosKeychainStore.get(key);
    return value !== null;
  },
};
