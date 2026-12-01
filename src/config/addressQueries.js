import { addressesApi } from '../api/addresses';

// Zero-param reports — rendered directly as tables (see AutoResultTable),
// no "Run" button since there's nothing to input.
export const addressReportSpecs = [
  {
    id: 'users-per-city',
    title: 'Users per city',
    description: 'How many distinct users live in each city.',
    run: () => addressesApi.getUsersPerCity(),
  },
  {
    id: 'address-counts',
    title: 'Address count per user',
    description: 'How many addresses each user has on file.',
    run: () => addressesApi.getUserAddressCounts(),
  },
  {
    id: 'no-address',
    title: 'Users without an address',
    description: 'Users that have no address recorded.',
    run: () => addressesApi.getUsersWithNoAddress(),
  },
  {
    id: 'multiple-addresses',
    title: 'Users with multiple addresses',
    description: 'Users that have more than one address on file.',
    run: () => addressesApi.getUsersWithMultipleAddresses(),
  },
  {
    id: 'common-city',
    title: 'Common-city households',
    description: 'Users with more than one address, and where those addresses are.',
    run: () => addressesApi.getCommonCity(),
  },
];

export const addressQuerySpecs = [];
