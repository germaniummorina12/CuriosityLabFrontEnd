import { usersApi } from '../api/users';
import { rolesApi } from '../api/roles';
import { contactsApi } from '../api/contacts';
import { addressesApi } from '../api/addresses';
import { loadRoleOptions, loadContactTypeOptions } from './optionLoaders';

// Each run(values, page, size) resolves the backend's paginated envelope
// { total, page, size, users } directly — users already carry real
// addresses/contacts/userRoles, matching the Users table's columns.
export const userFilterSpecs = [
  {
    id: 'no-role',
    label: 'Users without a role',
    description: 'Users that have not been assigned to any role.',
    params: [],
    resultKey: 'users',
    run: (v, page, size) => usersApi.getUserNoRole(page, size),
  },
  {
    id: 'in-role',
    label: 'Users in a role',
    description: 'All users holding a given role.',
    params: [{ name: 'id', label: 'Role', type: 'select', loadOptions: loadRoleOptions, required: true }],
    resultKey: 'users',
    run: (v, page, size) => rolesApi.getUsersInRole(v.id, page, size),
  },
  {
    id: 'no-contact-type',
    label: 'Users missing a contact type',
    description: 'Users who have no contact of the given type.',
    params: [{ name: 'contactTypeId', label: 'Contact type', type: 'select', loadOptions: loadContactTypeOptions, required: true }],
    resultKey: 'users',
    run: (v, page, size) => contactsApi.getUsersWithoutType(v.contactTypeId, page, size),
  },
  {
    id: 'specific-city',
    label: 'Users in a specific city',
    description: "Users whose address city matches exactly.",
    params: [{ name: 'city', label: 'City', required: true }],
    resultKey: 'users',
    run: (v, page, size) => addressesApi.getUsersInSpecificCity(v.city, page, size),
  },
  {
    id: 'no-age',
    label: 'Users without an age',
    description: 'Users whose age was never recorded.',
    params: [],
    resultKey: 'users',
    run: (v, page, size) => usersApi.getUserNoAge(page, size),
  },
  {
    id: 'date-sort',
    label: 'Sort by join date',
    description: 'Every user, sorted by when they were created.',
    params: [],
    resultKey: 'users',
    run: (v, page, size) => usersApi.getUserDateSort(page, size),
  },
  {
    id: 'by-age',
    label: 'Users of a given age',
    description: 'Every user that is exactly this age.',
    params: [{ name: 'age', label: 'Age', type: 'number', required: true }],
    resultKey: 'users',
    run: (v, page, size) => usersApi.getByAge(v.age, page, size),
  },
  {
    id: 'age-range',
    label: 'Users in an age range',
    description: 'Users whose age falls between two bounds.',
    params: [
      { name: 'minAge', label: 'Min age', type: 'number', required: true },
      { name: 'maxAge', label: 'Max age', type: 'number', required: true },
    ],
    resultKey: 'users',
    run: (v, page, size) => usersApi.getUserAgeRange(v.minAge, v.maxAge, page, size),
  },
  {
    id: 'date-range',
    label: 'Users joined in a date range',
    description: 'Users created between two dates.',
    params: [
      { name: 'fromDate', label: 'From', type: 'date', required: true },
      { name: 'UntilDate', label: 'Until', type: 'date', required: true },
    ],
    resultKey: 'users',
    run: (v, page, size) => usersApi.getUserDateRange(v.fromDate, v.UntilDate, page, size),
  },
  {
    id: 'name-length',
    label: 'Users by name length',
    description: 'Users whose name is at least this many characters.',
    params: [{ name: 'length', label: 'Length', type: 'number', required: true }],
    resultKey: 'users',
    run: (v, page, size) => usersApi.getByLengthName(v.length, page, size),
  },
  {
    id: 'name-or-email',
    label: 'Search name or email',
    description: 'Users whose name or email contains this text.',
    params: [{ name: 'text', label: 'Text', required: true }],
    resultKey: 'users',
    run: (v, page, size) => usersApi.getByNameOrEmail(v.text, page, size),
  },
  {
    id: 'by-name',
    label: 'Search by name',
    description: 'Users whose name contains this text.',
    params: [{ name: 'input', label: 'Name', required: true }],
    resultKey: 'users',
    run: (v, page, size) => usersApi.getUserByName(v.input, page, size),
  },
  {
    id: 'email-domain',
    label: 'Search by email domain',
    description: 'Users whose email matches this domain, e.g. gmail.com.',
    params: [{ name: 'email', label: 'Domain', required: true }],
    resultKey: 'users',
    run: (v, page, size) => usersApi.getByEmailDomain(v.email, page, size),
  },
];
