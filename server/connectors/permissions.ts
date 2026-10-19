import Ajv from 'ajv';
import type { ConnectorTool } from './connectorTypes.js';

const READ_ONLY_ACTION = /(^|[_-])(get|list|search|find|fetch|retrieve|read|query|lookup|check|download|watch|peek)([_-]|$)/i;
const MAX_ARGUMENT_BYTES = 32_000;
const MAX_DEPTH = 8;
const MAX_SCHEMA_BYTES = 64_000;
const ajv = new Ajv({ allErrors: true, strict: false, validateFormats: false });

export function classifyToolPermission(slug: string): 'read_only' | 'write_enabled' {
  return READ_ONLY_ACTION.test(slug) ? 'read_only' : 'write_enabled';
}

export function validateToolArguments(tool: ConnectorTool, value: unknown): { valid: boolean; error?: string } {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return { valid: false, error: 'Tool arguments must be a JSON object.' };
  }
  if (Buffer.byteLength(JSON.stringify(value)) > MAX_ARGUMENT_BYTES) {
    return { valid: false, error: 'Tool arguments exceed the size limit.' };
  }
  if (Buffer.byteLength(JSON.stringify(tool.inputSchema)) > MAX_SCHEMA_BYTES) {
    return { valid: false, error: 'Tool schema exceeds the size limit.' };
  }
  if (tool.inputSchema.type !== 'object') return { valid: false, error: 'Tool input schema must declare a JSON object.' };
  if (!isBoundedJson(value, 0)) return { valid: false, error: 'Tool arguments are too complex.' };

  try {
    const validate = ajv.compile(tool.inputSchema);
    if (!validate(value)) return { valid: false, error: ajv.errorsText(validate.errors, { separator: '; ' }) };
  } catch {
    return { valid: false, error: 'Tool input schema is invalid or unsupported.' };
  }
  return { valid: true };
}

function isBoundedJson(value: unknown, depth: number): boolean {
  if (depth > MAX_DEPTH) return false;
  if (Array.isArray(value)) return value.length <= 100 && value.every((item) => isBoundedJson(item, depth + 1));
  if (value && typeof value === 'object') {
    const entries = Object.entries(value);
    return entries.length <= 100 && entries.every(([key, item]) => key.length <= 128 && isBoundedJson(item, depth + 1));
  }
  return typeof value !== 'string' || value.length <= 8_000;
}