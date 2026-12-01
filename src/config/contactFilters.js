import { contactsApi } from '../api/contacts';
import { usersApi } from '../api/users';
import { loadContactTypeOptions, loadUserOptions } from './optionLoaders';

// Each run(values, page, size) resolves the backend's paginated envelope
// { total, page, size, contacts } directly — rows already match the
// Contacts table's columns (id, userName, contactType, value).
export const contactFilterSpecs = [
  {
    id: 'search',
    label: 'Search by value',
    description: 'Finds contacts whose value contains this text.',
    params: [{ name: 'value', label: 'Text', required: true }],
    resultKey: 'contacts',
    run: (v, page, size) => contactsApi.search(v.value, page, size),
  },
  {
    id: 'by-type',
    label: 'Contacts of a type',
    description: 'Every contact of the given type.',
    params: [{ name: 'contactTypeId', label: 'Contact type', type: 'select', loadOptions: loadContactTypeOptions, required: true }],
    resultKey: 'contacts',
    run: (v, page, size) => contactsApi.getByType(v.contactTypeId, page, size),
  },
  {
    id: 'grouped-by-type',
    label: "A user's contacts, grouped",
    description: "One user's contacts, grouped by contact type.",
    params: [{ name: 'userId', label: 'User', type: 'select', loadOptions: loadUserOptions, required: true }],
    resultKey: 'contacts',
    run: async (v, page, size) => {
      const [groups, user] = await Promise.all([contactsApi.getGroupedByType(v.userId), usersApi.getById(v.userId)]);
      const rows = groups.flatMap((g) =>
        g.contacts.map((c) => ({ id: c.id, userName: user.name, contactType: g.contactType, value: c.value })),
      );
      const start = page * size;
      return { total: rows.length, contacts: rows.slice(start, start + size) };
    },
  },
  {
    id: 'date-range',
    label: 'Contacts added in a date range',
    description: 'Contacts created between two dates.',
    params: [
      { name: 'fromDate', label: 'From', type: 'date', required: true },
      { name: 'UntilDate', label: 'Until', type: 'date', required: true },
    ],
    resultKey: 'contacts',
    run: (v, page, size) => contactsApi.getByDateRange(v.fromDate, v.UntilDate, page, size),
  },
];
