import { http } from './client';

export const authApi = {
  // Returns { id, name, roles, accessToken }.
  login: (email, password) => http.post('/auth/login', { email, password }).then((r) => r.data),
  register: (body) => http.post('/auth/register', body),
  logout: () => http.post('/auth/logout'),
};
