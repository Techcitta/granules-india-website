/**
 * Netlify Function: proxies Join Talent Community submissions to Recruit Portal.
 *
 * Live site (granulesindia.com) uses TALENT_API_KEY_PROD.
 * Test site and everything else use TALENT_API_KEY (UAT).
 */

import { resolveTalentUpstream } from '../../scripts/talentCommunityUpstream.mjs';

function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin || '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

export async function handler(event) {
  const headers = corsHeaders(event.headers?.origin || event.headers?.Origin);

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  const site = event.headers?.origin || event.headers?.Origin || event.headers?.referer || event.headers?.Referer || '';
  const target = resolveTalentUpstream(process.env, site);

  if (!target.apiKey) {
    const missing = target.tier === 'prod' ? 'TALENT_API_KEY_PROD' : 'TALENT_API_KEY';
    return {
      statusCode: 500,
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: `${missing} is not configured` }),
    };
  }

  const contentType =
    event.headers['content-type'] ||
    event.headers['Content-Type'] ||
    '';

  if (!contentType.toLowerCase().includes('multipart/form-data')) {
    return {
      statusCode: 400,
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Expected multipart/form-data' }),
    };
  }

  const bodyBuffer = event.isBase64Encoded
    ? Buffer.from(event.body || '', 'base64')
    : Buffer.from(event.body || '', 'utf8');

  try {
    const upstream = await fetch(target.url, {
      method: 'POST',
      headers: {
        'x-api-key': target.apiKey,
        'Content-Type': contentType,
      },
      body: bodyBuffer,
    });

    const text = await upstream.text();
    const upstreamType = upstream.headers.get('content-type') || 'application/json';

    return {
      statusCode: upstream.status,
      headers: { ...headers, 'Content-Type': upstreamType },
      body: text,
    };
  } catch (err) {
    console.error('[talent-community] proxy failed:', err);
    return {
      statusCode: 502,
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Talent Community API proxy failed' }),
    };
  }
}
