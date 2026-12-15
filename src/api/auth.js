import { http } from './client';
import { getClaimsFromAccessToken } from '../utils/jwt';

export const authApi = {
  // The API returns { email, result: { accessToken, refreshToken, accessTokenExpirationInMinutes, schema } } —
  // it does not include id/name/roles directly, so we decode them from the access token's claims instead.
  // Returns { id, name, email, roles, accessToken, refreshToken, accessTokenExpirationInMinutes }.
  login: (email, password, captchaToken) =>
    http.post('/auth/login', { email, password, captchaToken }).then((r) => {
      const { accessToken, refreshToken, accessTokenExpirationInMinutes } = r.data.result;
      const claims = getClaimsFromAccessToken(accessToken);
      return {
        ...claims,
        email: claims.email ?? r.data.email,
        accessToken,
        refreshToken,
        accessTokenExpirationInMinutes,
      };
    }),
  register: (body) => http.post('/auth/register', body),
  logout: () => http.post('/auth/logout'),
};
