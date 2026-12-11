import { http } from './client';

// The list endpoints below are paginated server-side (envelope: { total, page, size, <key> }).
// We ask for a large page so existing callers keep seeing "everything" rather than a 10-row slice.
const ALL = { page: 0, size: 1000 };

export const contactsApi = {
  // Named "contact-types" by the API, but it actually lists every contact.
  // Paginated server-side: returns the full envelope { total, page, size, contacts }.
  getAll: (page = 0, size = 10) =>
    http.get('/contacts/contact-types', { params: { page, size } }).then((r) => r.data),
  getById: (id) => http.get(`/contacts/read-contact/${id}`).then((r) => r.data),
  // Despite filtering to one userId, the API still wraps the result in a paginated
  // { total, page, size, users } envelope with 0 or 1 entries — unwrap it to the
  // single { id, userName, contacts } object (or null) callers actually want.
  getByUser: (userId) =>
    http.get(`/contacts/by-user/${userId}`, { params: ALL }).then((r) => r.data.users[0] ?? null),

  create: (userId, body) => http.post(`/contacts/create-contact/${userId}`, { userId: Number(userId), ...body }),
  update: (id, body) => http.put(`/contacts/update-contact/${id}`, { id: Number(id), ...body }),
  remove: (id) => http.delete(`/contacts/delete-contact/${id}`),

  bulkAdd: (userId, items) => http.post('/contacts/bulk', { userId: Number(userId), items }),
  bulkUpdate: (userId, items) => http.put('/contacts/bulk', { userId: Number(userId), items }),
  bulkDelete: (ids) => http.delete('/contacts/bulk', { data: { ids } }),
  syncForUser: (userId, contacts) => http.put('/contacts/bulk-add', { userId: Number(userId), contacts }),

  // Paginated server-side: these three return the full envelope { total, page, size, contacts }
  // so callers can page through real result sets (see contactFilters.js).
  getByType: (contactTypeId, page = 0, size = 10) =>
    http.get(`/contacts/by-type/${contactTypeId}`, { params: { page, size } }).then((r) => r.data),
  // Returns { userId, userName } rows — remapped to { id, name } so they drop
  // straight into the Users table/columns as a userFilterSpecs entry.
  getUsersWithoutType: (contactTypeId, page = 0, size = 10) =>
    http.get(`/contacts/users-without-type/${contactTypeId}`, { params: { page, size } }).then((r) => ({
      ...r.data,
      users: r.data.users.map((u) => ({ id: u.userId, name: u.userName })),
    })),
  getByDateRange: (fromDate, UntilDate, page = 0, size = 10) =>
    http.get('/contacts/date-range', { params: { fromDate, UntilDate, page, size } }).then((r) => r.data),
  search: (value, page = 0, size = 10) =>
    http.get(`/contacts/search/${value}`, { params: { page, size } }).then((r) => r.data),
  getGroupedByType: (userId) =>
    http.get(`/contacts/grouped-by-type/${userId}`, { params: ALL }).then((r) => r.data.contactTypes),
};
