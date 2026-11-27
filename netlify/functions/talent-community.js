/**
 * Netlify Function: proxies Join Talent Community submissions to Recruit Portal.
 *
 * Env:
 *   TALENT_API_KEY  (required) — x-api-key for the Recruit Portal API
 *   TALENT_API_URL  (optional) — defaults to UAT endpoint
 */

const DEFAULT_TALENT_API_URL =
  'http://careers.uat.mygranules.com/api/talent-community';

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

  const apiKey = process.env.TALENT_API_KEY || '';
  const target = (process.env.TALENT_API_URL || DEFAULT_TALENT_API_URL).trim();

  if (!apiKey) {
    return {
      statusCode: 500,
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Talent Community API is not configured' }),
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
    const upstream = await fetch(target, {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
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
