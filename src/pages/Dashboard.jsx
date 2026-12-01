import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader';
import StatTile from '../components/ui/StatTile';
import Spinner from '../components/ui/Spinner';
import { usersApi } from '../api/users';
import { contactsApi } from '../api/contacts';
import { contactTypesApi } from '../api/contactTypes';

const SECTIONS = [
  { to: '/users', title: 'Users', description: 'Create, edit and look up registered users, their ages and roles.' },
  { to: '/roles', title: 'Roles', description: 'Manage roles and see who holds each one.' },
  { to: '/contacts', title: 'Contacts', description: 'Emails, phone and fax numbers linked to each user.' },
  { to: '/addresses', title: 'Addresses', description: 'Postal addresses linked to each user.' },
  { to: '/contact-types', title: 'Contact types', description: 'The fixed list of contact kinds the API recognizes.' },
  { to: '/test-email', title: 'Test email', description: 'Send a test email with an attachment through the API.' },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      usersApi.getTotalUserRole(),
      usersApi.getAverageAge(),
      contactsApi.getAll(),
      contactTypesApi.getAll(),
    ]).then(([totals, avgAge, contacts, contactTypes]) => {
      if (!active) return;
      setStats({
        users: totals.status === 'fulfilled' ? totals.value.users : null,
        roles: totals.status === 'fulfilled' ? totals.value.roles : null,
        avgAge: avgAge.status === 'fulfilled' ? avgAge.value.avgAge : null,
        contacts: contacts.status === 'fulfilled' ? contacts.value.total : null,
        contactTypes: contactTypes.status === 'fulfilled' ? contactTypes.value.length : null,
      });
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="page">
      <PageHeader
        title="Dashboard"
        description="A quick read on what's in the registry, and the way into every resource the API manages."
      />

      {loading ? (
        <Spinner label="Loading overview" />
      ) : (
        <div className="stat-grid">
          <StatTile label="Users" value={stats.users ?? '—'} />
          <StatTile label="Roles" value={stats.roles ?? '—'} />
          <StatTile label="Average age" value={stats.avgAge != null ? stats.avgAge.toFixed(1) : '—'} />
          <StatTile label="Contacts" value={stats.contacts ?? '—'} />
          <StatTile label="Contact types" value={stats.contactTypes ?? '—'} />
        </div>
      )}

      <div className="stack">
        <h2 className="section-title">Sections</h2>
        <div className="form-grid">
          {SECTIONS.map((s) => (
            <Link key={s.to} to={s.to} className="card" style={{ textDecoration: 'none' }}>
              <h3 style={{ marginBottom: 6 }}>{s.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{s.description}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
