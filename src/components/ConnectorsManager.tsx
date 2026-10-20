import { useEffect, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { Cable, CircleAlert, ExternalLink, LockKeyhole, RefreshCw, Search, ShieldCheck, Wrench } from 'lucide-react';

interface Connector {
  id: string;
  name: string;
  description: string;
  availability: string;
  permissionMode: 'read_only' | 'write_enabled';
  connected: boolean;
  accountId?: string;
  toolsAvailable: boolean;
  note?: string;
}

interface ConnectorTool {
  slug: string;
  name: string;
  description: string;
  permissionMode: 'read_only' | 'write_enabled';
}

interface AuditEvent {
  id: string;
  timestamp: string;
  connectorId: string;
  action: string;
  status: string;
  detail?: string;
}

export function ConnectorsManager() {
  const { isAuthenticated: auth0Authenticated, loginWithRedirect, logout: auth0Logout, getAccessTokenSilently, isLoading: auth0Loading, error: auth0Error } = useAuth0();
  const [connectors, setConnectors] = useState<Connector[]>([]);
  const [tools, setTools] = useState<Record<string, ConnectorTool[]>>({});
  const [authConfigured, setAuthConfigured] = useState(false);
  const [auth0Configured, setAuth0Configured] = useState(false);
  const [authMode, setAuthMode] = useState('single_owner');
  const [authenticated, setAuthenticated] = useState(false);
  const [csrfToken, setCsrfToken] = useState('');
  const [password, setPassword] = useState('');
  const [busyConnector, setBusyConnector] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Record<string, string>>({});
  const [activity, setActivity] = useState<AuditEvent[]>([]);

  const refresh = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/connectors/status');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to load connectors.');
      setConnectors(data.connectors || []);
      const auditResponse = await fetch('/api/connectors/audit');
      if (auditResponse.ok) {
        const auditData = await auditResponse.json();
        setActivity(auditData.entries || []);
      }
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Unable to load connector status.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch('/api/connectors/auth');
        const data = await response.json();
        setAuthConfigured(Boolean(data.configured));
        setAuth0Configured(Boolean(data.auth0Configured));
        setAuthMode(data.mode || 'single_owner');
        setAuthenticated(Boolean(data.authenticated));
        setCsrfToken(data.csrfToken || '');
      } catch {
        setNotice('Unable to read connector authentication status.');
      }
      await refresh();
    };
    void load();
  }, []);

  const login = async (event: React.FormEvent) => {
    event.preventDefault();
    setNotice('');
    try {
      const response = await fetch('/api/connectors/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Owner login failed.');
      setAuthenticated(true);
      setCsrfToken(data.csrfToken);
      setPassword('');
      await refresh();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Owner login failed.');
    }
  };

  const loginWithAuth0 = async () => {
    setNotice('');
    try {
      const token = await getAccessTokenSilently();
      const response = await fetch('/api/connectors/auth/auth0', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Auth0 login failed.');
      setAuthenticated(true);
      setCsrfToken(data.csrfToken);
      await refresh();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Auth0 login failed.');
    }
  };

  // Surface Auth0 SDK errors (e.g. failed silent auth) in the notice area.
  useEffect(() => {
    if (auth0Error) {
      setNotice(`Auth0 error: ${auth0Error.message || auth0Error.name || 'unknown'}`);
    }
  }, [auth0Error]);

  // When Auth0 redirect completes, exchange the token for a connector session.
  useEffect(() => {
    if (auth0Authenticated && auth0Configured && !authenticated && !auth0Loading) {
      void loginWithAuth0();
    }
  }, [auth0Authenticated, auth0Configured, authenticated, auth0Loading]);

  const logout = async () => {
    try {
      await fetch('/api/connectors/auth/logout', { method: 'POST', headers: { 'X-CSRF-Token': csrfToken } });
    } finally {
      setAuthenticated(false);
      setCsrfToken('');
      setConnectors([]);
      setTools({});
      if (auth0Authenticated) {
        auth0Logout({ logoutParams: { returnTo: window.location.origin } });
      }
    }
  };

  const discover = async (connector: Connector) => {
    setBusyConnector(connector.id);
    setNotice('');
    try {
      const response = await fetch(`/api/connectors/tools?connector=${encodeURIComponent(connector.id)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Tool discovery failed.');
      setTools((current) => ({ ...current, [connector.id]: data.tools || [] }));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Tool discovery failed.');
    } finally {
      setBusyConnector(null);
    }
  };

  const connect = async (connector: Connector) => {
    setBusyConnector(connector.id);
    setNotice('');
    try {
      const response = await fetch('/api/connectors/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken },
        body: JSON.stringify({ connector: connector.id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Connection could not be started.');
      window.location.assign(data.redirectUrl);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Connection could not be started.');
    } finally {
      setBusyConnector(null);
    }
  };

  const disconnect = async (connector: Connector) => {
    if (!connector.accountId) return;
    if (!window.confirm(`Revoke the ${connector.name} connection?`)) return;
    setBusyConnector(connector.id);
    try {
      const response = await fetch('/api/connectors/disconnect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken },
        body: JSON.stringify({ connector: connector.id, accountId: connector.accountId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to disconnect account.');
      await refresh();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Unable to disconnect account.');
    } finally {
      setBusyConnector(null);
    }
  };

  const execute = async (connector: Connector, tool: ConnectorTool) => {
    if (!connector.accountId) return;
    const rawArguments = window.prompt(`Arguments for ${tool.slug} as JSON`, '{}');
    if (rawArguments === null) return;
    let argumentsValue: unknown;
    try {
      argumentsValue = JSON.parse(rawArguments);
    } catch {
      setNotice('Arguments must be valid JSON.');
      return;
    }

    let confirmationToken: string | undefined;
    if (tool.permissionMode === 'write_enabled') {
      if (!window.confirm(`Confirm this external action?\n\n${tool.slug}\n${JSON.stringify(argumentsValue, null, 2)}`)) return;
      try {
        const confirmationResponse = await fetch('/api/connectors/confirm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken },
          body: JSON.stringify({ connector: connector.id, toolSlug: tool.slug, accountId: connector.accountId, arguments: argumentsValue }),
        });
        const confirmationData = await confirmationResponse.json();
        if (!confirmationResponse.ok) throw new Error(confirmationData.error || 'Unable to prepare confirmation.');
        confirmationToken = confirmationData.confirmationToken;
      } catch (error) {
        setNotice(error instanceof Error ? error.message : 'Unable to prepare confirmation.');
        return;
      }
    }

    setBusyConnector(connector.id);
    setNotice('');
    try {
      const response = await fetch('/api/connectors/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken },
        body: JSON.stringify({ connector: connector.id, toolSlug: tool.slug, accountId: connector.accountId, arguments: argumentsValue, confirmationToken }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Tool execution failed.');
      setResults((current) => ({ ...current, [tool.slug]: JSON.stringify({ result: data.result, evidence: data.evidence }, null, 2) }));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Tool execution failed.');
    } finally {
      setBusyConnector(null);
    }
  };

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-300">
            <Cable className="h-4 w-4" />
            <span className="font-mono text-[11px] uppercase tracking-wider">Connector orchestration</span>
          </div>
          <h2 className="mt-1 text-xl font-semibold text-slate-100">Connections & tool access</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">Composio connections are scoped to the configured owner account. Each external action is schema-validated and audited.</p>
        </div>
        <div className="flex gap-2">
          {authenticated && <button onClick={() => void logout()} className="rounded-md border border-slate-700 px-3 py-2 text-xs text-slate-200 hover:border-rose-400/50 hover:text-rose-200">Sign out</button>}
          <button onClick={() => void refresh()} disabled={loading} className="inline-flex items-center gap-2 rounded-md border border-slate-700 px-3 py-2 text-xs text-slate-200 hover:border-cyan-500/50 hover:text-cyan-200 disabled:opacity-50" title="Refresh connector status">
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />Refresh
          </button>
        </div>
      </header>

      {!authConfigured && !auth0Configured ? (
        <div role="status" className="flex items-start gap-3 border-l-2 border-amber-400 bg-amber-950/20 px-4 py-3 text-sm text-amber-100">
          <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <p>Owner login is not configured. Set AUTH0_DOMAIN and AUTH0_AUDIENCE on the server for Auth0 login.</p>
        </div>
      ) : !authenticated ? (
        auth0Configured ? (
          <div className="flex max-w-xl flex-wrap items-center gap-3 border-b border-slate-800 pb-5">
            <button onClick={() => void loginWithRedirect()} disabled={auth0Loading} className="rounded-md bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50">
              {auth0Loading ? 'Loading…' : 'Sign in with Auth0'}
            </button>
            <p className="text-xs text-slate-400">Secure login via your Auth0 tenant.</p>
          </div>
        ) : (
          <form onSubmit={login} className="flex max-w-xl flex-wrap items-end gap-3 border-b border-slate-800 pb-5">
            <label className="flex-1 text-xs text-slate-300">Owner password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 block w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-cyan-400" /></label>
            <button className="rounded-md bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400">Sign in</button>
          </form>
        )
      ) : (
        <div role="status" className="flex items-start gap-3 border-l-2 border-emerald-400 bg-emerald-950/20 px-4 py-3 text-sm text-emerald-100">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
          <p>Signed in to the single-owner connector workspace. This is not a multi-user identity system; do not expose it as one.</p>
        </div>
      )}

      {notice && <p role="alert" className="flex items-center gap-2 text-sm text-rose-300"><CircleAlert className="h-4 w-4" />{notice}</p>}

      <div className="divide-y divide-slate-800 border-y border-slate-800">
        {connectors.map((connector) => (
          <article key={connector.id} className="grid gap-4 py-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-semibold text-slate-100">{connector.name}</h3>
                <span className={`rounded-sm border px-1.5 py-0.5 font-mono text-[10px] uppercase ${connector.connected ? 'border-emerald-500/40 text-emerald-300' : connector.availability === 'configured' ? 'border-cyan-500/40 text-cyan-300' : 'border-slate-700 text-slate-400'}`}>
                  {connector.connected ? 'Connected' : connector.availability}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] text-slate-400"><ShieldCheck className="h-3 w-3" />{connector.permissionMode.replace('_', ' ')}</span>
              </div>
              <p className="mt-1 text-xs text-slate-400">{connector.description}</p>
              {connector.note && <p className="mt-1 text-[11px] text-slate-500">{connector.note}</p>}
              {tools[connector.id]?.length > 0 && (
                <div className="mt-3 border-l border-cyan-800 pl-3">
                  <p className="mb-1 text-[10px] font-mono uppercase text-cyan-300">Discovered tools</p>
                  <ul className="space-y-1">
                    {tools[connector.id].map((tool) => <li key={tool.slug} className="flex flex-wrap items-center gap-2 text-xs text-slate-300"><span className="font-mono text-cyan-200">{tool.slug}</span><span className="text-slate-500"> · {tool.permissionMode.replace('_', ' ')}</span>{authenticated && connector.connected && <button onClick={() => void execute(connector, tool)} disabled={busyConnector === connector.id} className="rounded border border-slate-700 px-2 py-1 text-[10px] text-slate-200 hover:border-cyan-500/50 disabled:opacity-50">Run</button>}{tool.description && <span className="basis-full text-[11px] text-slate-500">{tool.description}</span>}{results[tool.slug] && <pre className="basis-full max-h-56 overflow-auto whitespace-pre-wrap rounded bg-slate-950 p-2 text-[10px] text-slate-300">{results[tool.slug]}</pre>}</li>)}
                  </ul>
                </div>
              )}
              {tools[connector.id]?.length === 0 && <p className="mt-2 text-xs text-slate-500">No tools were returned for this connector.</p>}
            </div>
            <div className="flex flex-wrap gap-2 md:justify-end">
              {connector.connected ? <button onClick={() => void disconnect(connector)} disabled={!authenticated || busyConnector === connector.id} className="inline-flex items-center gap-1.5 rounded-md border border-rose-800 px-3 py-2 text-xs text-rose-200 hover:border-rose-500 disabled:opacity-50">Disconnect</button> : <button onClick={() => void connect(connector)} disabled={!authenticated || busyConnector === connector.id} className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 px-3 py-2 text-xs text-slate-200 hover:border-amber-400/50 hover:text-amber-200 disabled:opacity-50" title="Requires owner sign-in and Composio configuration">
                <LockKeyhole className="h-3.5 w-3.5" />Connect
              </button>}
              <button onClick={() => void discover(connector)} disabled={!authenticated || !connector.toolsAvailable || busyConnector === connector.id} className="inline-flex items-center gap-1.5 rounded-md bg-cyan-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500" title="Discover tools from configured Composio toolkit">
                <Search className="h-3.5 w-3.5" />Discover tools
              </button>
            </div>
          </article>
        ))}
      </div>

      <div className="grid gap-5 border-t border-slate-800 pt-4 md:grid-cols-2">
        <div>
          <h3 className="flex items-center gap-2 text-xs font-semibold text-slate-200"><Wrench className="h-3.5 w-3.5 text-cyan-300" />Diagnostics</h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">Composio OAuth requires a server API key, per-service auth-config IDs, and APP_URL. MCP transport, research/news, and financial-provider adapters are not active.</p>
        </div>
        <div>
          <h3 className="flex items-center gap-2 text-xs font-semibold text-slate-200"><ExternalLink className="h-3.5 w-3.5 text-cyan-300" />Recent activity</h3>
          {activity.length === 0 ? <p className="mt-2 text-xs leading-relaxed text-slate-400">No connector actions recorded for this session.</p> : (
            <ul className="mt-2 space-y-2">
              {activity.slice(0, 8).map((event) => <li key={event.id} className="flex flex-wrap items-center gap-x-2 text-[11px] text-slate-400"><time>{new Date(event.timestamp).toLocaleTimeString()}</time><span className="font-mono text-slate-200">{event.connectorId}</span><span>{event.action}</span><span className={event.status === 'success' ? 'text-emerald-300' : event.status === 'denied' ? 'text-amber-300' : 'text-rose-300'}>{event.status}</span>{event.detail && <span>{event.detail}</span>}</li>)}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}