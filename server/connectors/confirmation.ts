import { createHash, randomBytes } from 'node:crypto';

interface PendingConfirmation {
  userId: string;
  actionHash: string;
  expiresAt: number;
}

const TTL_MS = 2 * 60 * 1000;
const MAX_PENDING = 500;
const pending = new Map<string, PendingConfirmation>();

export function createConfirmation(userId: string, action: unknown): string {
  pruneExpired();
  if (pending.size >= MAX_PENDING) {
    const oldestToken = pending.keys().next().value;
    if (oldestToken) pending.delete(oldestToken);
  }
  const token = randomBytes(32).toString('base64url');
  pending.set(token, {
    userId,
    actionHash: hashAction(action),
    expiresAt: Date.now() + TTL_MS,
  });
  return token;
}

export function consumeConfirmation(userId: string, token: unknown, action: unknown): boolean {
  if (typeof token !== 'string') return false;
  const entry = pending.get(token);
  pending.delete(token);
  return Boolean(entry && entry.expiresAt > Date.now() && entry.userId === userId && entry.actionHash === hashAction(action));
}

function hashAction(action: unknown): string {
  return createHash('sha256').update(JSON.stringify(action)).digest('hex');
}

function pruneExpired(): void {
  const now = Date.now();
  for (const [token, entry] of pending) {
    if (entry.expiresAt <= now) pending.delete(token);
  }
}