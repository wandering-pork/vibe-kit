import { Router } from 'express';
import { validateAnthropicKey } from '../validation/anthropic.js';
import { validateGithubToken } from '../validation/github.js';
import { validateApiKey } from '../validation/generic.js';
import { getSecretStore } from '../../secrets/store.js';

export const keysRoutes = Router();

/**
 * Map of known key names to their specialized validators.
 */
const KEY_VALIDATORS: Record<
  string,
  (key: string) => Promise<{ valid: boolean; error?: string }>
> = {
  ANTHROPIC_API_KEY: validateAnthropicKey,
  GITHUB_TOKEN: validateGithubToken,
};

/**
 * POST /validate - Validates API keys by format and (where possible) liveness.
 *
 * Body: { keys: Record<string, string> }
 * Response: { results: Record<string, { valid: boolean; error?: string }> }
 */
keysRoutes.post('/validate', async (req, res) => {
  const { keys } = req.body as { keys?: Record<string, string> };

  if (!keys || typeof keys !== 'object') {
    res.status(400).json({ error: 'Request body must include a "keys" object' });
    return;
  }

  const results: Record<string, { valid: boolean; error?: string }> = {};

  await Promise.all(
    Object.entries(keys).map(async ([name, value]) => {
      const specializedValidator = KEY_VALIDATORS[name];

      if (specializedValidator) {
        results[name] = await specializedValidator(value);
      } else {
        results[name] = validateApiKey(value);
      }
    }),
  );

  res.json({ results });
});

/**
 * POST /save - Saves API keys to the platform secret store.
 *
 * Body: { keys: Record<string, string> }
 * Response: { saved: string[]; errors: Record<string, string> }
 */
keysRoutes.post('/save', async (req, res) => {
  const { keys } = req.body as { keys?: Record<string, string> };

  if (!keys || typeof keys !== 'object') {
    res.status(400).json({ error: 'Request body must include a "keys" object' });
    return;
  }

  const store = getSecretStore();
  const saved: string[] = [];
  const errors: Record<string, string> = {};

  await Promise.all(
    Object.entries(keys).map(async ([name, value]) => {
      try {
        await store.set(name, value);
        saved.push(name);
      } catch (err: any) {
        errors[name] = err.message ?? String(err);
      }
    }),
  );

  res.json({ saved, errors });
});
