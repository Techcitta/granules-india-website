/**
 * Picks the Recruit Portal target for one incoming site.
 *
 * Same code is deployed for test and production. The website that called
 * the proxy decides the upstream — keys stay in server env, never in git.
 *
 *   granulesindia.com / www.granulesindia.com → production
 *   everything else (test site, localhost, missing Origin) → UAT
 *
 * Env:
 *   TALENT_API_KEY / TALENT_API_URL           UAT (URL defaults to UAT)
 *   TALENT_API_KEY_PROD / TALENT_API_URL_PROD production (URL defaults to prod)
 */

export const UAT_TALENT_API_URL =
  'http://careers.uat.mygranules.com/api/talent-community';

export const PROD_TALENT_API_URL =
  'https://careers.mygranules.com/api/talent-community';

const PROD_HOSTS = new Set(['granulesindia.com', 'www.granulesindia.com']);

export function talentTierFromSite(siteUrl) {
  if (!siteUrl) return 'uat';
  try {
    const host = new URL(siteUrl).hostname.toLowerCase();
    return PROD_HOSTS.has(host) ? 'prod' : 'uat';
  } catch {
    return 'uat';
  }
}

export function resolveTalentUpstream(env = process.env, siteUrl = '') {
  const tier = talentTierFromSite(siteUrl);
  if (tier === 'prod') {
    return {
      tier,
      url: (env.TALENT_API_URL_PROD || PROD_TALENT_API_URL).trim(),
      apiKey: (env.TALENT_API_KEY_PROD || '').trim(),
    };
  }

  return {
    tier,
    url: (env.TALENT_API_URL || env.TALENT_API_URL_UAT || UAT_TALENT_API_URL).trim(),
    apiKey: (env.TALENT_API_KEY || env.TALENT_API_KEY_UAT || '').trim(),
  };
}
