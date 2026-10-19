import type { ComposioConnectorId, ConnectorId, ConnectorSummary } from './connectorTypes';

export type ConnectorCategory =
  | 'communication'
  | 'google_workspace'
  | 'development'
  | 'project_management'
  | 'crm_sales'
  | 'commerce'
  | 'meetings'
  | 'support'
  | 'social';

interface ConnectorDefinition {
  id: ComposioConnectorId;
  name: string;
  description: string;
  category: ConnectorCategory;
  /** Composio toolkit slug used for tool discovery and execution. */
  toolkit: string;
  /** Environment variable holding the Composio auth-config ID for OAuth linking. */
  authConfigEnv: string;
  /** Lowercase keywords the request classifier matches against. */
  keywords: string[];
}

const CATEGORY_LABEL: Record<ConnectorCategory, string> = {
  communication: 'Communication',
  google_workspace: 'Google Workspace',
  development: 'Development',
  project_management: 'Project management',
  crm_sales: 'CRM & sales',
  commerce: 'Commerce & payments',
  meetings: 'Meetings',
  support: 'Support',
  social: 'Social',
};

export const COMPOSIO_CONNECTORS: ConnectorDefinition[] = [
  // Communication
  { id: 'gmail', name: 'Gmail', description: 'Email search, drafts, and user-approved sending.', category: 'communication', toolkit: 'gmail', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_GMAIL', keywords: ['gmail', 'email', 'inbox', 'mail'] },
  { id: 'slack', name: 'Slack', description: 'Channel messages, threads, and workspace search.', category: 'communication', toolkit: 'slack', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_SLACK', keywords: ['slack', 'channel', 'workspace chat'] },
  { id: 'discord', name: 'Discord', description: 'Server channels, messages, and community updates.', category: 'communication', toolkit: 'discord', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_DISCORD', keywords: ['discord', 'server chat'] },
  { id: 'microsoft_teams', name: 'Microsoft Teams', description: 'Teams chats, channels, and meeting notes.', category: 'communication', toolkit: 'microsoft_teams', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_MICROSOFT_TEAMS', keywords: ['teams', 'microsoft teams', 'msteams'] },
  { id: 'telegram', name: 'Telegram', description: 'Bot messages, channels, and group updates.', category: 'communication', toolkit: 'telegram', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_TELEGRAM', keywords: ['telegram'] },
  { id: 'whatsapp', name: 'WhatsApp', description: 'Business messages and conversation threads.', category: 'communication', toolkit: 'whatsapp', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_WHATSAPP', keywords: ['whatsapp'] },
  // Google Workspace
  { id: 'google_calendar', name: 'Google Calendar', description: 'Events, scheduling, and availability lookup.', category: 'google_workspace', toolkit: 'google_calendar', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_GOOGLECALENDAR', keywords: ['calendar', 'schedule', 'meeting', 'event', 'availability'] },
  { id: 'google_drive', name: 'Google Drive', description: 'Document search and file operations.', category: 'google_workspace', toolkit: 'google_drive', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_GOOGLEDRIVE', keywords: ['drive', 'document', 'file', 'folder', 'doc'] },
  { id: 'google_sheets', name: 'Google Sheets', description: 'Spreadsheet reads, updates, and range queries.', category: 'google_workspace', toolkit: 'google_sheets', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_GOOGLESHEETS', keywords: ['sheet', 'spreadsheet', 'tab', 'row', 'cell'] },
  { id: 'google_docs', name: 'Google Docs', description: 'Document reads, edits, and comments.', category: 'google_workspace', toolkit: 'google_docs', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_GOOGLEDOCS', keywords: ['google doc', 'gdoc'] },
  // Development
  { id: 'github', name: 'GitHub', description: 'Repository, issue, and pull request tools.', category: 'development', toolkit: 'github', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_GITHUB', keywords: ['github', 'repository', 'repo', 'pull request', 'issue', 'commit'] },
  { id: 'gitlab', name: 'GitLab', description: 'Projects, merge requests, and pipeline status.', category: 'development', toolkit: 'gitlab', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_GITLAB', keywords: ['gitlab', 'merge request', 'pipeline'] },
  { id: 'jira', name: 'Jira', description: 'Ticket search, creation, and sprint boards.', category: 'development', toolkit: 'jira', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_JIRA', keywords: ['jira', 'ticket', 'sprint', 'epic', 'story'] },
  { id: 'linear', name: 'Linear', description: 'Issue tracking, cycles, and project updates.', category: 'development', toolkit: 'linear', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_LINEAR', keywords: ['linear', 'cycle'] },
  // Project management
  { id: 'notion', name: 'Notion', description: 'Pages, databases, and workspace search.', category: 'project_management', toolkit: 'notion', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_NOTION', keywords: ['notion', 'page', 'database', 'workspace notes'] },
  { id: 'trello', name: 'Trello', description: 'Boards, lists, and card management.', category: 'project_management', toolkit: 'trello', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_TRELLO', keywords: ['trello', 'board', 'card', 'list'] },
  { id: 'asana', name: 'Asana', description: 'Tasks, projects, and team assignments.', category: 'project_management', toolkit: 'asana', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_ASANA', keywords: ['asana', 'task'] },
  { id: 'clickup', name: 'ClickUp', description: 'Tasks, docs, and workspace hierarchy.', category: 'project_management', toolkit: 'clickup', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_CLICKUP', keywords: ['clickup'] },
  { id: 'airtable', name: 'Airtable', description: 'Base records, views, and table queries.', category: 'project_management', toolkit: 'airtable', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_AIRTABLE', keywords: ['airtable', 'base', 'record', 'table'] },
  // CRM & sales
  { id: 'hubspot', name: 'HubSpot', description: 'Contacts, deals, and pipeline stages.', category: 'crm_sales', toolkit: 'hubspot', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_HUBSPOT', keywords: ['hubspot', 'contact', 'deal', 'lead', 'pipeline', 'crm'] },
  { id: 'salesforce', name: 'Salesforce', description: 'Accounts, opportunities, and object queries.', category: 'crm_sales', toolkit: 'salesforce', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_SALESFORCE', keywords: ['salesforce', 'opportunity', 'account'] },
  // Commerce & payments
  { id: 'stripe', name: 'Stripe', description: 'Payments, customers, and subscription lookup.', category: 'commerce', toolkit: 'stripe', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_STRIPE', keywords: ['stripe', 'payment', 'invoice', 'subscription', 'customer', 'charge'] },
  { id: 'shopify', name: 'Shopify', description: 'Orders, products, and storefront data.', category: 'commerce', toolkit: 'shopify', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_SHOPIFY', keywords: ['shopify', 'order', 'product', 'store'] },
  // Meetings
  { id: 'zoom', name: 'Zoom', description: 'Meetings, recordings, and participant lists.', category: 'meetings', toolkit: 'zoom', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_ZOOM', keywords: ['zoom', 'video call', 'webinar', 'recording'] },
  { id: 'outlook', name: 'Outlook', description: 'Mail, calendar, and contacts via Microsoft 365.', category: 'meetings', toolkit: 'outlook', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_OUTLOOK', keywords: ['outlook', 'microsoft mail', 'o365', 'office 365'] },
  // Support
  { id: 'zendesk', name: 'Zendesk', description: 'Support tickets, users, and macro actions.', category: 'support', toolkit: 'zendesk', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_ZENDESK', keywords: ['zendesk', 'support ticket', 'helpdesk'] },
  // Social
  { id: 'x', name: 'X (Twitter)', description: 'Posts, timelines, and account insights.', category: 'social', toolkit: 'x', authConfigEnv: 'COMPOSIO_AUTH_CONFIG_X', keywords: ['x post', 'twitter', 'tweet', 'timeline'] },
];

const PLACEHOLDER_CONNECTORS: Array<Pick<ConnectorSummary, 'id' | 'name' | 'description'>> = [
  { id: 'research', name: 'Research and News', description: 'Current source discovery and citation retrieval.' },
  { id: 'financial', name: 'Financial Data', description: 'Timestamped market data from configured providers.' },
  { id: 'custom_mcp', name: 'Custom MCP', description: 'Privately hosted MCP tool servers.' },
];

const DEFINITION_BY_ID = new Map<ConnectorId, ConnectorDefinition>(
  COMPOSIO_CONNECTORS.map((definition) => [definition.id, definition]),
);

export function getConnectorDefinition(id: ConnectorId): ConnectorDefinition | null {
  return DEFINITION_BY_ID.get(id as ComposioConnectorId) ?? null;
}

export function getConnectorCategory(id: ConnectorId): string | null {
  const definition = getConnectorDefinition(id);
  return definition ? CATEGORY_LABEL[definition.category] : null;
}

export function connectorKeywords(id: ConnectorId): string[] {
  return getConnectorDefinition(id)?.keywords ?? [];
}

export function listConnectors(): ConnectorSummary[] {
  const apiReady = Boolean(process.env.COMPOSIO_API_KEY);
  const summaries: ConnectorSummary[] = COMPOSIO_CONNECTORS.map((definition) => {
    const authConfigured = Boolean(process.env[definition.authConfigEnv]);
    const composioConfigured = apiReady && authConfigured;

    let note: string;
    if (!apiReady) note = 'Set COMPOSIO_API_KEY to enable Composio discovery.';
    else if (!authConfigured) note = `Set ${definition.authConfigEnv} to enable OAuth linking.`;
    else note = 'OAuth is configured; authenticated user identity integration is required before linking.';

    return {
      id: definition.id,
      name: definition.name,
      description: definition.description,
      availability: composioConfigured ? 'configured' : 'available',
      permissionMode: 'read_only',
      connected: false,
      toolsAvailable: apiReady,
      note,
    };
  });

  for (const placeholder of PLACEHOLDER_CONNECTORS) {
    let note: string;
    if (placeholder.id === 'custom_mcp') note = 'MCP transport is not configured; endpoint execution is disabled.';
    else note = 'Provider adapter is not implemented; built-in feed samples are simulated.';
    summaries.push({
      ...placeholder,
      availability: 'available',
      permissionMode: 'read_only',
      connected: false,
      toolsAvailable: false,
      note,
    });
  }

  return summaries;
}

export function getComposioToolkit(id: ConnectorId): string | null {
  if (!process.env.COMPOSIO_API_KEY) return null;
  return getConnectorDefinition(id)?.toolkit ?? null;
}

export function getAuthConfigId(id: ConnectorId): string | null {
  const definition = getConnectorDefinition(id);
  if (!definition) return null;
  return process.env[definition.authConfigEnv] || null;
}

export function isConnectorId(value: unknown): value is ConnectorId {
  if (typeof value !== 'string') return false;
  return DEFINITION_BY_ID.has(value as ComposioConnectorId)
    || PLACEHOLDER_CONNECTORS.some((connector) => connector.id === value);
}

export function isComposioConnectorId(value: unknown): value is ComposioConnectorId {
  return typeof value === 'string' && DEFINITION_BY_ID.has(value as ComposioConnectorId);
}
