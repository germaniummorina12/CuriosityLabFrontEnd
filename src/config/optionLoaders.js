import { usersApi } from '../api/users';
import { rolesApi } from '../api/roles';
import { contactTypesApi } from '../api/contactTypes';

// Shared dropdown-option loaders for params that used to ask for a raw id.
// Each resolves to [{ value, label }], used by <AsyncSelect>.

export async function loadUserOptions() {
  const { users } = await usersApi.getAll(0, 1000);
  return users.map((u) => ({ value: u.id, label: `${u.name} — #${u.id}` }));
}

export async function loadContactTypeOptions() {
  const types = await contactTypesApi.getAll();
  return types.map((t) => ({ value: t.id, label: t.name }));
}

export async function loadRoleOptions() {
  const roles = await rolesApi.getAll();
  return roles.map((r) => ({ value: r.id, label: r.name }));
}
