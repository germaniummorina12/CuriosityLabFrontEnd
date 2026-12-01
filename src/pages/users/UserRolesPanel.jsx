import { useEffect, useState } from 'react';
import { Field, Input } from '../../components/ui/Field';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Icon from '../../components/ui/Icon';
import Spinner from '../../components/ui/Spinner';
import { usersApi } from '../../api/users';
import { rolesApi } from '../../api/roles';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';

export default function UserRolesPanel({ user, onClose, onSaved }) {
  const toast = useToast();
  const [currentRoles, setCurrentRoles] = useState(null);
  const [search, setSearch] = useState('');
  const [matches, setMatches] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    usersApi
      .getUserRoles(user.id)
      .then((r) => setCurrentRoles(r.roles))
      .catch(() => setCurrentRoles([]));
  }, [user.id]);

  async function runSearch(e) {
    e.preventDefault();
    if (!search.trim()) return;
    setSearching(true);
    try {
      const results = await rolesApi.searchByName(search.trim());
      setMatches(results);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSearching(false);
    }
  }

  function toggle(role) {
    setSelected((prev) =>
      prev.some((r) => r.id === role.id) ? prev.filter((r) => r.id !== role.id) : [...prev, role],
    );
  }

  async function save() {
    setSaving(true);
    setError('');
    try {
      await usersApi.setRoles(user.id, selected.map((r) => r.id));
      toast.success('Roles updated');
      onSaved?.();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="stack">
      <div>
        <p className="field__label" style={{ marginBottom: 6 }}>
          Current roles
        </p>
        {currentRoles === null ? (
          <Spinner label="Loading" />
        ) : currentRoles.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No roles assigned yet.</p>
        ) : (
          <div className="tag-list">
            {currentRoles.map((name) => (
              <Badge key={name}>{name}</Badge>
            ))}
          </div>
        )}
      </div>

      <div className="stack" style={{ borderTop: '1px solid var(--border)', paddingTop: 'var(--space-4)' }}>
        <Field label="Find roles to assign" hint="Search by name, then pick one or more. Saving replaces the full role list above.">
          <form className="cluster" onSubmit={runSearch}>
            <Input
              placeholder="e.g. admin"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Button type="submit" variant="secondary" icon="search" disabled={searching}>
              {searching ? 'Searching…' : 'Search'}
            </Button>
          </form>
        </Field>

        {matches.length > 0 && (
          <div className="tag-list">
            {matches.map((role) => {
              const active = selected.some((r) => r.id === role.id);
              return (
                <button
                  key={role.id}
                  type="button"
                  className={`badge ${active ? 'badge--accent' : ''}`}
                  style={{ cursor: 'pointer', border: 'none' }}
                  onClick={() => toggle(role)}
                >
                  {active && <Icon name="check" size={11} />} {role.name}
                </button>
              );
            })}
          </div>
        )}

        {selected.length > 0 && (
          <div>
            <p className="field__label" style={{ marginBottom: 6 }}>
              New role set to save
            </p>
            <div className="tag-list">
              {selected.map((role) => (
                <span className="chip" key={role.id}>
                  {role.name}
                  <button type="button" onClick={() => toggle(role)} aria-label={`Remove ${role.name}`}>
                    <Icon name="close" size={11} />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {error && <p className="form-error">{error}</p>}

      <div className="form-actions">
        <Button variant="secondary" onClick={onClose} disabled={saving}>
          Close
        </Button>
        <Button variant="primary" onClick={save} disabled={saving || selected.length === 0}>
          {saving ? 'Saving…' : 'Save role set'}
        </Button>
      </div>
    </div>
  );
}
