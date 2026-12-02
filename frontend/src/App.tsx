import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { PortfolioProvider } from './lib/portfolio';
import Home from './pages/Home';
import ProjectDetail from './pages/ProjectDetail';
import NotFound from './pages/NotFound';
import { LoadingState } from './components/States';

// Area admin dimuat terpisah (code splitting) agar website publik tetap ringan.
const AdminApp = lazy(() => import('./admin/AdminApp'));

export default function App() {
  return (
    <Routes>
      <Route
        path="/admin/*"
        element={
          <Suspense fallback={<div className="admin-boot"><LoadingState /></div>}>
            <AdminApp />
          </Suspense>
        }
      />
      <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
      <Route
        path="/"
        element={
          <PortfolioProvider>
            <Home />
          </PortfolioProvider>
        }
      />
      <Route
        path="/projects/:slug"
        element={
          <PortfolioProvider>
            <ProjectDetail />
          </PortfolioProvider>
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
