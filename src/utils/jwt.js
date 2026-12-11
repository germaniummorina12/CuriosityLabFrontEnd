// Decodes the access token's payload client-side so the app can read the user's
// id/name/email/roles without the login response carrying them directly (it doesn't —
// the API only returns { email, result: { accessToken, refreshToken, ... } }).
// The backend builds these as ASP.NET's long-form ClaimTypes URIs, so we check those
// first and fall back to the short JWT-standard names in case that ever changes.
const CLAIM_KEYS = {
  id: ['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier', 'nameid', 'sub'],
  name: ['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name', 'unique_name', 'name'],
  email: ['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress', 'email'],
  role: ['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/role', 'role', 'roles'],
};

function firstPresent(payload, keys) {
  for (const key of keys) {
    if (payload[key] !== undefined) return payload[key];
  }
  return undefined;
}

export function decodeJwtPayload(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
        .join(''),
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

// Returns { id, name, email, roles } built from whatever claims are present.
// Any field the token doesn't carry comes back as null (or [] for roles) rather
// than throwing, since today's tokens may not carry claims at all yet.
export function getClaimsFromAccessToken(token) {
  const payload = token ? decodeJwtPayload(token) : null;
  if (!payload) {
    return { id: null, name: null, email: null, roles: [] };
  }

  const rawId = firstPresent(payload, CLAIM_KEYS.id);
  const rawRole = firstPresent(payload, CLAIM_KEYS.role);

  return {
    id: rawId !== undefined ? Number(rawId) : null,
    name: firstPresent(payload, CLAIM_KEYS.name) ?? null,
    email: firstPresent(payload, CLAIM_KEYS.email) ?? null,
    roles: rawRole === undefined ? [] : Array.isArray(rawRole) ? rawRole : [rawRole],
  };
}
