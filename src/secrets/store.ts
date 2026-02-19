import os from 'node:os';
import { macosKeychainStore } from './keychain-macos.js';
import { windowsCredentialStore } from './credential-win.js';
import { fallbackStore } from './fallback.js';

export interface SecretStore {
  set(key: string, value: string): Promise<void>;
  get(key: string): Promise<string | null>;
  delete(key: string): Promise<boolean>;
  has(key: string): Promise<boolean>;
}

/**
 * Get the appropriate secret store for the current platform.
 */
export function getSecretStore(): SecretStore {
  switch (os.platform()) {
    case 'darwin':
      return macosKeychainStore;
    case 'win32':
      return windowsCredentialStore;
    default:
      return fallbackStore;
  }
}
