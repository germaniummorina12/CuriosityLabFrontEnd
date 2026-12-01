import { http } from './client';

// The list endpoints below are paginated server-side (envelope: { total, page, size, <key> }).
// We ask for a large page so existing callers keep seeing "everything" rather than a 10-row slice.
const ALL = { page: 0, size: 1000 };

// Note: the API's create/update routes take a path segment (`{id}`) that
// the Add command does not actually bind (it reads userId from the body).
// We still send a meaningful value in the path to keep the URL sane.
export const addressesApi = {
  create: (userId, body) => http.post(`/addresses/${userId}`, { userId: Number(userId), ...body }),
  update: (id, body) => http.put(`/addresses/${id}`, { id: Number(id), ...body }),
  remove: (id) => http.delete(`/addresses/${id}`),
  restore: (id) => http.put(`/addresses/restore-address/${id}`, { id: Number(id) }),

  // Paginated server-side: these five return the full envelope { total, page, size, addresses }
  // so callers can page through real result sets (see addressFilters.js).
  getByUserId: (id, page = 0, size = 10) => http.get(`/addresses/${id}`, { params: { page, size } }).then((r) => r.data),
  getByPostalCode: (postalCode, page = 0, size = 10) =>
    http.get(`/addresses/get-addresses-by-postalCode/${postalCode}`, { params: { page, size } }).then((r) => r.data),
  searchByStreet: (street, page = 0, size = 10) =>
    http.get(`/addresses/search-street/${street}`, { params: { page, size } }).then((r) => r.data),
  searchByCity: (city, page = 0, size = 10) =>
    http.get(`/addresses/search-city/${city}`, { params: { page, size } }).then((r) => r.data),
  getByDateRange: (fromDate, UntilDate, page = 0, size = 10) =>
    http.get('/addresses/range-date', { params: { fromDate, UntilDate, page, size } }).then((r) => r.data),

  // The rest report on a different entity (users/cities, not addresses) and stay as one-off lookups.
  getUsersPerCity: () => http.get('/addresses/get-users-per-city', { params: ALL }).then((r) => r.data.cities),
  getUserAddressCounts: () => http.get('/addresses/get-user-addresses', { params: ALL }).then((r) => r.data.users),
  getUsersWithNoAddress: () => http.get('/addresses/get-user-no-Address', { params: ALL }).then((r) => r.data.users),
  getUsersWithMultipleAddresses: () =>
    http.get('/addresses/get-user-with-Addresses', { params: ALL }).then((r) => r.data.users),
  getCommonCity: () => http.get('/addresses/common-city', { params: ALL }).then((r) => r.data.users),
  // Returns { userId, userName, age, addresses } rows — remapped to { id, name, age, addresses }
  // so they drop straight into the Users table as a userFilterSpecs entry.
  getUsersInSpecificCity: (city, page = 0, size = 10) =>
    http.get(`/addresses/get-user-specific-city/${city}`, { params: { page, size } }).then((r) => ({
      ...r.data,
      users: r.data.users.map((u) => ({ id: u.userId, name: u.userName, age: u.age, addresses: u.addresses })),
    })),
};
