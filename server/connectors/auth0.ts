import { auth } from 'express-oauth2-jwt-bearer';
import type { Request, Response, NextFunction } from 'express';

export interface Auth0Config {
  domain?: string;
  audience?: string;
}

export function getAuth0Config(): Auth0Config {
  return {
    domain: process.env.AUTH0_DOMAIN,
    audience: process.env.AUTH0_AUDIENCE,
  };
}

export function isAuth0Configured(): boolean {
  const config = getAuth0Config();
  return Boolean(config.domain && config.audience);
}

/**
 * Express middleware that validates Auth0 JWT access tokens.
 * Replaces the owner-password check: any valid Auth0 user is authorized
 * (single-owner deployments should restrict via Auth0 rules/actions).
 */
export function requireAuth0() {
  const config = getAuth0Config();
  if (!config.domain || !config.audience) {
    throw new Error('Auth0 is not configured. Set AUTH0_DOMAIN and AUTH0_AUDIENCE.');
  }
  return auth({
    issuerBaseURL: `https://${config.domain}`,
    audience: config.audience,
  });
}

/** Extract the Auth0 user ID (sub claim) from a validated request. */
export function auth0UserId(req: Request): string {
  const payload = (req as unknown as { auth?: { payload?: { sub?: string } } }).auth?.payload;
  return payload?.sub || 'auth0-user';
}

/** Optional middleware: attach user info, pass through if Auth0 not configured. */
export function auth0Optional(req: Request, _res: Response, next: NextFunction) {
  if (!isAuth0Configured()) {
    return next();
  }
  return requireAuth0()(req, _res, next);
}
