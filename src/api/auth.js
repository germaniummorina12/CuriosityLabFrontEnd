import { http } from './client';
import { getClaimsFromAccessToken } from '../utils/jwt';

// Shared by every endpoint that hands back a GenerateToken.Response
// ({ accessToken, refreshToken, accessTokenExpirationInMinutes, schema }) — the login
// response wraps it in `result`, the 2FA/recovery-code endpoints return it directly.
// It doesn't include id/name/roles, so we decode those from the access token's claims.
function buildSession(tokenResult, fallbackEmail) {
  const { accessToken, refreshToken, accessTokenExpirationInMinutes } = tokenResult;
  const claims = getClaimsFromAccessToken(accessToken);
  return {
    ...claims,
    email: claims.email ?? fallbackEmail,
    accessToken,
    refreshToken,
    accessTokenExpirationInMinutes,
  };
}

export const authApi = {
  // The API returns { email, isTwoFactor, result }. When the account has 2FA enabled,
  // result is null and the password alone isn't enough — the caller must follow up with
  // loginWith2Fa or loginWithRecoveryCode to actually get a session.
  login: (email, password, captchaToken) =>
    http.post('/auth/login', { email, password, captchaToken }).then((r) => {
      if (r.data.isTwoFactor) {
        return { twoFactorRequired: true, email: r.data.email };
      }
      return buildSession(r.data.result, r.data.email);
    }),

  loginWith2Fa: (email, code) =>
    http.post('/auth/loginwith2fa', { email, code }).then((r) => buildSession(r.data, email)),

  loginWithRecoveryCode: (email, recoveryCode) =>
    http.post('/auth/loginwithrecoverycode', { email, recoveryCode }).then((r) => buildSession(r.data, email)),

  register: (body) => http.post('/auth/register', body),
  logout: () => http.post('/auth/logout'),

  // The confirmation/reset-password emails link to {origin}/confirm?email=&token=
  // and {origin}/reset-password?email=&token= (see ApplicationEndPoints in the API's
  // appsettings), so these take the query-string values straight through.
  confirmEmail: (email, token) => http.post('/auth/confirmemail', { email, token }),
  forgotPassword: (email) => http.post('/auth/forgotpassword', { email }),
  resetPassword: (email, token, password) => http.post('/auth/resetpassword', { email, token, password }),

  // Authenticator (TOTP) setup/management — all require an existing session.
  getTwoFactorStatus: () => http.get('/auth/2fa-status').then((r) => r.data),
  enable2Fa: () => http.post('/auth/enable2fa').then((r) => r.data),
  verify2Fa: (code) => http.post('/auth/verify2fa', { code }).then((r) => r.data),
  disable2Fa: () => http.post('/auth/disable2fa').then((r) => r.data),
  regenerateRecoveryCodes: () => http.post('/auth/regeneraterecoverycodes').then((r) => r.data),
};
