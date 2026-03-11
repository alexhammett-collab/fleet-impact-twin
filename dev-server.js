/**
 * Local dev server that wraps Vercel serverless functions for easy testing.
 * Run: node dev-server.js (starts on port 3001)
 * Then: npm run dev (Vite on port 5173 with proxy to 3001)
 */
const http = require('http');
const url = require('url');

// Import serverless functions
const fleetHandler = require('./api/fleet');
const failureModesHandler = require('./api/failure-modes');
const scenariosHandler = require('./api/scenarios');
const scenarioByIdHandler = require('./api/scenarios/[id]');
const impactMapHandler = require('./api/impact-map/[scenarioId]');
const simulateHandler = require('./api/simulate');

const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url, true);
  const path = parsed.pathname;

  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(200); res.end(); return; }

  // Add json helper to res
  const origEnd = res.end.bind(res);
  res.json = (data) => {
    res.setHeader('Content-Type', 'application/json');
    origEnd(JSON.stringify(data));
  };
  res.status = (code) => { res.statusCode = code; return res; };

  // Parse body for POST
  if (req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try { req.body = JSON.parse(body); } catch { req.body = {}; }
      route(path, parsed.query, req, res);
    });
  } else {
    req.body = {};
    route(path, parsed.query, req, res);
  }
});

function route(path, query, req, res) {
  req.query = query;

  if (path === '/api/fleet') return fleetHandler(req, res);
  if (path === '/api/failure-modes') return failureModesHandler(req, res);
  if (path === '/api/scenarios' && !path.includes('/api/scenarios/')) return scenariosHandler(req, res);

  const scenarioMatch = path.match(/^\/api\/scenarios\/(.+)$/);
  if (scenarioMatch) {
    req.query = { ...query, id: scenarioMatch[1] };
    return scenarioByIdHandler(req, res);
  }

  const impactMatch = path.match(/^\/api\/impact-map\/(.+)$/);
  if (impactMatch) {
    req.query = { ...query, scenarioId: impactMatch[1] };
    return impactMapHandler(req, res);
  }

  if (path === '/api/simulate') return simulateHandler(req, res);

  res.statusCode = 404;
  res.end(JSON.stringify({ error: 'Not found' }));
}

const PORT = 3001;
server.listen(PORT, () => console.log(`API dev server running on port ${PORT}`));
