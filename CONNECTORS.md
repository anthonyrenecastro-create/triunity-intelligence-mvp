# Connector Orchestration

## Current behavior

The app preserves its existing chat, Gemini, Euler, feed, and MCAL paths. The connector catalog is available at `GET /api/connectors` and `/api/connectors/status`. When configured with a Composio API key, the server can discover GitHub, Google Drive, and Gmail tool schemas through `@composio/core`.

The optional owner login uses an environment-configured password, HMAC-signed HTTP-only cookies, in-memory expiration, exact-origin checks, and CSRF tokens. The user ID sent to Composio is fixed by server configuration; clients cannot supply it. Account listing and revocation are scoped through Composio's `userIds` filter. This is a single-owner deployment mode, not multi-user authentication: sessions and audit records are in-memory, and restart clears them. Do not expose this mode as a multi-tenant service.

Connected users may discover tools and invoke them through the UI. Every action is validated against its discovered JSON Schema; only explicitly read-oriented tool names are classified read-only, and unknown tool names require a short-lived, single-use confirmation token. The browser also requires a confirmation before requesting that token. Composio calls use the account owned by the fixed server identity. Results are bounded and sensitive-looking fields redacted before display; evidence is marked unverified and carries provenance metadata.

The research/news, financial, and custom MCP catalog entries are placeholders, not active integrations. Existing feed fixtures are simulated and must not be represented as current verified sources. MCP endpoint validation rejects non-HTTPS and private/reserved destinations, but no MCP transport is active.

External/action requests are routed by the Euler-facing classifier. If no external evidence is supplied, the MCAL pipeline returns an explicit unavailable response instead of implying that a live lookup happened. Evidence envelopes retain source, timestamp, hash, freshness, trust, and prompt-injection warnings; connector data is never promoted to PKM automatically.

## Local configuration

Add these values to the server environment, not browser code:

```dotenv
COMPOSIO_API_KEY=...
COMPOSIO_AUTH_CONFIG_GITHUB=...
COMPOSIO_AUTH_CONFIG_GOOGLEDRIVE=...
COMPOSIO_AUTH_CONFIG_GMAIL=...
COMPOSIO_USER_ID=triunity-owner
CONNECTOR_ADMIN_PASSWORD=<at least 16 characters>
CONNECTOR_SESSION_SECRET=<random value with at least 32 characters>
APP_URL=http://localhost:3000
```

Use a unique password and generate the session secret with a cryptographically secure generator. Set APP_URL to the exact HTTPS origin in deployment. Local HTTP is accepted only for localhost development. Never put these values in browser environment variables.

## Production activation requirements

Before exposing this deployment to multiple users, replace owner login with a real identity provider and durable user-scoped sessions/storage, add durable audit retention, and review connector access policy. Composio-managed OAuth stores connected credentials at Composio; the app never persists raw OAuth tokens. Tool execution is limited by a per-user in-memory rate window and bounded timeout; production multi-instance deployments need shared rate limiting and budgets. The app checks origin/CSRF on mutations and uses short-lived confirmations for writes.

For Vercel or other serverless deployment, replace the current local JSON MCAL store with durable user-scoped storage and use the platform's encrypted secret store. The current server's file-backed shared MCAL store is intended for local/single-process use and is not safe as multi-user production storage.

## Verification

Run `npm test`, `npm run lint`, and `npm run build`. Connector tests use fixtures and need no live credentials. Live OAuth and provider calls require Composio API/auth-config credentials and are not covered by the mock suite. Multi-user isolation is not implemented.