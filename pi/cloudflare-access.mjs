import { createPublicKey, verify } from 'node:crypto';

export const validEmail = value => typeof value === 'string'
  && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export function createAccessVerifier({ issuer, audience, fetchKeys = fetch, now = Date.now }) {
  if (!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer ?? '')
      || !/^[a-f0-9]{64}$/.test(audience ?? '')) {
    throw new Error('Cloudflare-Access-Teamadresse oder App-Audience ist ungültig.');
  }
  let keys = new Map(), expires = 0, lastAttempt = -Infinity, loading;
  async function refresh() {
    const response = await fetchKeys(issuer + '/cdn-cgi/access/certs', {
      redirect: 'error', signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return;
    const payload = await response.json();
    const next = new Map();
    for (const jwk of payload.keys) {
      if (jwk.kty !== 'RSA' || (jwk.alg && jwk.alg !== 'RS256') || typeof jwk.kid !== 'string') continue;
      const key = createPublicKey({ key: jwk, format: 'jwk' });
      if (key.asymmetricKeyDetails.modulusLength >= 2048) next.set(jwk.kid, key);
    }
    if (next.size) {
      keys = next;
      expires = now() + 300_000;
    }
  }
  async function keyFor(id) {
    if (now() < expires && keys.has(id)) return keys.get(id);
    if (!loading && now() - lastAttempt >= 30_000) {
      lastAttempt = now();
      loading = refresh().catch(() => {}).finally(() => { loading = undefined; });
    }
    if (loading) await loading;
    return now() < expires ? keys.get(id) : undefined;
  }
  const decode = field => JSON.parse(Buffer.from(field, 'base64url').toString('utf8'));
  return async assertion => {
    if (typeof assertion !== 'string' || assertion.length > 8192
      || !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(assertion)) return null;
    try {
      const [header, body, signature] = assertion.split('.');
      const { alg, kid } = decode(header);
      const claims = decode(body);
      const validClaims = () => {
        const time = now() / 1000;
        return claims.iss === issuer && claims.type === 'app' && Array.isArray(claims.aud)
          && claims.aud.includes(audience) && Number.isInteger(claims.exp) && time < claims.exp
          && Number.isInteger(claims.nbf) && time >= claims.nbf && typeof claims.sub === 'string'
          && claims.sub.length > 0 && validEmail(claims.email);
      };
      if (alg !== 'RS256' || typeof kid !== 'string' || !validClaims()) return null;
      const key = await keyFor(kid);
      if (!key || !verify('sha256', Buffer.from(header + '.' + body), key, Buffer.from(signature, 'base64url'))) return null;
      return validClaims() ? claims.email.toLowerCase() : null;
    } catch {
      return null;
    }
  };
}

export function accessAccount(verifiedEmail, accessOwner, localOwner) {
  if (!verifiedEmail) return null;
  if (verifiedEmail === accessOwner) return localOwner;
  return verifiedEmail === localOwner ? null : verifiedEmail;
}
