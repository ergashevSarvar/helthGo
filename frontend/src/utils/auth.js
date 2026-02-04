export function decodeJwt(token) {
  try {
    const [, payload] = token.split('.');
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  } catch (_) {
    return null;
  }
}

export function getTokenClaims() {
  const token = localStorage.getItem('token');
  if (!token) return null;
  return decodeJwt(token);
}

export function getTokenRoles() {
  const claims = getTokenClaims();
  if (!claims) return [];
  const set = new Set();
  const add = (v) => v && set.add(String(v).toLowerCase().replace(/^role[_-]?/, '').trim());

  // Common claim names
  if (Array.isArray(claims.roles)) claims.roles.forEach(add);
  if (Array.isArray(claims.authorities)) claims.authorities.forEach(add);
  if (typeof claims.scope === 'string') claims.scope.split(' ').forEach(add);
  if (claims.role) add(claims.role);

  return [...set];
}

