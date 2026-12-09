#!/usr/bin/env node
/**
 * EC2 Talent Community proxy — run on the chatbot server (same host behind
 * https://d33jq5pa6sscaw.cloudfront.net).
 *
 * Env:
 *   TALENT_API_KEY       UAT x-api-key (test.granulesindia.com, localhost)
 *   TALENT_API_URL       optional UAT override
 *   TALENT_API_KEY_PROD  production x-api-key (granulesindia.com only)
 *   TALENT_API_URL_PROD  optional production override
 *   PORT                 optional — default 8787
 *   CORS_ORIGINS         optional — comma-separated; default Granules + localhost
 *
 * Example (PM2):
 *   TALENT_API_KEY=... TALENT_API_KEY_PROD=... pm2 start scripts/ec2-talent-community-proxy.mjs --name talent-proxy
 *
 * Nginx / CloudFront should route:
 *   /api/talent-community  →  http://127.0.0.1:8787/api/talent-community
 *
 * Give Granules this server's Elastic IP for allowlisting:
 *   curl -s https://ifconfig.me
 */

import http from 'node:http';
import { resolveTalentUpstream } from './talentCommunityUpstream.mjs';

const PORT = Number(process.env.PORT || 8787);

const DEFAULT_ORIGINS = [
  'https://www.granulesindia.com',
  'https://granulesindia.com',
  'https://test.granulesindia.com',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];

const ALLOWED_ORIGINS = new Set(
  (process.env.CORS_ORIGINS || DEFAULT_ORIGINS.join(','))
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
);

function corsHeaders(origin) {
  const allow = origin && ALLOWED_ORIGINS.has(origin) ? origin : [...ALLOWED_ORIGINS][0];
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function sendJson(res, status, payload, origin) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    ...corsHeaders(origin),
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
}

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin || '';
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'OPTIONS' && url.pathname === '/api/talent-community') {
    res.writeHead(204, corsHeaders(origin));
    res.end();
    return;
  }

  if (req.method !== 'POST' || url.pathname !== '/api/talent-community') {
    sendJson(res, 404, { error: 'Not found' }, origin);
    return;
  }

  const site = origin || req.headers.referer || '';
  const target = resolveTalentUpstream(process.env, site);

  if (!target.apiKey) {
    const missing = target.tier === 'prod' ? 'TALENT_API_KEY_PROD' : 'TALENT_API_KEY';
    sendJson(res, 500, { error: `${missing} is not configured on the proxy` }, origin);
    return;
  }

  const contentType = req.headers['content-type'] || '';
  if (!contentType.toLowerCase().includes('multipart/form-data')) {
    sendJson(res, 400, { error: 'Expected multipart/form-data' }, origin);
    return;
  }

  try {
    const body = await readBody(req);
    const upstream = await fetch(target.url, {
      method: 'POST',
      headers: {
        'x-api-key': target.apiKey,
        'Content-Type': contentType,
        Accept: 'application/json',
      },
      body,
    });

    const text = await upstream.text();
    const upstreamType = upstream.headers.get('content-type') || 'application/json';
    res.writeHead(upstream.status, {
      ...corsHeaders(origin),
      'Content-Type': upstreamType,
    });
    res.end(text);
  } catch (err) {
    console.error('[talent-proxy] upstream failed:', err);
    sendJson(res, 502, { error: 'Talent Community API proxy failed' }, origin);
  }
});

server.listen(PORT, '0.0.0.0', () => {
  const uat = resolveTalentUpstream(process.env, 'https://test.granulesindia.com');
  const prod = resolveTalentUpstream(process.env, 'https://www.granulesindia.com');
  console.log(`[talent-proxy] listening on http://0.0.0.0:${PORT}/api/talent-community`);
  console.log(`[talent-proxy] uat=${uat.url} key=${uat.apiKey ? 'set' : 'MISSING'}`);
  console.log(`[talent-proxy] prod=${prod.url} key=${prod.apiKey ? 'set' : 'MISSING'}`);
});
