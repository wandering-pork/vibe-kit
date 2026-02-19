# MCP Server Catalog

This document is a complete reference for all MCP (Model Context Protocol) servers supported by AI Packaged. Each entry includes the server's purpose, package name, required API keys, and which stacks include it by default.

---

## Filesystem

| Field | Value |
|-------|-------|
| **ID** | `filesystem` |
| **npm Package** | `@anthropic-ai/mcp-filesystem` |
| **Required API Keys** | None |
| **Default Stacks** | Web, Mobile, Game Dev, Full Stack |

Gives Claude Code the ability to read, write, and manage files on your local machine. This is a foundational server that enables Claude to work directly with your project files, create new files, and navigate directory structures.

---

## GitHub

| Field | Value |
|-------|-------|
| **ID** | `github` |
| **npm Package** | `@anthropic-ai/mcp-github` |
| **Required API Keys** | `GITHUB_TOKEN` |
| **Default Stacks** | Web, Mobile, Game Dev, Full Stack |

Provides Claude Code with access to GitHub's API for creating repositories, managing issues and pull requests, searching code, and reviewing commits. Essential for any project hosted on GitHub.

### API Key: `GITHUB_TOKEN`

- **Name:** GitHub Personal Access Token
- **Description:** Personal access token for GitHub API access
- **How to get it:** Visit [https://github.com/settings/tokens](https://github.com/settings/tokens), click "Generate new token", and select the scopes your workflow needs (typically `repo`, `read:org`, and `workflow`).

---

## Fetch

| Field | Value |
|-------|-------|
| **ID** | `fetch` |
| **npm Package** | `@anthropic-ai/mcp-fetch` |
| **Required API Keys** | None |
| **Default Stacks** | Web, Mobile, Game Dev, Full Stack |

Enables Claude Code to fetch and parse content from the web, including API endpoints, documentation pages, and other online resources. Useful for pulling in reference material or interacting with external services during development.

---

## Memory

| Field | Value |
|-------|-------|
| **ID** | `memory` |
| **npm Package** | `@anthropic-ai/mcp-memory` |
| **Required API Keys** | None |
| **Default Stacks** | Web, Mobile, Game Dev, Full Stack |

Provides a persistent knowledge graph that stores and retrieves information across Claude Code sessions. Claude can save important context, decisions, and facts, then recall them in later conversations without you having to repeat yourself.

---

## Vercel

| Field | Value |
|-------|-------|
| **ID** | `vercel` |
| **npm Package** | `vercel-mcp` |
| **Required API Keys** | `VERCEL_TOKEN` |
| **Default Stacks** | Web, Full Stack |

Allows Claude Code to deploy and manage Vercel projects, inspect deployment status, read build and runtime logs, and manage project settings. Ideal for web projects that deploy to Vercel.

### API Key: `VERCEL_TOKEN`

- **Name:** Vercel API Token
- **Description:** API token for managing Vercel deployments
- **How to get it:** Go to [https://vercel.com/account/tokens](https://vercel.com/account/tokens) and create a new token. Give it a descriptive name like "AI Packaged" and choose the appropriate scope.

---

## Brave Search

| Field | Value |
|-------|-------|
| **ID** | `brave-search` |
| **npm Package** | `@anthropic-ai/mcp-brave-search` |
| **Required API Keys** | `BRAVE_API_KEY` |
| **Default Stacks** | Web, Game Dev, Full Stack |

Gives Claude Code the ability to search the web using the Brave Search API for up-to-date information. Useful for finding documentation, troubleshooting error messages, researching libraries, and getting current information that may be beyond Claude's training data.

### API Key: `BRAVE_API_KEY`

- **Name:** Brave Search API Key
- **Description:** API key for Brave Search web queries
- **How to get it:** Sign up at [https://brave.com/search/api/](https://brave.com/search/api/) and create an API key. The free tier includes 2,000 queries per month.

---

## Playwright

| Field | Value |
|-------|-------|
| **ID** | `playwright` |
| **npm Package** | `@anthropic-ai/mcp-playwright` |
| **Required API Keys** | None |
| **Default Stacks** | Web, Full Stack |

Provides browser automation capabilities using Playwright. Claude Code can navigate web pages, interact with UI elements, take screenshots, and run end-to-end tests. Useful for testing web applications, scraping content from dynamic pages, and automating browser-based workflows.

---

## Supabase

| Field | Value |
|-------|-------|
| **ID** | `supabase` |
| **npm Package** | `@anthropic-ai/mcp-supabase` |
| **Required API Keys** | `SUPABASE_ACCESS_TOKEN` |
| **Default Stacks** | Web, Full Stack |

Enables Claude Code to manage Supabase projects including databases, authentication, and storage. Claude can create tables, write migrations, manage Row Level Security policies, and interact with the Supabase API.

### API Key: `SUPABASE_ACCESS_TOKEN`

- **Name:** Supabase Access Token
- **Description:** Access token for Supabase project management
- **How to get it:** Navigate to [https://supabase.com/dashboard/account/tokens](https://supabase.com/dashboard/account/tokens) and generate a new access token.

---

## Expo

| Field | Value |
|-------|-------|
| **ID** | `expo` |
| **npm Package** | `@anthropic-ai/mcp-expo` |
| **Required API Keys** | `EXPO_ACCESS_TOKEN` |
| **Default Stacks** | Mobile, Full Stack |

Provides tools for managing Expo projects, triggering builds, and managing deployments for React Native applications. Claude Code can interact with EAS (Expo Application Services) to build, submit, and update your mobile apps.

### API Key: `EXPO_ACCESS_TOKEN`

- **Name:** Expo Access Token
- **Description:** Access token for Expo build and deployment services
- **How to get it:** Go to your Expo account settings at [https://expo.dev/accounts/[account]/settings/access-tokens](https://expo.dev/accounts/%5Baccount%5D/settings/access-tokens) and create a new access token.

---

## React Native

| Field | Value |
|-------|-------|
| **ID** | `react-native` |
| **npm Package** | `@anthropic-ai/mcp-react-native` |
| **Required API Keys** | None |
| **Default Stacks** | Mobile, Full Stack |

Provides React Native development tools and documentation access. Helps Claude Code understand React Native APIs, platform-specific patterns, and best practices for building cross-platform mobile applications.

---

## Notion

| Field | Value |
|-------|-------|
| **ID** | `notion` |
| **npm Package** | `@anthropic-ai/mcp-notion` |
| **Required API Keys** | `NOTION_API_KEY` |
| **Default Stacks** | None (available as add-on for any stack) |

Allows Claude Code to read and manage Notion pages, databases, and content. Useful for teams that use Notion for documentation, project management, or knowledge bases, and want Claude to reference or update that information during development.

### API Key: `NOTION_API_KEY`

- **Name:** Notion API Key
- **Description:** Internal integration token for Notion API access
- **How to get it:** Create a new integration at [https://www.notion.so/my-integrations](https://www.notion.so/my-integrations). After creating the integration, copy the "Internal Integration Secret". Then share the relevant Notion pages/databases with your integration.

---

## Context7

| Field | Value |
|-------|-------|
| **ID** | `context7` |
| **npm Package** | `@anthropic-ai/mcp-context7` |
| **Required API Keys** | None |
| **Default Stacks** | None (available as add-on for any stack) |

Provides Claude Code with access to up-to-date documentation for any library or framework. Instead of relying solely on training data, Claude can look up the latest API references, guides, and examples to give more accurate and current answers.

---

## Quick Reference Table

| Server | API Key Required | Web | Mobile | Game Dev | Full Stack |
|--------|-----------------|-----|--------|----------|------------|
| Filesystem | -- | Yes | Yes | Yes | Yes |
| GitHub | `GITHUB_TOKEN` | Yes | Yes | Yes | Yes |
| Fetch | -- | Yes | Yes | Yes | Yes |
| Memory | -- | Yes | Yes | Yes | Yes |
| Vercel | `VERCEL_TOKEN` | Yes | -- | -- | Yes |
| Brave Search | `BRAVE_API_KEY` | Yes | -- | Yes | Yes |
| Playwright | -- | Yes | -- | -- | Yes |
| Supabase | `SUPABASE_ACCESS_TOKEN` | Yes | -- | -- | Yes |
| Expo | `EXPO_ACCESS_TOKEN` | -- | Yes | -- | Yes |
| React Native | -- | -- | Yes | -- | Yes |
| Notion | `NOTION_API_KEY` | -- | -- | -- | -- |
| Context7 | -- | -- | -- | -- | -- |
