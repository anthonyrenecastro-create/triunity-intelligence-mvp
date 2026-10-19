import type { ConnectorId, ConnectorSummary } from './connectorTypes';

const CONNECTORS: Array<Pick<ConnectorSummary, 'id' | 'name' | 'description'>> = [
  { id: 'github', name: 'GitHub', description: 'Repository, issue, and pull request tools.' },
  { id: 'google_drive', name: 'Google Drive', description: 'Document search and file operations.' },
  { id: 'gmail', name: 'Gmail', description: 'Email search, drafts, and user-approved sending.' },
  { id: 'research', name: 'Research and News', description: 'Current source discovery and citation retrieval.' },
  { id: 'financial', name: 'Financial Data', description: 'Timestamped market data from configured providers.' },
  { id: 'custom_mcp', name: 'Custom MCP', description: 'Privately hosted MCP tool servers.' },
];

const AUTH_CONFIG_ENV: Partial<Record<ConnectorId, string>> = {
  github: 'COMPOSIO_AUTH_CONFIG_GITHUB',
  google_drive: 'COMPOSIO_AUTH_CONFIG_GOOGLEDRIVE',
  gmail: 'COMPOSIO_AUTH_CONFIG_GMAIL',
};

export function listConnectors(): ConnectorSummary[] {
  const apiReady = Boolean(process.env.COMPOSIO_API_KEY);
  return CONNECTORS.map((connector) => {
    const authConfigEnv = AUTH_CONFIG_ENV[connector.id];
    const authConfigured = Boolean(authConfigEnv && process.env[authConfigEnv]);
    const composioConfigured = apiReady && authConfigured;

    let note: string;
    if (connector.id === 'custom_mcp') note = 'MCP transport is not configured; endpoint execution is disabled.';
    else if (connector.id === 'research' || connector.id === 'financial') note = 'Provider adapter is not implemented; built-in feed samples are simulated.';
    else if (!apiReady) note = 'Set COMPOSIO_API_KEY to enable Composio discovery.';
    else if (!authConfigured) note = 'Set this service auth-config ID to enable OAuth linking.';
    else note = 'OAuth is configured; authenticated user identity integration is required before linking.';

    return {
      ...connector,
      availability: composioConfigured ? 'configured' : 'available',
      permissionMode: 'read_only',
      connected: false,
      toolsAvailable: apiReady && Boolean(authConfigEnv),
      note,
    };
  });
}

export function getComposioToolkit(id: ConnectorId): string | null {
  if (!process.env.COMPOSIO_API_KEY) return null;
  if (id === 'github') return 'github';
  if (id === 'google_drive') return 'google_drive';
  if (id === 'gmail') return 'gmail';
  return null;
}

export function getAuthConfigId(id: ConnectorId): string | null {
  const variable = AUTH_CONFIG_ENV[id];
  return variable ? process.env[variable] || null : null;
}

export function isConnectorId(value: unknown): value is ConnectorId {
  return typeof value === 'string' && CONNECTORS.some((connector) => connector.id === value);
}