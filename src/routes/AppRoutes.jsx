import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import LoginPage from '../pages/LoginPage.jsx';

import ComingSoonPage from '../pages/ComingSoonPage.jsx';

// Pages are loaded on demand so the first screen stays fast.
// Dashboard and Reports are parked as "Coming soon": pages/DashboardPage.jsx and ReportsPage.jsx are kept to switch back on.
const ProjectsPage = lazy(() => import('../pages/ProjectsPage.jsx'));
const ProjectDetailPage = lazy(() => import('../pages/ProjectDetailPage.jsx'));
const AddProjectPage = lazy(() => import('../pages/AddProjectPage.jsx'));
const EditProjectPage = lazy(() => import('../pages/AddProjectPage.jsx').then((m) => ({ default: m.EditProjectPage })));
const ClientsPage = lazy(() => import('../pages/ClientsPage.jsx'));
const ClientDetailPage = lazy(() => import('../pages/ClientDetailPage.jsx'));
const AddClientPage = lazy(() => import('../pages/AddClientPage.jsx'));
const EnquiriesPage = lazy(() => import('../pages/EnquiriesPage.jsx'));
const AddEnquiryPage = lazy(() => import('../pages/AddEnquiryPage.jsx'));
const VendorsPage = lazy(() => import('../pages/VendorsPage.jsx'));
const VendorFormPage = lazy(() => import('../pages/VendorFormPage.jsx'));
const VendorDetailPage = lazy(() => import('../pages/VendorDetailPage.jsx'));
const ServicesPage = lazy(() => import('../pages/ServicesPage.jsx'));
const ServiceFormPage = lazy(() => import('../pages/ServiceFormPage.jsx'));
const ServiceDetailPage = lazy(() => import('../pages/ServiceDetailPage.jsx'));
const QuestionsPage = lazy(() => import('../pages/QuestionsPage.jsx'));
const NotificationsPage = lazy(() => import('../pages/NotificationsPage.jsx'));
const TeamPage = lazy(() => import('../pages/TeamPage.jsx'));
const SettingsPage = lazy(() => import('../pages/SettingsPage.jsx'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage.jsx'));

function PageLoader() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true" aria-label="Loading page">
      <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-200/70" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="app-card h-24 animate-pulse rounded-2xl border" />
        ))}
      </div>
      <div className="app-card h-80 animate-pulse rounded-2xl border" />
    </div>
  );
}

function RequireAuth({ children }) {
  const { user, authReady } = useAuth();
  const location = useLocation();
  if (!authReady) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

const page = (Component) => (
  <Suspense fallback={<PageLoader />}>
    <Component />
  </Suspense>
);

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <RequireAuth>
            <DashboardLayout />
          </RequireAuth>
        }
      >
        <Route index element={<ComingSoonPage title="Dashboard" />} />
        <Route path="projects" element={page(ProjectsPage)} />
        <Route path="projects/new" element={page(AddProjectPage)} />
        <Route path="projects/:projectId" element={page(ProjectDetailPage)} />
        <Route path="projects/:projectId/edit" element={page(EditProjectPage)} />
        <Route path="jobs/*" element={<Navigate to="/projects" replace />} />
        <Route path="clients" element={page(ClientsPage)} />
        <Route path="clients/new" element={page(AddClientPage)} />
        <Route path="clients/:clientId" element={page(ClientDetailPage)} />
        <Route path="enquiries" element={page(EnquiriesPage)} />
        <Route path="enquiries/new" element={page(AddEnquiryPage)} />
        <Route path="vendors" element={page(VendorsPage)} />
        <Route path="vendors/new" element={page(VendorFormPage)} />
        <Route path="vendors/:vendorId" element={page(VendorDetailPage)} />
        <Route path="vendors/:vendorId/edit" element={page(VendorFormPage)} />
        <Route path="vendor-categories" element={<Navigate to="/services" replace />} />
        <Route path="services" element={page(ServicesPage)} />
        <Route path="services/new" element={page(ServiceFormPage)} />
        <Route path="services/:serviceId" element={page(ServiceDetailPage)} />
        <Route path="services/:serviceId/edit" element={page(ServiceFormPage)} />
        <Route path="categories" element={<Navigate to="/services" replace />} />
        <Route path="questions" element={page(QuestionsPage)} />
        <Route path="notifications" element={page(NotificationsPage)} />
        <Route path="team" element={page(TeamPage)} />
        <Route path="reports" element={<ComingSoonPage title="Reports" />} />
        <Route path="settings" element={page(SettingsPage)} />
        <Route path="*" element={page(NotFoundPage)} />
      </Route>
    </Routes>
  );
}
