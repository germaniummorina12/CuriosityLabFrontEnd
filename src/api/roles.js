import { http } from './client';

// The list endpoints below are paginated server-side (envelope: { total, page, size, <key> }).
// We ask for a large page so existing callers keep seeing "everything" rather than a 10-row slice.
const ALL = { page: 0, size: 1000 };

export const rolesApi = {
  getAll: () => http.get('/roles', { params: ALL }).then((r) => r.data.roles),
  getById: (id) => http.get(`/roles/${id}`).then((r) => r.data),
  create: (name) => http.post('/roles', { name }),
  update: (id, name) => http.put(`/roles/${id}`, { id: Number(id), name }),
  remove: (id) => http.delete(`/roles/${id}`),

  // Paginated server-side: returns the full envelope { total, page, size, users } so
  // callers can page through real result sets (see userFilters.js — "Users in a role").
  getUsersInRole: (id, page = 0, size = 10) =>
    http.get(`/roles/role-user/${id}`, { params: { page, size } }).then((r) => r.data),
  getUserCountsPerRole: () => http.get('/roles/count-users-roles', { params: ALL }).then((r) => r.data.roles),
  getRolesWithNoUsers: () => http.get('/roles/roles-no-users', { params: ALL }).then((r) => r.data.roles),
  getAgeStatsPerRole: () => http.get('/roles/role-stats-age', { params: ALL }).then((r) => r.data.roles),
  searchByName: (input) => http.get(`/roles/get-role-by-name/${input}`, { params: ALL }).then((r) => r.data.roles),

  assignUserToRole: (roleId, userId) =>
    http.post('/roles/assign-role-user', { roleId: Number(roleId), userId: Number(userId) }),
  removeUserFromRole: (userId, roleId) => http.delete(`/roles/remove-user-role/${userId}/${roleId}`),
};
