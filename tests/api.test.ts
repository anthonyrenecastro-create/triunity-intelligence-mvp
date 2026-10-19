// Regression test for the Vercel 404 on /api/* (2026-10-19): the production
// deploy served only the static Vite build, so /api/health and /api/chat
// returned 404. This exercises the Express app exactly as api/index.ts
// mounts it on Vercel — routes must answer without a standalone server.
import assert from 'node:assert/strict';

// Force the synthetic cognition path so the test is deterministic and offline.
delete process.env.GEMINI_API_KEY;

const { default: app } = await import('../server.js');

const server = app.listen(0);
await new Promise<void>((resolve) => server.on('listening', resolve));
const address = server.address();
const port = typeof address === 'object' && address ? address.port : 0;
assert.ok(port > 0, 'ephemeral port assigned');
const base = `http://127.0.0.1:${port}`;

try {
  const health = await fetch(`${base}/api/health`);
  assert.equal(health.status, 200, 'GET /api/health is 200, not 404');
  const healthJson = (await health.json()) as { status: string };
  assert.equal(healthJson.status, 'online');

  const chat = await fetch(`${base}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt: 'Hello Triunity, are you online?' }),
  });
  assert.equal(chat.status, 200, 'POST /api/chat is 200, not 404');
  const chatJson = (await chat.json()) as { reply: string; usedLiveGemini: boolean };
  assert.equal(typeof chatJson.reply, 'string');
  assert.ok(chatJson.reply.length > 0, 'chat returns a non-empty reply');
  assert.equal(chatJson.usedLiveGemini, false, 'synthetic engine used without a key');

  const bad = await fetch(`${base}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.equal(bad.status, 400, 'missing prompt is a 400');

  console.log('[api.test] all assertions passed');
} finally {
  await new Promise<void>((resolve, reject) =>
    server.close((err) => (err ? reject(err) : resolve())),
  );
}
