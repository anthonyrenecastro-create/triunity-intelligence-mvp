import type { ConnectorId, ConnectorTool } from './connectorTypes.js';
import { writeAuditEntry } from './auditLogger.js';
import { validateToolArguments } from './permissions.js';

const WINDOW_MS = 60_000;
const MAX_CALLS_PER_WINDOW = 10;
const EXECUTION_TIMEOUT_MS = 8_000;
const MAX_TRACKED_USERS = 2_000;
const callsByUser = new Map<string, number[]>();

export async function executeAuthorizedTool<T>(input: {
  connectorId: ConnectorId;
  tool: ConnectorTool;
  arguments: unknown;
  userId: string;
  connectedAccountId: string;
  identityVerified: boolean;
  confirmed: boolean;
  execute: (signal: AbortSignal, argumentsValue: Record<string, unknown>) => Promise<T>;
}): Promise<T> {
  const { connectorId, tool, userId } = input;
  if (!input.identityVerified || !userId || !input.connectedAccountId) {
    writeAuditEntry({ actor: 'unverified', connectorId, action: tool.slug, status: 'denied', detail: 'Verified identity or account binding is missing.' });
    throw new Error('A server-verified identity and account binding are required.');
  }
  if (tool.permissionMode === 'write_enabled' && !input.confirmed) {
    writeAuditEntry({ actor: userId, connectorId, action: tool.slug, status: 'denied', detail: 'Explicit user confirmation is required.' });
    throw new Error('This action requires explicit user confirmation.');
  }
  const validation = validateToolArguments(tool, input.arguments);
  if (!validation.valid) {
    writeAuditEntry({ actor: userId, connectorId, action: tool.slug, status: 'denied', detail: validation.error });
    throw new Error(validation.error);
  }

  const now = Date.now();
  const recentCalls = (callsByUser.get(userId) || []).filter((timestamp) => now - timestamp < WINDOW_MS);
  if (recentCalls.length >= MAX_CALLS_PER_WINDOW) {
    writeAuditEntry({ actor: userId, connectorId, action: tool.slug, status: 'denied', detail: 'Per-user connector rate limit exceeded.' });
    throw new Error('Connector rate limit exceeded. Try again shortly.');
  }
  if (!callsByUser.has(userId) && callsByUser.size >= MAX_TRACKED_USERS) {
    const oldestUser = callsByUser.keys().next().value;
    if (oldestUser) callsByUser.delete(oldestUser);
  }
  recentCalls.push(now);
  callsByUser.set(userId, recentCalls);

  const maxAttempts = tool.permissionMode === 'read_only' ? 2 : 1;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    try {
      const timeout = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(() => {
          controller.abort();
          reject(new Error('Connector execution timed out.'));
        }, EXECUTION_TIMEOUT_MS);
      });
      const result = await Promise.race([input.execute(controller.signal, input.arguments as Record<string, unknown>), timeout]);
      writeAuditEntry({ actor: userId, connectorId, action: tool.slug, status: 'success' });
      return result;
    } catch (error) {
      if (attempt === maxAttempts) {
        const detail = error instanceof Error ? error.message : 'Connector execution failed.';
        writeAuditEntry({ actor: userId, connectorId, action: tool.slug, status: 'error', detail });
        throw error;
      }
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  }
  throw new Error('Connector execution failed.');
}