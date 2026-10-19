import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export interface ConnectorSession {
  id: string;
  userId: string;
  csrfToken: string;
  expiresAt: number;
}

export interface ConnectorAuthConfig {
  adminPassword?: string;
  sessionSecret?: string;
  userId?: string;
}

const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const MAX_SESSIONS = 500;

export class ConnectorAuth {
  private sessions = new Map<string, ConnectorSession>();

  constructor(private config: ConnectorAuthConfig) {}

  public get enabled(): boolean {
    return Boolean(this.config.adminPassword && this.config.adminPassword.length >= 16
      && this.config.sessionSecret && this.config.sessionSecret.length >= 32);
  }

  public login(password: unknown): { cookieValue: string; session: ConnectorSession } {
    if (!this.enabled) throw new Error('Owner authentication is not configured.');
    if (typeof password !== 'string' || !constantTimeStringEqual(password, this.config.adminPassword!)) {
      throw new Error('Invalid credentials.');
    }

    this.pruneExpired();
    if (this.sessions.size >= MAX_SESSIONS) {
      const oldestSession = this.sessions.keys().next().value;
      if (oldestSession) this.sessions.delete(oldestSession);
    }

    const id = randomBytes(32).toString('base64url');
    const session: ConnectorSession = {
      id,
      userId: this.config.userId || 'triunity-owner',
      csrfToken: randomBytes(32).toString('base64url'),
      expiresAt: Date.now() + SESSION_TTL_MS,
    };
    this.sessions.set(id, session);
    return { cookieValue: `${id}.${this.sign(id)}`, session: { ...session } };
  }

  public resolve(cookieValue: string | undefined): ConnectorSession | null {
    if (!cookieValue || !this.enabled) return null;
    const separator = cookieValue.lastIndexOf('.');
    if (separator < 1) return null;
    const id = cookieValue.slice(0, separator);
    const signature = cookieValue.slice(separator + 1);
    if (!constantTimeStringEqual(signature, this.sign(id))) return null;
    const session = this.sessions.get(id);
    if (!session || session.expiresAt <= Date.now()) {
      this.sessions.delete(id);
      return null;
    }
    return { ...session };
  }

  public verifyCsrf(session: ConnectorSession, token: unknown): boolean {
    return typeof token === 'string' && constantTimeStringEqual(session.csrfToken, token);
  }

  public logout(session: ConnectorSession): void {
    this.sessions.delete(session.id);
  }

  /**
   * Create a session for a pre-verified user ID (e.g. from Auth0).
   * The caller must have already verified the user's identity.
   */
  public loginWithUserId(userId: string): { cookieValue: string; session: ConnectorSession } {
    if (!this.enabled) throw new Error('Owner authentication is not configured.');
    if (!userId || typeof userId !== 'string') throw new Error('Invalid user ID.');

    this.pruneExpired();
    if (this.sessions.size >= MAX_SESSIONS) {
      const oldestSession = this.sessions.keys().next().value;
      if (oldestSession) this.sessions.delete(oldestSession);
    }

    const id = randomBytes(32).toString('base64url');
    const session: ConnectorSession = {
      id,
      userId,
      csrfToken: randomBytes(32).toString('base64url'),
      expiresAt: Date.now() + SESSION_TTL_MS,
    };
    this.sessions.set(id, session);
    return { cookieValue: `${id}.${this.sign(id)}`, session: { ...session } };
  }

  private sign(id: string): string {
    return createHmac('sha256', this.config.sessionSecret!).update(id).digest('base64url');
  }

  private pruneExpired(): void {
    const now = Date.now();
    for (const [id, session] of this.sessions) {
      if (session.expiresAt <= now) this.sessions.delete(id);
    }
  }
}

function constantTimeStringEqual(left: string, right: string): boolean {
  const leftHash = createHash('sha256').update(left).digest();
  const rightHash = createHash('sha256').update(right).digest();
  return timingSafeEqual(leftHash, rightHash);
}