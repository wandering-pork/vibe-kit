/**
 * Generic API key format validation.
 */
export function validateApiKey(
  key: string,
  options?: { minLength?: number; prefix?: string },
): { valid: boolean; error?: string } {
  if (!key || typeof key !== 'string') {
    return { valid: false, error: 'API key is required' };
  }

  const trimmed = key.trim();

  if (trimmed.length === 0) {
    return { valid: false, error: 'API key cannot be empty' };
  }

  const minLength = options?.minLength ?? 8;
  if (trimmed.length < minLength) {
    return { valid: false, error: `API key must be at least ${minLength} characters` };
  }

  if (options?.prefix && !trimmed.startsWith(options.prefix)) {
    return { valid: false, error: `API key must start with "${options.prefix}"` };
  }

  // Check for obviously invalid characters (whitespace in the middle, etc.)
  if (/\s/.test(trimmed)) {
    return { valid: false, error: 'API key must not contain whitespace' };
  }

  return { valid: true };
}
