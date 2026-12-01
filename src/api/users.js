import { http } from './client';

export const usersApi = {
  getAll: (page = 0, size = 10) => http.get('/users', { params: { page, size } }).then((r) => r.data),
  getPaginated: (page, size) => http.get(`/users/${page}/${size}`).then((r) => r.data),
  getById: (id) => http.get(`/users/${id}`).then((r) => r.data),
  create: (body) => http.post('/users', body),
  update: (id, body) => http.put(`/users/${id}`, { id: Number(id), ...body }),
  remove: (id) => http.delete(`/users/${id}`),
  bulkDelete: (ids) => http.delete('/users/bulk-delete', { data: ids }),
  restore: (id) => http.put(`/users/restore-user/${id}`, { id: Number(id) }),
  updateAge: (id, age) => http.put(`/users/update-age/${id}`, { id: Number(id), age }),
  setRoles: (userId, roleIds) =>
    http.put(`/users/remove-set-roles/${userId}`, { userId: Number(userId), roleIds }),
  getUserRoles: (id) => http.get(`/users/user-roles/${id}`).then((r) => r.data),
  getUserProfile: (id) => http.get(`/users/user-profile/${id}`).then((r) => r.data),

  // The endpoints below return a paginated envelope: { total, page, size, users }.
  getByAge: (age, page = 0, size = 10) =>
    http.get(`/users/age/${age}`, { params: { page, size } }).then((r) => r.data),
  getAverageAge: () => http.get('/users/average-age').then((r) => r.data),
  getByLengthName: (length, page = 0, size = 10) =>
    http.get(`/users/name-length/${length}`, { params: { page, size } }).then((r) => r.data),
  getByNameOrEmail: (text, page = 0, size = 10) =>
    http.get(`/users/search-name-email/${text}`, { params: { page, size } }).then((r) => r.data),
  getByEmailDomain: (email, page = 0, size = 10) =>
    http.get(`/users/search-email-domain/${email}`, { params: { page, size } }).then((r) => r.data),
  getUserAgeRange: (minAge, maxAge, page = 0, size = 10) =>
    http.get('/users/range-age', { params: { minAge, maxAge, page, size } }).then((r) => r.data),
  getUserDateRange: (fromDate, UntilDate, page = 0, size = 10) =>
    http.get('/users/range-date', { params: { fromDate, UntilDate, page, size } }).then((r) => r.data),
  getUserNoRole: (page = 0, size = 10) =>
    http.get('/users/get-user-no-roles', { params: { page, size } }).then((r) => r.data),
  getUserNoAge: (page = 0, size = 10) =>
    http.get('/users/get-user-no-age', { params: { page, size } }).then((r) => r.data),
  getUserDateSort: (page = 0, size = 10) =>
    http.get('/users/sort-user-by-date', { params: { page, size } }).then((r) => r.data),
  getUserByName: (input, page = 0, size = 10) =>
    http.get(`/users/get-user-by-name/${input}`, { params: { page, size } }).then((r) => r.data),
  getTotalUserRole: () => http.get('/users/get-total-number-of-users-and-roles').then((r) => r.data),
};
