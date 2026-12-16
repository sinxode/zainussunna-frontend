import React from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import "./styles/admin.scss";
import { AdminAuthProvider, useAdminAuth } from "./context/AdminAuthContext";
import AdminLayout from "./layout/AdminLayout";
import AdminLogin from "./pages/AdminLogin";
import AdminOverviewPage from "./pages/AdminOverviewPage";
import AdminHomepagePage from "./pages/AdminHomepagePage";
import AdminPagesPage from "./pages/AdminPagesPage";
import AdminProgramsPage from "./pages/AdminProgramsPage";
import AdminFacultyPage from "./pages/AdminFacultyPage";
import AdminAchievementsPage from "./pages/AdminAchievementsPage";
import AdminGalleryPage from "./pages/AdminGalleryPage";
import AdminEventsPage from "./pages/AdminEventsPage";
import AdminNavigationPage from "./pages/AdminNavigationPage";
import AdminMediaPage from "./pages/AdminMediaPage";
import AdminSeoPage from "./pages/AdminSeoPage";
import AdminSettingsPage from "./pages/AdminSettingsPage";
import AdminActivityPage from "./pages/AdminActivityPage";
import AdminAccountPage from "./pages/AdminAccountPage";
import { LoadingSpinner } from "./components/ui";

const AdminProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAdminAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div
        className="za-admin-root"
        style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}
      >
        <LoadingSpinner label="Verifying administrator session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return children;
};

export const AdminRouter = () => {
  return (
    <AdminAuthProvider>
      <Routes>
        <Route path="login" element={<AdminLogin />} />

        <Route
          element={
            <AdminProtectedRoute>
              <AdminLayout />
            </AdminProtectedRoute>
          }
        >
          <Route index element={<AdminOverviewPage />} />
          <Route path="homepage" element={<AdminHomepagePage />} />
          <Route path="pages" element={<AdminPagesPage />} />
          <Route path="programs" element={<AdminProgramsPage />} />
          <Route path="faculty" element={<AdminFacultyPage />} />
          <Route path="achievements" element={<AdminAchievementsPage />} />
          <Route path="gallery" element={<AdminGalleryPage />} />
          <Route path="events" element={<AdminEventsPage />} />
          <Route path="navigation" element={<AdminNavigationPage />} />
          <Route path="media" element={<AdminMediaPage />} />
          <Route path="seo" element={<AdminSeoPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
          <Route path="activity" element={<AdminActivityPage />} />
          <Route path="account" element={<AdminAccountPage />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </AdminAuthProvider>
  );
};

export default AdminRouter;
