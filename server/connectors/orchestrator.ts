import type { ConnectorId } from './connectorTypes.js';
import { COMPOSIO_CONNECTORS, connectorKeywords } from './registry.js';

export type RequestRoute = 'internal' | 'memory' | 'external' | 'multi_connector' | 'authorized_action' | 'hybrid';

export function classifyRequest(prompt: string): RequestRoute {
  const text = prompt.toLowerCase();
  const asksAction = /\b(send|delete|update|push|merge|modify|write|post)\s+(the|this|my|a|an|message|email|file|repository|repo|branch|pull request|commit)\b/.test(text)
    || /\b(please|go ahead and)\s+(create|send|delete|update|push|merge|modify|write|post)\b/.test(text);
  const asksCurrent = /\b(current|latest|today|now|recent|search|research|look up|find)\b/.test(text);
  const asksMemory = /\b(remember|previously|my preference|what did i|last time)\b/.test(text);
  const connectors = COMPOSIO_CONNECTORS
    .filter((definition) => definition.keywords.some((keyword) => text.includes(keyword)))
    .map((definition) => definition.id);

  if (asksAction) return 'authorized_action';
  if (connectors.length > 1) return 'multi_connector';
  if (asksMemory && asksCurrent) return 'hybrid';
  if (asksCurrent) return 'external';
  if (asksMemory) return 'memory';
  return 'internal';
}

export function scoreConnector(input: {
  relevance: number;
  confidence: number;
  latencyMs: number;
  cost: number;
  evidenceQuality: number;
}): number {
  return Number((
    input.relevance * 0.35 +
    input.confidence * 0.2 +
    Math.max(0, 1 - input.latencyMs / 10_000) * 0.15 +
    Math.max(0, 1 - input.cost) * 0.1 +
    input.evidenceQuality * 0.2
  ).toFixed(4));
}

export function connectorRequested(prompt: string): ConnectorId[] {
  const text = prompt.toLowerCase();
  const matches: ConnectorId[] = [];
  for (const definition of COMPOSIO_CONNECTORS) {
    if (definition.keywords.some((keyword) => text.includes(keyword)) && !matches.includes(definition.id)) {
      matches.push(definition.id);
    }
  }
  if (text.includes('news') || text.includes('research')) matches.push('research');
  if (text.includes('market') || text.includes('stock') || text.includes('price')) matches.push('financial');
  return matches;
}

export { connectorKeywords };