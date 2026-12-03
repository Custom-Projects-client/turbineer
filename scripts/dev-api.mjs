// Local development server for the /api/applications Pages Function (no extra dependencies).
// Runs the real function on http://localhost:8788 with the settings in .dev.vars, so the
// Angular dev server (`npm start`, which proxies /api here) can send real application emails.
// Usage: npm run api   (Node 23.6+ is needed to load the TypeScript function directly)
import http from 'node:http';
import fs from 'node:fs';
import { Readable } from 'node:stream';

const PORT = 8788;
const varsFile = new URL('../.dev.vars', import.meta.url);
if (!fs.existsSync(varsFile)) {
  console.error('Missing .dev.vars. Copy .dev.vars.example to .dev.vars and add your Resend API key.');
  process.exit(1);
}
const env = Object.fromEntries(
  fs.readFileSync(varsFile, 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => /^[A-Z_]+=/.test(line))
    .map((line) => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1)]),
);
// Locally the page is served by `ng serve` (any port, localhost or 127.0.0.1), so accept
// local origins. The deployed site keeps the function's strict same-origin check.
const LOCAL_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

const fn = await import(new URL('../functions/api/applications.ts', import.meta.url).href);

http.createServer(async (req, res) => {
  try {
    if (req.url.split('?')[0] !== '/api/applications') {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      return res.end('{"error":"Not found"}');
    }
    const request = new Request(`http://localhost:${PORT}${req.url}`, {
      method: req.method,
      headers: req.headers,
      body: req.method === 'POST' ? Readable.toWeb(req) : undefined,
      duplex: 'half',
    });
    const origin = req.headers.origin ?? '';
    const requestEnv = LOCAL_ORIGIN.test(origin) && !env.ALLOWED_ORIGINS ? { ...env, ALLOWED_ORIGINS: origin } : env;
    const response = req.method === 'POST' ? await fn.onRequestPost({ request, env: requestEnv }) : fn.onRequest();
    console.log(`${new Date().toLocaleTimeString()}  ${req.method} ${req.url} from ${origin || 'no origin'} → ${response.status}`);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (err) {
    console.error(err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end('{"error":"Local API error"}');
  }
}).listen(PORT, () => console.log(`Application API on http://localhost:${PORT} → emails go to ${env.APPLICATION_TO}`));
