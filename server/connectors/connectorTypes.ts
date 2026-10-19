export type ComposioConnectorId =
  | 'gmail'
  | 'slack'
  | 'discord'
  | 'microsoft_teams'
  | 'telegram'
  | 'whatsapp'
  | 'google_calendar'
  | 'google_drive'
  | 'google_sheets'
  | 'google_docs'
  | 'github'
  | 'gitlab'
  | 'jira'
  | 'linear'
  | 'notion'
  | 'trello'
  | 'asana'
  | 'clickup'
  | 'airtable'
  | 'hubspot'
  | 'salesforce'
  | 'stripe'
  | 'shopify'
  | 'zoom'
  | 'outlook'
  | 'zendesk'
  | 'x';

export type ConnectorId = ComposioConnectorId | 'research' | 'financial' | 'custom_mcp';
export type ConnectorAvailability = 'available' | 'configured' | 'authenticated' | 'unavailable';
export type PermissionMode = 'read_only' | 'write_enabled';

export interface ConnectorSummary {
  id: ConnectorId;
  name: string;
  description: string;
  availability: ConnectorAvailability;
  permissionMode: PermissionMode;
  connected: boolean;
  toolsAvailable: boolean;
  note?: string;
}

export interface ConnectorTool {
  slug: string;
  name: string;
  description: string;
  toolkit: string;
  version?: string;
  inputSchema: Record<string, unknown>;
  permissionMode: PermissionMode;
}

export interface EvidenceEnvelope {
  id: string;
  source: string;
  sourceType: 'connector' | 'feed' | 'memory';
  retrievedAt: string;
  content: string;
  contentHash: string;
  trust: 'unverified' | 'verified';
  freshness: 'fresh' | 'stale' | 'unknown';
  sourceUrl?: string;
  warnings: string[];
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  connectorId: ConnectorId;
  action: string;
  status: 'success' | 'denied' | 'error';
  detail?: string;
}