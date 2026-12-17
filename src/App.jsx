import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import UsersPage from './pages/users/UsersPage';
import RolesPage from './pages/roles/RolesPage';
import ContactsPage from './pages/contacts/ContactsPage';
import AddressesPage from './pages/addresses/AddressesPage';
import ContactTypesPage from './pages/contactTypes/ContactTypesPage';
import EmailPage from './pages/email/EmailPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ConfirmEmailPage from './pages/auth/ConfirmEmailPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import ProfilePage from './pages/profile/ProfilePage';
import { useAuth } from './context/AuthContext';

function RequireAuth({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}

// Most endpoints now carry [Authorize(Roles = "Admin")] on the API side — a
// signed-in non-admin only has access to their own user-profile/update
// endpoints, so route them to /profile instead of a page that will just 403.
function RequireAdmin({ children }) {
  const { isAdmin } = useAuth();
  return isAdmin ? children : <Navigate to="/profile" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/confirm" element={<ConfirmEmailPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      <Route
        element={
          <RequireAuth>
            <Layout />
          </RequireAuth>
        }
      >
        <Route
          path="/"
          element={
            <RequireAdmin>
              <Dashboard />
            </RequireAdmin>
          }
        />
        <Route path="/profile" element={<ProfilePage />} />
        <Route
          path="/users"
          element={
            <RequireAdmin>
              <UsersPage />
            </RequireAdmin>
          }
        />
        <Route
          path="/roles"
          element={
            <RequireAdmin>
              <RolesPage />
            </RequireAdmin>
          }
        />
        <Route
          path="/contacts"
          element={
            <RequireAdmin>
              <ContactsPage />
            </RequireAdmin>
          }
        />
        <Route
          path="/addresses"
          element={
            <RequireAdmin>
              <AddressesPage />
            </RequireAdmin>
          }
        />
        <Route path="/contact-types" element={<ContactTypesPage />} />
        <Route
          path="/test-email"
          element={
            <RequireAdmin>
              <EmailPage />
            </RequireAdmin>
          }
        />
      </Route>
    </Routes>
  );
}
