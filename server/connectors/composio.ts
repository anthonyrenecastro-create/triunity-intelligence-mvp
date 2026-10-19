import { Composio } from '@composio/core';
import type { ConnectorTool } from './connectorTypes.js';
import { classifyToolPermission } from './permissions.js';

let client: Composio | undefined;

export function getComposioClient(): Composio {
  const apiKey = process.env.COMPOSIO_API_KEY;
  if (!apiKey) throw new Error('Composio is not configured.');
  client ||= new Composio({ apiKey });
  return client;
}

export async function discoverComposioTools(toolkit: string): Promise<ConnectorTool[]> {
  const result = await getComposioClient().tools.getRawComposioTools({ toolkits: [toolkit], limit: 50 });
  return result.map((tool) => ({
    slug: tool.slug,
    name: tool.name,
    description: tool.description || '',
    toolkit,
    version: tool.version,
    inputSchema: (tool.inputParameters || {}) as Record<string, unknown>,
    permissionMode: classifyToolPermission(tool.slug),
  }));
}

export async function createComposioLink(userId: string, authConfigId: string, callbackUrl: string) {
  return getComposioClient().connectedAccounts.link(userId, authConfigId, { callbackUrl });
}

export async function listComposioAccounts(userId: string) {
  const response = await getComposioClient().connectedAccounts.list({ userIds: [userId], limit: 100 });
  return response.items.map((account) => ({
    id: account.id,
    toolkit: account.toolkit.slug,
    status: account.status,
    createdAt: account.createdAt,
  }));
}

export async function revokeComposioAccount(accountId: string) {
  return getComposioClient().connectedAccounts.revoke(accountId);
}

export async function executeComposioTool(
  tool: ConnectorTool,
  argumentsValue: Record<string, unknown>,
  userId: string,
  connectedAccountId: string,
  signal: AbortSignal,
) {
  if (!tool.version) throw new Error('Tool version is missing; rediscover the tool before execution.');
  return getComposioClient().tools.execute(tool.slug, {
    userId,
    connectedAccountId,
    version: tool.version,
    arguments: argumentsValue,
  }, { signal });
}