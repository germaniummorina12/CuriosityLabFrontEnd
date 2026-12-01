import { addressesApi } from '../api/addresses';
import { loadUserOptions } from './optionLoaders';

// Each run(values, page, size) resolves the backend's paginated envelope
// { total, page, size, addresses } directly. Rows from "by-user" and
// "postal-code" don't include an id (the API doesn't expose one for those
// lookups), so edit/delete actions are hidden for rows without one.
export const addressFilterSpecs = [
  {
    id: 'by-city',
    label: 'Search by city',
    description: 'Addresses whose city matches exactly.',
    params: [{ name: 'city', label: 'City', required: true }],
    resultKey: 'addresses',
    run: (v, page, size) => addressesApi.searchByCity(v.city, page, size),
  },
  {
    id: 'by-street',
    label: 'Search by street',
    description: 'Addresses whose street matches exactly.',
    params: [{ name: 'street', label: 'Street', required: true }],
    resultKey: 'addresses',
    run: (v, page, size) => addressesApi.searchByStreet(v.street, page, size),
  },
  {
    id: 'by-user',
    label: "A user's addresses",
    description: 'Every address recorded for a given user.',
    params: [{ name: 'id', label: 'User', type: 'select', loadOptions: loadUserOptions, required: true }],
    resultKey: 'addresses',
    run: (v, page, size) => addressesApi.getByUserId(v.id, page, size),
  },
  {
    id: 'postal-code',
    label: 'Search by postal code',
    description: 'Addresses matching an exact postal code.',
    params: [{ name: 'postalCode', label: 'Postal code', required: true }],
    resultKey: 'addresses',
    run: (v, page, size) => addressesApi.getByPostalCode(v.postalCode, page, size),
  },
  {
    id: 'date-range',
    label: 'Addresses added in a date range',
    description: 'Addresses created between two dates.',
    params: [
      { name: 'fromDate', label: 'From', type: 'date', required: true },
      { name: 'UntilDate', label: 'Until', type: 'date', required: true },
    ],
    resultKey: 'addresses',
    run: (v, page, size) => addressesApi.getByDateRange(v.fromDate, v.UntilDate, page, size),
  },
];
