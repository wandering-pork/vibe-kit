/**
 * Validate an Anthropic API key by format and optionally via API call.
 */
export async function validateAnthropicKey(
  key: string,
): Promise<{ valid: boolean; error?: string }> {
  if (!key || typeof key !== 'string') {
    return { valid: false, error: 'API key is required' };
  }

  const trimmed = key.trim();

  if (!trimmed.startsWith('sk-ant-')) {
    return { valid: false, error: 'Anthropic key must start with "sk-ant-"' };
  }

  if (trimmed.length < 20) {
    return { valid: false, error: 'Anthropic key is too short' };
  }

  if (trimmed.length > 200) {
    return { valid: false, error: 'Anthropic key is too long' };
  }

  // Optionally try a lightweight API call to verify the key is active
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': trimmed,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1,
        messages: [{ role: 'user', content: 'hi' }],
      }),
    });

    // 401 = invalid key, 400/200 = key is valid (may hit other errors but key works)
    if (res.status === 401) {
      return { valid: false, error: 'Anthropic key is invalid or revoked' };
    }

    return { valid: true };
  } catch {
    // Network error — fall back to format-only validation
    return { valid: true };
  }
}
