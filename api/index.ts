// Vercel serverless entry point. The whole Express app (all /api/* routes)
// runs as one function; vercel.json rewrites /api/:path* here. Vercel serves
// the Vite build in dist/ as static files, so this function never needs the
// static-file/catch-all middleware from server.ts.
import app from '../server.js';

export default app;
