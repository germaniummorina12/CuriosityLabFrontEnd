import { NavLink, useNavigate } from 'react-router-dom';
import Button from '../ui/Button';
import { useAuth } from '../../context/AuthContext';

// Most API endpoints are now [Authorize(Roles = "Admin")]-gated, so a non-admin
// session only has somewhere useful to go on the "Account" section below.
const ADMIN_NAV_SECTIONS = [
  {
    label: 'Overview',
    items: [{ to: '/', label: 'Dashboard', end: true }],
  },
  {
    label: 'Registry',
    items: [
      { to: '/users', label: 'Users' },
      { to: '/roles', label: 'Roles' },
      { to: '/contacts', label: 'Contacts' },
      { to: '/addresses', label: 'Addresses' },
      { to: '/contact-types', label: 'Contact types' },
    ],
  },
  {
    label: 'Tools',
    items: [{ to: '/test-email', label: 'Test email' }],
  },
];

const SELF_SERVICE_NAV_SECTIONS = [
  {
    label: 'Account',
    items: [
      { to: '/profile', label: 'My profile', end: true },
      { to: '/contact-types', label: 'Contact types' },
    ],
  },
];

export default function Sidebar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const navSections = isAdmin ? ADMIN_NAV_SECTIONS : SELF_SERVICE_NAV_SECTIONS;

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <nav className="sidebar">
      <div className="sidebar__brand">
        <span className="sidebar__brand-mark" />
        <div>
          <span className="sidebar__brand-name">CuriosityLab</span>
          <span className="sidebar__brand-sub">Data registry</span>
        </div>
      </div>

      {navSections.map((section) => (
        <div className="sidebar__section" key={section.label}>
          <p className="sidebar__section-label">{section.label}</p>
          {section.items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `sidebar__link${isActive ? ' sidebar__link--active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      ))}

      {user && (
        <div className="sidebar__account">
          <span className="sidebar__account-name">{user.name || user.email}</span>
          <div className="sidebar__account-roles">
            {(user.roles ?? []).map((role) => (
              <span className="badge" key={role}>
                {role}
              </span>
            ))}
          </div>
          <Button variant="ghost" onClick={handleLogout} style={{ color: '#cfd6dc', padding: '6px 0' }}>
            Log out
          </Button>
        </div>
      )}
    </nav>
  );
}
