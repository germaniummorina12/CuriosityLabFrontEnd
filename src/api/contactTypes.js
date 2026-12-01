import { http } from './client';

export const contactTypesApi = {
  // Paginated server-side (envelope: { total, page, size, contactTypes }); ask for a large page
  // so existing callers keep seeing "everything" rather than a 10-row slice.
  getAll: () => http.get('/contactTypes', { params: { page: 0, size: 1000 } }).then((r) => r.data.contactTypes),
};
