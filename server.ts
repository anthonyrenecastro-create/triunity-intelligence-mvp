import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { mcalController, mcalStorage, predictiveIndex } from './server/mcal/index.js';
import { createComposioLink, discoverComposioTools, executeComposioTool, listComposioAccounts, revokeComposioAccount } from './server/connectors/composio.js';
import { getAuditEntries, writeAuditEntry } from './server/connectors/auditLogger.js';
import { connectorRequested, classifyRequest } from './server/connectors/orchestrator.js';
import { getAuthConfigId, isConnectorId, listConnectors, getComposioToolkit } from './server/connectors/registry.js';
import { ConnectorAuth, ConnectorSession } from './server/connectors/connectorAuth.js';
import { isAuth0Configured, requireAuth0, auth0UserId } from './server/connectors/auth0.js';
import { createConfirmation, consumeConfirmation } from './server/connectors/confirmation.js';
import { evidenceGateway } from './server/connectors/evidenceGateway.js';
import { executeAuthorizedTool } from './server/connectors/toolExecutor.js';
import { validateToolArguments } from './server/connectors/permissions.js';

dotenv.config();

// import.meta.url is unavailable when bundled as CJS (e.g. Vercel serverless
// functions); fall back to the working directory instead of throwing here at
// import time, which would fail the function invocation.
const __filename = (() => {
  try {
    return fileURLToPath(import.meta.url);
  } catch {
    return '';
  }
})();
const __dirname = __filename ? path.dirname(__filename) : process.cwd();

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
const connectorAuth = new ConnectorAuth({
  adminPassword: process.env.CONNECTOR_ADMIN_PASSWORD,
  sessionSecret: process.env.CONNECTOR_SESSION_SECRET,
  userId: process.env.COMPOSIO_USER_ID || 'triunity-owner',
});
const loginAttempts = new Map<string, number[]>();

app.use(express.json());

// 5 External Continuous Feeds
export interface FeedState {
  finance: Array<{ symbol: string; price: number; change24h: number; volume: string; status: string }>;
  news: Array<{ id: string; headline: string; region: string; sector: string; impact: 'High' | 'Medium' | 'Low'; time: string }>;
  sports: Array<{ id: string; event: string; score: string; prediction: string; momentum: string; status: string }>;
  academic: Array<{ id: string; title: string; field: string; arxiv: string; keyFinding: string }>;
  shopping: Array<{ id: string; item: string; amazonPrice: number; bestBuyPrice: number; bhPrice: number; sentiment: string; valueScore: number }>;
}

let activeFeeds: FeedState = {
  finance: [],
  news: [
    { id: 'n-1', headline: 'Global Semiconductor Alliance Announces Next-Gen Optical Interconnect Standard', region: 'Global', sector: 'Hardware/Tech', impact: 'High', time: '12m ago' },
    { id: 'n-2', headline: 'Central Banks Formalize Cross-Border Instant Liquidity Rail Architecture', region: 'Europe/Americas', sector: 'Macroeconomics', impact: 'High', time: '28m ago' },
    { id: 'n-3', headline: 'Breakthrough Solid-State Battery Chemistry Reaches 850 Wh/L in Industrial Pilot', region: 'Asia-Pacific', sector: 'Energy & Mobility', impact: 'Medium', time: '1h ago' },
  ],
  sports: [
    { id: 's-1', event: 'UCL Quarter-Final: Real Madrid vs Man City', score: '2 - 2 (78\')', prediction: 'City 54% win prob on expected goals (xG 2.4 vs 1.8)', momentum: 'High Press Madrid', status: 'Live 2nd Half' },
    { id: 's-2', event: 'NBA Finals Rematch: Celtics vs Nuggets', score: '108 - 104 (Q4 2:14)', prediction: 'Celtics 78% win probability given defensive rating', momentum: 'Boston Clutch Runs', status: 'Live Q4' },
    { id: 's-3', event: 'Formula 1 Monaco GP Qualifying', score: 'P1: LEC 1:10.270', prediction: 'Pole position retention probability at Monaco: 84%', momentum: 'Track temp dropping', status: 'Q3 Finished' },
  ],
  academic: [
    { id: 'a-1', title: 'Deep Parabolic Focusing in Continuous Attention Networks', field: 'Machine Learning', arxiv: 'arXiv:2604.09812', keyFinding: 'Collimated focal routing achieves O(N log N) inference with reduced hallucination' },
    { id: 'a-2', title: 'Euler Phase Modulations in Multi-Agent Consensus Protocols', field: 'Complex Systems', arxiv: 'arXiv:2603.11029', keyFinding: 'Orthogonal real-imaginary decomposition guarantees bounded oscillations in noisy feeds' },
    { id: 'a-3', title: 'Non-Euclidean Memory Sorters for High-Dimensional Entity Graphs', field: 'Knowledge Representation', arxiv: 'arXiv:2602.04551', keyFinding: 'Dynamic L1/L2/L3 hierarchical caching reduces memory drift by 74%' },
  ],
  shopping: [
    { id: 'p-1', item: 'Ultra-Wide OLED 49" Curvature Monitor', amazonPrice: 1199, bestBuyPrice: 1249, bhPrice: 1149, sentiment: '94% Positive (Peak contrast, anti-glare praised)', valueScore: 9.1 },
    { id: 'p-2', item: 'Workstation RTX 5090 32GB AI Rig', amazonPrice: 2899, bestBuyPrice: 2799, bhPrice: 2749, sentiment: '88% Positive (Enthusiast demand, limited supply)', valueScore: 8.7 },
    { id: 'p-3', item: 'Noise-Cancelling Studio Reference Headphones', amazonPrice: 348, bestBuyPrice: 379, bhPrice: 329, sentiment: '96% Positive (Exceptional flat curve reproduction)', valueScore: 9.4 },
  ],
};

// Helper function to call Gemini with model resilience
async function callGemini(promptText: string, systemInstruction: string, temperature: number = 0.7): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const modelsToTry = ['gemini-3.8-flash', 'gemini-2.5-flash'];
  for (const modelName of modelsToTry) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 7500);

      const apiRes = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'aistudio-build',
        },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          systemInstruction: { parts: [{ text: systemInstruction }] },
          generationConfig: {
            temperature,
            maxOutputTokens: 1024,
          },
        }),
      });
      clearTimeout(timeoutId);

      if (apiRes.ok) {
        const data: any = await apiRes.json();
        const textPart = data.candidates?.[0]?.content?.parts?.find((p: any) => p.text);
        if (textPart?.text) {
          return textPart.text;
        }
      }
    } catch (_) {
      // Continue to next model on error or abort
    }
  }
  return null;
}

// ==========================================
// API Endpoints
// ==========================================

app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'online',
    model: 'gemini-3.8-flash',
    hasKey: !!process.env.GEMINI_API_KEY,
    governor: "Euler's Identity e^{ix} = cos(x) + i*sin(x)",
    bridge: 'Dual Parabola Focus: Vertical (x-h)^2=4p(y-k), Horizontal (y-k)^2=4p(x-h)',
    memoryArchitecture: 'Memory Calibration Active Ledger (MCAL) v1.0 [ACR, RCL, PKM]',
    pipeline: 'Prompt → Euler → Parabola → PCI → Preliminary Synthesis → Euler Feedback → Final Synthesis → MCAL Update',
  });
});

app.get('/api/connectors', (_req: Request, res: Response) => {
  res.json({ connectors: listConnectors(), identityAvailable: connectorAuth.enabled, executionEnabled: connectorAuth.enabled && Boolean(process.env.COMPOSIO_API_KEY) });
});

app.get('/api/connectors/auth', (req: Request, res: Response) => {
  const session = resolveConnectorSession(req);
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    configured: connectorAuth.enabled,
    auth0Configured: isAuth0Configured(),
    authenticated: Boolean(session),
    csrfToken: session?.csrfToken,
    mode: isAuth0Configured() ? 'auth0' : 'single_owner',
  });
});

app.post('/api/connectors/auth/login', (req: Request, res: Response) => {
  if (!connectorAuth.enabled) {
    res.status(503).json({ error: 'Set a 16+ character CONNECTOR_ADMIN_PASSWORD and 32+ character CONNECTOR_SESSION_SECRET.' });
    return;
  }
  if (!isAllowedOrigin(req)) {
    res.status(403).json({ error: 'Request origin is not allowed.' });
    return;
  }
  const remote = req.ip || 'unknown';
  const now = Date.now();
  const recentAttempts = (loginAttempts.get(remote) || []).filter((time) => now - time < 60_000);
  if (recentAttempts.length >= 5) {
    res.status(429).json({ error: 'Too many login attempts. Try again in one minute.' });
    return;
  }
  if (!loginAttempts.has(remote) && loginAttempts.size >= 2_000) {
    const oldestIp = loginAttempts.keys().next().value;
    if (oldestIp) loginAttempts.delete(oldestIp);
  }
  recentAttempts.push(now);
  loginAttempts.set(remote, recentAttempts);
  try {
    const { cookieValue, session } = connectorAuth.login(req.body?.password);
    res.setHeader('Set-Cookie', buildSessionCookie(cookieValue));
    res.setHeader('Cache-Control', 'no-store');
    res.json({ authenticated: true, csrfToken: session.csrfToken, mode: 'single_owner' });
  } catch {
    res.status(401).json({ error: 'Invalid credentials.' });
  }
});

app.post('/api/connectors/auth/logout', (req: Request, res: Response) => {
  const session = requireConnectorSession(req, res);
  if (!session) return;
  if (!verifyMutation(req, res, session)) return;
  connectorAuth.logout(session);
  res.setHeader('Set-Cookie', buildSessionCookie('', true));
  res.json({ authenticated: false });
});

// Auth0 login: frontend obtains an Auth0 access token, POSTs it here, and
// receives a connector session cookie. Replaces the password flow when
// AUTH0_DOMAIN and AUTH0_AUDIENCE are configured.
app.post('/api/connectors/auth/auth0', async (req: Request, res: Response) => {
  if (!isAuth0Configured()) {
    res.status(503).json({ error: 'Auth0 is not configured. Set AUTH0_DOMAIN and AUTH0_AUDIENCE.' });
    return;
  }
  if (!isAllowedOrigin(req)) {
    res.status(403).json({ error: 'Request origin is not allowed.' });
    return;
  }
  try {
    // Validate the Auth0 JWT using the same middleware the protected
    // routes use, then mint a connector session for the verified user.
    await new Promise<void>((resolve, reject) => {
      requireAuth0()(req, res, (err?: unknown) => err ? reject(err) : resolve());
    });
    const userId = auth0UserId(req);
    const { cookieValue, session } = connectorAuth.loginWithUserId(userId);
    res.setHeader('Set-Cookie', buildSessionCookie(cookieValue));
    res.setHeader('Cache-Control', 'no-store');
    res.json({ authenticated: true, csrfToken: session.csrfToken, mode: 'auth0', userId });
  } catch {
    res.status(401).json({ error: 'Invalid Auth0 token.' });
  }
});

app.get('/api/connectors/status', async (req: Request, res: Response) => {
  const session = resolveConnectorSession(req);
  if (!session) {
    res.json({ connectors: listConnectors(), identityAvailable: connectorAuth.enabled, authenticated: false, executionEnabled: false });
    return;
  }
  if (!process.env.COMPOSIO_API_KEY) {
    res.json({ connectors: listConnectors(), identityAvailable: true, authenticated: true, executionEnabled: false });
    return;
  }
  try {
    const accounts = await listComposioAccounts(session.userId);
    const connectors = listConnectors().map((connector) => {
      const account = accounts.find((candidate) => candidate.toolkit === getComposioToolkit(connector.id) && candidate.status === 'ACTIVE');
      return { ...connector, connected: Boolean(account), accountId: account?.id, accountStatus: account?.status };
    });
    res.json({ connectors, identityAvailable: true, authenticated: true, executionEnabled: Boolean(process.env.COMPOSIO_API_KEY) });
  } catch (error) {
    console.error('[Connectors] Account status lookup failed:', error);
    res.status(502).json({ error: 'Unable to retrieve connector status from Composio.' });
  }
});

app.get('/api/connectors/tools', async (req: Request, res: Response) => {
  if (!requireConnectorSession(req, res)) return;
  const connectorId = req.query.connector;
  if (!isConnectorId(connectorId)) {
    res.status(400).json({ error: 'A supported connector ID is required.' });
    return;
  }
  const toolkit = getComposioToolkit(connectorId);
  if (!toolkit) {
    res.status(503).json({ error: 'Tool discovery is not configured for this connector.' });
    return;
  }
  try {
    const tools = await discoverComposioTools(toolkit);
    res.json({ connector: connectorId, tools });
  } catch (error) {
    console.error('[Connectors] Tool discovery failed:', error);
    res.status(502).json({ error: 'Tool discovery failed. Check the server-side Composio configuration.' });
  }
});

app.post('/api/connectors/connect', async (req: Request, res: Response) => {
  const session = requireConnectorSession(req, res);
  if (!session || !verifyMutation(req, res, session)) return;
  const connectorId = req.body?.connector;
  if (!isConnectorId(connectorId)) {
    res.status(400).json({ error: 'A supported connector ID is required.' });
    return;
  }
  const authConfigId = getAuthConfigId(connectorId);
  if (!getComposioToolkit(connectorId) || !authConfigId) {
    res.status(503).json({ error: 'Composio API key and service auth-config ID are required.' });
    return;
  }
  const appUrl = getConfiguredAppUrl();
  if (!appUrl) {
    res.status(503).json({ error: 'APP_URL must be configured as an HTTPS origin for OAuth.' });
    return;
  }
  try {
    const connection = await createComposioLink(session.userId, authConfigId, `${appUrl}/?connectors=1`);
    writeAuditEntry({ actor: session.userId, connectorId, action: 'connect', status: 'success' });
    res.json({ redirectUrl: connection.redirectUrl, requestId: connection.id });
  } catch (error) {
    console.error('[Connectors] OAuth link creation failed:', error);
    writeAuditEntry({ actor: session.userId, connectorId, action: 'connect', status: 'error', detail: 'OAuth link creation failed.' });
    res.status(502).json({ error: 'Unable to start OAuth connection.' });
  }
});

app.post('/api/connectors/disconnect', async (req: Request, res: Response) => {
  const session = requireConnectorSession(req, res);
  if (!session || !verifyMutation(req, res, session)) return;
  const connectorId = req.body?.connector;
  const accountId = req.body?.accountId;
  if (!isConnectorId(connectorId) || typeof accountId !== 'string') {
    res.status(400).json({ error: 'A supported connector and account ID are required.' });
    return;
  }
  try {
    const toolkit = getComposioToolkit(connectorId);
    const accounts = await listComposioAccounts(session.userId);
    if (!toolkit || !accounts.some((account) => account.id === accountId && account.toolkit === toolkit)) {
      res.status(404).json({ error: 'Connected account was not found for this owner.' });
      return;
    }
    await revokeComposioAccount(accountId);
    writeAuditEntry({ actor: session.userId, connectorId, action: 'disconnect', status: 'success' });
    res.json({ success: true });
  } catch (error) {
    console.error('[Connectors] Account revoke failed:', error);
    writeAuditEntry({ actor: session.userId, connectorId, action: 'disconnect', status: 'error', detail: 'Account revocation failed.' });
    res.status(502).json({ error: 'Unable to revoke the connected account.' });
  }
});

app.post('/api/connectors/confirm', async (req: Request, res: Response) => {
  const session = requireConnectorSession(req, res);
  if (!session || !verifyMutation(req, res, session)) return;
  const connectorId = req.body?.connector;
  if (!isConnectorId(connectorId)) {
    res.status(400).json({ error: 'A supported connector ID is required.' });
    return;
  }
  const toolkit = getComposioToolkit(connectorId);
  if (!toolkit || typeof req.body?.toolSlug !== 'string') {
    res.status(400).json({ error: 'Connector and tool are required.' });
    return;
  }
  try {
    const tools = await discoverComposioTools(toolkit);
    const tool = tools.find((candidate) => candidate.slug === req.body.toolSlug);
    if (!tool || tool.permissionMode !== 'write_enabled') {
      res.status(400).json({ error: 'Only discovered write-capable tools require confirmation.' });
      return;
    }
    const validation = validateToolArguments(tool, req.body.arguments);
    if (!validation.valid) {
      res.status(400).json({ error: validation.error });
      return;
    }
    const action = { connectorId, toolSlug: tool.slug, arguments: req.body.arguments, accountId: req.body.accountId };
    res.json({ confirmationToken: createConfirmation(session.userId, action), expiresInSeconds: 120 });
  } catch (error) {
    console.error('[Connectors] Confirmation preparation failed:', error);
    res.status(502).json({ error: 'Unable to prepare action confirmation.' });
  }
});

app.post('/api/connectors/execute', async (req: Request, res: Response) => {
  const session = requireConnectorSession(req, res);
  if (!session || !verifyMutation(req, res, session)) return;
  const connectorId = req.body?.connector;
  if (!isConnectorId(connectorId) || typeof req.body?.toolSlug !== 'string' || typeof req.body?.accountId !== 'string') {
    res.status(400).json({ error: 'Connector, tool slug, and connected account are required.' });
    return;
  }
  try {
    const toolkit = getComposioToolkit(connectorId);
    const [accounts, tools] = await Promise.all([listComposioAccounts(session.userId), toolkit ? discoverComposioTools(toolkit) : Promise.resolve([])]);
    const account = accounts.find((candidate) => candidate.id === req.body.accountId && candidate.toolkit === toolkit && candidate.status === 'ACTIVE');
    const tool = tools.find((candidate) => candidate.slug === req.body.toolSlug);
    if (!account || !tool) {
      res.status(403).json({ error: 'Tool or active connected account is not authorized for this owner.' });
      return;
    }
    const action = { connectorId, toolSlug: tool.slug, arguments: req.body.arguments, accountId: account.id };
    const confirmed = tool.permissionMode === 'write_enabled'
      && consumeConfirmation(session.userId, req.body.confirmationToken, action);
    const result = await executeAuthorizedTool({
      connectorId,
      tool,
      arguments: req.body.arguments,
      userId: session.userId,
      connectedAccountId: account.id,
      identityVerified: true,
      confirmed,
      execute: (signal, args) => executeComposioTool(tool, args, session.userId, account.id, signal),
    });
    const safeResult = redactSensitiveFields(result);
    const serialized = JSON.stringify(safeResult ?? null);
    const evidence = evidenceGateway.ingest({ source: `${toolkit}:${tool.slug}`, sourceType: 'connector', content: serialized });
    res.json({ result: safeResult, evidence: evidence.evidence });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Connector execution failed.';
    res.status(message.includes('confirmation') || message.includes('identity') ? 403 : 400).json({ error: message });
  }
});

app.get('/api/connectors/audit', (req: Request, res: Response) => {
  const session = requireConnectorSession(req, res);
  if (!session) return;
  res.json({ entries: getAuditEntries().filter((entry) => entry.actor === session.userId) });
});

app.get('/api/feeds', (req: Request, res: Response) => {
  res.json({ feeds: activeFeeds });
});

app.post('/api/feeds/update', (req: Request, res: Response) => {
  const { type, item } = req.body;
  if (type === 'finance' && item) {
    activeFeeds.finance.unshift(item);
    if (activeFeeds.finance.length > 8) activeFeeds.finance.pop();
  } else if (type === 'news' && item) {
    activeFeeds.news.unshift(item);
    if (activeFeeds.news.length > 8) activeFeeds.news.pop();
  } else if (type === 'sports' && item) {
    activeFeeds.sports.unshift(item);
    if (activeFeeds.sports.length > 8) activeFeeds.sports.pop();
  } else if (type === 'academic' && item) {
    activeFeeds.academic.unshift(item);
    if (activeFeeds.academic.length > 8) activeFeeds.academic.pop();
  } else if (type === 'shopping' && item) {
    activeFeeds.shopping.unshift(item);
    if (activeFeeds.shopping.length > 8) activeFeeds.shopping.pop();
  }

  // Record delta in RCL episode summary
  const deltaMsg = `Stream mutation [${type.toUpperCase()}]: ${item.headline || item.symbol || item.item || item.event || item.title}`;
  mcalStorage.addRCLEpisode({
    id: `rcl-delta-${Date.now()}`,
    timestamp: new Date().toISOString(),
    sourceMessageRange: { startId: 'stream', endId: 'mutation', messageCount: 1 },
    summary: `External feed delta received on ${type} channel. Dynamic attention recalibrated.`,
    keyDecisions: [deltaMsg],
    unresolvedQuestions: [],
    feedDeltas: [deltaMsg],
    compressionRatio: 0.15,
    reintroducedCount: 0,
  });

  res.json({ success: true, feeds: activeFeeds });
});

// ==========================================
// MCAL (Memory Calibration Active Ledger) Endpoints
// ==========================================

// Full MCAL state retrieval
app.get('/api/mcal/state', (req: Request, res: Response) => {
  res.json(mcalController.getState());
});

// Backward compatibility alias for /api/memory
app.get('/api/memory', (req: Request, res: Response) => {
  const state = mcalController.getState();
  res.json({
    // New MCAL structure
    acr: state.acr,
    rcl: state.rcl,
    pkm: state.pkm,
    pciStats: state.pciStats,
    latestTelemetry: state.latestTelemetry,
    // Legacy compatibility fields
    l1Buffer: state.acr.map(a => ({
      id: a.id,
      role: a.role,
      content: a.content,
      timestamp: a.timestamp,
      eulerPhase: a.eulerPhase,
    })),
    l2Summaries: state.rcl.map(r => ({
      id: r.id,
      timestamp: r.timestamp,
      summary: r.summary,
      feedDeltas: r.feedDeltas,
    })),
    l3Facts: state.pkm.map(p => ({
      id: p.id,
      category: p.category,
      key: p.key,
      value: p.value,
      weight: p.retrievalRelevance,
      extractedAt: p.createdAt,
    })),
  });
});

// MCAL Predictive Context Index search endpoint
app.post('/api/mcal/search', (req: Request, res: Response) => {
  const { query, eulerTheta } = req.body;
  const theta = typeof eulerTheta === 'number' ? eulerTheta : 45;
  const result = predictiveIndex.predictContext(query || '', mcalController.getState(), theta);
  res.json(result);
});

// Backward compatibility alias for /api/chatsorter/search
app.post('/api/chatsorter/search', (req: Request, res: Response) => {
  const { query, eulerPhase } = req.body;
  const theta = eulerPhase?.thetaDeg ?? 45;
  const result = predictiveIndex.predictContext(query || '', mcalController.getState(), theta);
  res.json({
    query,
    eulerPhase,
    retrievedCandidates: result.candidates,
    retrievedFacts: result.candidates.filter(c => c.source === 'PKM').map(c => ({
      id: c.recordId,
      key: c.key,
      value: c.content,
      weight: c.relevanceScore,
      relevanceScore: c.relevanceScore,
    })),
    retrievalLatencyMs: result.retrievalLatencyMs,
    preGenCheckPassed: true,
  });
});

// PKM Management: Add record
app.post('/api/mcal/pkm', (req: Request, res: Response) => {
  const { key, value, category, provenance, relationSubject, relationPredicate, relationObject } = req.body;
  if (!key || !value) {
    res.status(400).json({ error: 'Key and Value are required' });
    return;
  }

  const record = mcalStorage.addPKMRecord({
    key,
    value,
    category: category || 'entity',
    provenance: provenance || 'user_assertion',
    relationSubject,
    relationPredicate,
    relationObject,
    retrievalRelevance: 0.9,
    sourceReliability: provenance === 'verified_fact' ? 0.98 : 0.85,
    factualVerification: provenance === 'verified_fact' ? 0.99 : 0.88,
    status: 'active',
    lastVerifiedAt: new Date().toISOString(),
  });

  res.json({ success: true, record });
});

// PKM Management: Update record
app.post('/api/mcal/pkm/:id/update', (req: Request, res: Response) => {
  const { id } = req.params;
  const updates = req.body;
  const updated = mcalStorage.updatePKMRecord(id, updates);
  if (!updated) {
    res.status(404).json({ error: 'Record not found' });
    return;
  }
  res.json({ success: true, record: updated });
});

// PKM Management: Delete record
app.delete('/api/mcal/pkm/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const deleted = mcalStorage.deletePKMRecord(id);
  res.json({ success: deleted });
});

// ACR Management: Trigger episodic compression
app.post('/api/mcal/compress', (req: Request, res: Response) => {
  const { thresholdTokens } = req.body;
  const episode = mcalStorage.compressOldestACRExchanges(thresholdTokens || 500);
  res.json({ success: true, episode, state: mcalController.getState() });
});

// Clear ACR (working memory reset)
app.post('/api/mcal/clear', (req: Request, res: Response) => {
  mcalStorage.clearACR();
  res.json({ success: true, state: mcalController.getState() });
});

// Reset entire MCAL to baseline
app.post('/api/mcal/reset', (req: Request, res: Response) => {
  const state = mcalStorage.resetToBaseline();
  res.json({ success: true, state });
});

// Export MCAL memory snapshot as JSON
app.get('/api/mcal/export', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename="mcal_memory_export.json"');
  res.json(mcalController.getState());
});

// Planted Contradiction Audit Verification Test endpoint
app.post('/api/mcal/test-contradiction', async (req: Request, res: Response) => {
  try {
    const testPrompt = req.body.prompt || 'Explain Bitcoin’s consensus mechanism and supply dynamics.';
    const result = await mcalController.executePipeline(
      {
        prompt: testPrompt,
        simulateContradictionTest: true,
      },
      activeFeeds,
      callGemini
    );
    res.json({
      success: true,
      testName: 'Planted Contradiction Audit Test',
      contradictionDetected: result.telemetry.eulerCalibrationEvent.contradictionsDetected,
      contradictionDetails: result.telemetry.eulerCalibrationEvent.contradictionDetails,
      preliminaryToFinalDiff: result.telemetry.preliminaryToFinalRevisionDiff,
      preliminaryResponse: result.preliminaryResponse,
      finalResponse: result.finalResponse,
      telemetry: result.telemetry,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// Main 7-Stage Triunity Pipeline Chat Endpoint
// ==========================================
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { prompt, manualPhase, focalParams, simulateContradictionTest } = req.body;
    if (!prompt) {
      res.status(400).json({ error: 'Prompt is required' });
      return;
    }

    const requestedConnectors = connectorRequested(prompt);
    const route = requestedConnectors.length > 1 ? 'multi_connector' : classifyRequest(prompt);
    const externalRequired = ['external', 'multi_connector', 'hybrid'].includes(route) || requestedConnectors.length > 0;
    const externalActionRequested = route === 'authorized_action';

    const result = await mcalController.executePipeline(
      {
        prompt,
        manualPhase,
        focalParams,
        simulateContradictionTest: !!simulateContradictionTest,
        externalRequired,
        externalActionRequested,
      },
      activeFeeds,
      callGemini
    );

    // Format response payload for client
    res.json({
      reply: result.finalResponse,
      preliminaryReply: result.preliminaryResponse,
      usedLiveGemini: result.usedLiveGemini,
      connectorRouting: {
        route,
        requestedConnectors,
        externalEvidenceCount: 0,
        executionEnabled: false,
      },
      telemetry: {
        // Operational Telemetry
        mcalTelemetry: result.telemetry,
        // Euler Governor Telemetry
        eulerGovernor: {
          phaseDeg: result.eulerState.calibratedTheta,
          originalPhaseDeg: result.eulerState.thetaDeg,
          deltaTheta: result.eulerState.deltaTheta,
          cosTheta: result.eulerState.cosTheta,
          sinTheta: result.eulerState.sinTheta,
          equation: `e^{i(${result.eulerState.calibratedTheta}°)} = ${result.eulerState.cosTheta} + i(${result.eulerState.sinTheta})`,
          phaseMode: typeof manualPhase === 'number' ? 'manual' : 'auto_calibrated',
        },
        // Parabolic Bridge Telemetry
        parabolicBridge: {
          h: focalParams?.h ?? 0,
          k: focalParams?.k ?? 0,
          p: focalParams?.p ?? 2.5,
          verticalFocalPoint: { x: focalParams?.h ?? 0, y: (focalParams?.k ?? 0) + (focalParams?.p ?? 2.5) },
          verticalEquation: `(x - ${focalParams?.h ?? 0})^2 = 4(${focalParams?.p ?? 2.5})(y - ${focalParams?.k ?? 0})`,
          horizontalFocalPoint: { x: (focalParams?.h ?? 0) + (focalParams?.p ?? 2.5), y: focalParams?.k ?? 0 },
          horizontalEquation: `(y - ${focalParams?.k ?? 0})^2 = 4(${focalParams?.p ?? 2.5})(x - ${focalParams?.h ?? 0})`,
          ingestedFeedCounts: {
            vertical: (activeFeeds.finance.length) + (activeFeeds.news.length) + (activeFeeds.academic.length),
            horizontal: (activeFeeds.shopping.length) + (activeFeeds.sports.length),
          },
        },
        // MCAL Active Ledger Telemetry
        mcal: {
          acrTokenUtilization: result.telemetry.acrTokenUtilization,
          acrTokenBudget: result.telemetry.acrTokenBudget,
          rclCompressionEvents: result.telemetry.rclCompressionEvents,
          pkmTotalRecords: result.telemetry.pkmTotalRecords,
          pciCandidates: result.pciCandidates,
          calibrationEvent: result.telemetry.eulerCalibrationEvent,
          revisionDiff: result.telemetry.preliminaryToFinalRevisionDiff,
        },
        // Legacy ChatSorter shape compatibility
        chatSorter: {
          preGenCheck: {
            timestamp: result.telemetry.eulerCalibrationEvent.timestamp,
            eulerAlignment: {
              theta: `${result.eulerState.calibratedTheta}°`,
              realBias: `${(result.eulerState.cosTheta * 100).toFixed(1)}% (Hard Data: News, Finance, Sports)`,
              imagBias: `${(result.eulerState.sinTheta * 100).toFixed(1)}% (Abstract/Intent: Academic, Shopping)`,
            },
            verticalFocusTarget: { x: focalParams?.h ?? 0, y: (focalParams?.k ?? 0) + (focalParams?.p ?? 2.5) },
            horizontalFocusTarget: { x: (focalParams?.h ?? 0) + (focalParams?.p ?? 2.5), y: focalParams?.k ?? 0 },
            retrievedL3FactCount: result.pciCandidates.filter(c => c.source === 'PKM').length,
            retrievedFacts: result.pciCandidates.filter(c => c.source === 'PKM').map(c => ({
              id: c.recordId,
              key: c.key,
              value: c.content,
              weight: c.relevanceScore,
            })),
            l1BufferContextLength: result.telemetry.acrTokenUtilization,
            preCheckStatus: result.telemetry.eulerCalibrationEvent.evidenceCoverageSufficient ? 'PASSED_VERIFIED' : 'CALIBRATED_SECOND_PASS',
          },
          l1BufferSize: mcalStorage.getACR().length,
          l2SummaryCount: mcalStorage.getRCL().length,
          l3FactCount: mcalStorage.getPKM().length,
        },
      },
    });
  } catch (error: any) {
    console.error('[Triunity/MCAL] Pipeline processing error:', error);
    res.status(500).json({ error: error.message || 'Internal MCAL Pipeline Error' });
  }
});

function resolveConnectorSession(req: Request): ConnectorSession | null {
  const cookie = req.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith('triunity_connector_session='));
  return connectorAuth.resolve(cookie?.slice('triunity_connector_session='.length));
}

function requireConnectorSession(req: Request, res: Response): ConnectorSession | null {
  const session = resolveConnectorSession(req);
  if (!session) {
    res.status(401).json({ error: 'Owner login is required.' });
    return null;
  }
  return session;
}

function verifyMutation(req: Request, res: Response, session: ConnectorSession): boolean {
  if (!isAllowedOrigin(req)) {
    res.status(403).json({ error: 'Request origin is not allowed.' });
    return false;
  }
  if (!connectorAuth.verifyCsrf(session, req.get('x-csrf-token'))) {
    res.status(403).json({ error: 'Invalid or missing CSRF token.' });
    return false;
  }
  return true;
}

function isAllowedOrigin(req: Request): boolean {
  const origin = req.get('origin');
  if (!origin) return false;
  const appUrl = getConfiguredAppUrl();
  if (!appUrl) {
    // APP_URL not configured (e.g. Vercel): trust requests whose Origin
    // matches the request's own host (same-origin fallback).
    try {
      const originHost = new URL(origin).host;
      return originHost === req.get('host');
    } catch {
      return false;
    }
  }
  try {
    return new URL(origin).origin === appUrl;
  } catch {
    return false;
  }
}

function getConfiguredAppUrl(): string | null {
  const configured = process.env.APP_URL;
  if (!configured) return process.env.NODE_ENV === 'production' ? null : `http://localhost:${PORT}`;
  try {
    const url = new URL(configured);
    const localHttp = url.protocol === 'http:' && (url.hostname === 'localhost' || url.hostname === '127.0.0.1');
    if (url.protocol !== 'https:' && !localHttp) return null;
    return url.origin;
  } catch {
    return null;
  }
}

function buildSessionCookie(value: string, clear = false): string {
  const secure = getConfiguredAppUrl()?.startsWith('https://') ? '; Secure' : '';
  const maxAge = clear ? 0 : 8 * 60 * 60;
  return `triunity_connector_session=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

function redactSensitiveFields(value: unknown): unknown {
  const sanitize = (entry: unknown, depth: number): unknown => {
    if (depth > 8) return '[truncated]';
    if (typeof entry === 'string') return entry.slice(0, 10_000);
    if (Array.isArray(entry)) return entry.slice(0, 100).map((item) => sanitize(item, depth + 1));
    if (!entry || typeof entry !== 'object') return entry;
    return Object.fromEntries(Object.entries(entry).slice(0, 100).map(([key, nested]) =>
      [/token|secret|password|api[_-]?key/i.test(key) ? '[redacted]' : key, /token|secret|password|api[_-]?key/i.test(key) ? '[redacted]' : sanitize(nested, depth + 1)]
    ));
  };
  return sanitize(value, 0);
}

// Setup Vite middleware in dev or static files in production
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    // Lazy-load vite only in dev; the static import would pull rolldown's
    // native bindings into serverless bundles where they cannot load.
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Triunity Intelligence Model] MCAL v1.0 Server running on http://0.0.0.0:${PORT}`);
  });
}

// Exported for serverless adapters (e.g. Vercel's api/index.ts), which mount
// the Express app directly instead of starting a standalone HTTP server.
export default app;

// Only auto-start the standalone server when this file is executed directly
// (npm run dev / npm start). Imported as a module (serverless, tests), it
// must not call app.listen().
const isMainModule = (() => {
  try {
    return !!process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
  } catch {
    return false;
  }
})();

if (isMainModule) {
  startServer().catch(err => {
    console.error('Failed to start server:', err);
  });
}
