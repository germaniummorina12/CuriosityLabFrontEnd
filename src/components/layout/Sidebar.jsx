import { NavLink } from 'react-router-dom';

const NAV_SECTIONS = [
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

export default function Sidebar() {
  return (
    <nav className="sidebar">
      <div className="sidebar__brand">
        <span className="sidebar__brand-mark" />
        <div>
          <span className="sidebar__brand-name">CuriosityLab</span>
          <span className="sidebar__brand-sub">Data registry</span>
        </div>
      </div>

      {NAV_SECTIONS.map((section) => (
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
    </nav>
  );
}
