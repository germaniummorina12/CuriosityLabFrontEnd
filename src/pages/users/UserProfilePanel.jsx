import { useEffect, useState } from 'react';
import Spinner from '../../components/ui/Spinner';
import Badge from '../../components/ui/Badge';
import { usersApi } from '../../api/users';

export default function UserProfilePanel({ userId }) {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    usersApi
      .getUserProfile(userId)
      .then(setProfile)
      .catch(() => setError('Could not load this profile.'));
  }, [userId]);

  if (error) return <p className="form-error">{error}</p>;
  if (!profile) return <Spinner label="Loading profile" />;

  return (
    <div className="stack">
      <dl className="detail-grid">
        <div>
          <dt>Id</dt>
          <dd className="mono">{profile.id}</dd>
        </div>
        <div>
          <dt>Name</dt>
          <dd>{profile.name}</dd>
        </div>
        <div>
          <dt>Age</dt>
          <dd>{profile.age ?? '—'}</dd>
        </div>
      </dl>

      <div>
        <p className="field__label" style={{ marginBottom: 6 }}>
          Roles
        </p>
        {profile.userRoles.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>None assigned.</p>
        ) : (
          <div className="tag-list">
            {profile.userRoles.map((r) => (
              <Badge key={r.name}>{r.name}</Badge>
            ))}
          </div>
        )}
      </div>

      <div>
        <p className="field__label" style={{ marginBottom: 6 }}>
          Contacts
        </p>
        {profile.contacts.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>None recorded.</p>
        ) : (
          <table className="table table--dense">
            <tbody>
              {profile.contacts.map((c, i) => (
                <tr key={i}>
                  <td>{c.contactType}</td>
                  <td className="mono">{c.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div>
        <p className="field__label" style={{ marginBottom: 6 }}>
          Addresses
        </p>
        {profile.addresses.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>None recorded.</p>
        ) : (
          <table className="table table--dense">
            <tbody>
              {profile.addresses.map((a, i) => (
                <tr key={i}>
                  <td>{a.city}</td>
                  <td>{a.street}</td>
                  <td className="mono">{a.postalcode}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
