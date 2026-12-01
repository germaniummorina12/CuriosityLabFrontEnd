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

// The role list endpoint only returns names (no id), and there's no "list all
// roles with ids" endpoint — only a by-name search that does include one.
// So we fetch the names, then resolve each to its id via an exact-name search.
export async function loadRoleOptions() {
  const names = await rolesApi.getAll();
  const resolved = await Promise.all(
    names.map(async (r) => {
      const matches = await rolesApi.searchByName(r.name);
      const exact = matches.find((m) => m.name === r.name) ?? matches[0];
      return exact ? { value: exact.id, label: r.name } : null;
    }),
  );
  return resolved.filter(Boolean);
}
