import type { AuditEntry } from './connectorTypes.js';

const MAX_ENTRIES = 200;
const entries: AuditEntry[] = [];

export function writeAuditEntry(entry: Omit<AuditEntry, 'id' | 'timestamp' | 'detail'> & { detail?: string }): void {
  entries.unshift({
    ...entry,
    id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
    detail: entry.detail?.replace(/(token|secret|password|api[_-]?key)\s*[:=]\s*\S+/gi, '$1=[redacted]').slice(0, 300),
  });
  entries.length = Math.min(entries.length, MAX_ENTRIES);
}

export function getAuditEntries(): AuditEntry[] {
  return entries.map((entry) => ({ ...entry }));
}