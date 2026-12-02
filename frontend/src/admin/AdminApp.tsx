import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, RequireAdmin } from './auth';
import { FeedbackProvider } from './components/Feedback';
import AdminLayout from './AdminLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ResourcePage from './pages/ResourcePage';
import SingletonPage from './pages/SingletonPage';
import Messages from './pages/Messages';
import Account from './pages/Account';
import { PROFILE_FIELDS, PROFILE_MEDIA, RESOURCES, SETTINGS_FIELDS, SETTINGS_MEDIA } from './config';

export default function AdminApp() {
  return (
    <AuthProvider>
      <FeedbackProvider>
        <Routes>
          <Route path="login" element={<Login />} />
          <Route
            element={
              <RequireAdmin>
                <AdminLayout />
              </RequireAdmin>
            }
          >
            <Route path="dashboard" element={<Dashboard />} />
            <Route
              path="profile"
              element={<SingletonPage title="Profile" intro="Nama, headline, deskripsi, foto, dan CV yang tampil di Hero & About." endpoint="/api/admin/profile" fields={PROFILE_FIELDS} media={PROFILE_MEDIA} createMethod="POST" deletable />}
            />
            <Route
              path="settings"
              element={<SingletonPage title="Site Settings" intro="Metadata SEO, footer, dan teks kontak website." endpoint="/api/admin/settings" fields={SETTINGS_FIELDS} media={SETTINGS_MEDIA} createMethod="PUT" />}
            />
            {Object.entries(RESOURCES).map(([key, cfg]) => (
              <Route key={key} path={key} element={<ResourcePage cfg={cfg} />} />
            ))}
            <Route path="messages" element={<Messages />} />
            <Route path="account" element={<Account />} />
            <Route path="*" element={<Navigate to="dashboard" replace />} />
          </Route>
          <Route path="*" element={<Navigate to="login" replace />} />
        </Routes>
      </FeedbackProvider>
    </AuthProvider>
  );
}
