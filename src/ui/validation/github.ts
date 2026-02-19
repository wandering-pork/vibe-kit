/**
 * Validate a GitHub personal access token by format.
 */
export async function validateGithubToken(
  token: string,
): Promise<{ valid: boolean; error?: string }> {
  if (!token || typeof token !== 'string') {
    return { valid: false, error: 'GitHub token is required' };
  }

  const trimmed = token.trim();

  // Classic PATs start with "ghp_", fine-grained with "github_pat_",
  // OAuth tokens with "gho_", GitHub App tokens with "ghs_"
  const validPrefixes = ['ghp_', 'github_pat_', 'gho_', 'ghs_'];
  const hasValidPrefix = validPrefixes.some((prefix) => trimmed.startsWith(prefix));

  if (!hasValidPrefix) {
    return {
      valid: false,
      error: 'GitHub token must start with "ghp_", "github_pat_", "gho_", or "ghs_"',
    };
  }

  if (trimmed.length < 10) {
    return { valid: false, error: 'GitHub token is too short' };
  }

  if (trimmed.length > 300) {
    return { valid: false, error: 'GitHub token is too long' };
  }

  return { valid: true };
}
