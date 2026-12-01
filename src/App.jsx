import { Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import UsersPage from './pages/users/UsersPage';
import RolesPage from './pages/roles/RolesPage';
import ContactsPage from './pages/contacts/ContactsPage';
import AddressesPage from './pages/addresses/AddressesPage';
import ContactTypesPage from './pages/contactTypes/ContactTypesPage';
import EmailPage from './pages/email/EmailPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/users" element={<UsersPage />} />
        <Route path="/roles" element={<RolesPage />} />
        <Route path="/contacts" element={<ContactsPage />} />
        <Route path="/addresses" element={<AddressesPage />} />
        <Route path="/contact-types" element={<ContactTypesPage />} />
        <Route path="/test-email" element={<EmailPage />} />
      </Route>
    </Routes>
  );
}
