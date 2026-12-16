import React, { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";
import { findNavItemByPath } from "./navigationConfig";
import { useAdminAuth } from "../context/AdminAuthContext";
import { ConfirmDialog, ToastProvider } from "../components/ui";

const SIDEBAR_STORAGE_KEY = "za_admin_sidebar_collapsed";

const AdminShellInner = () => {
  const location = useLocation();
  const { user, logout } = useAdminAuth();

  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const currentItem = findNavItemByPath(location.pathname);

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // ignore storage restrictions
      }
      return next;
    });
  };

  const handleConfirmLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
      setLogoutDialogOpen(false);
    }
  };

  return (
    <div className="za-admin-root">
      <div className="za-shell">
        <AdminSidebar
          collapsed={collapsed}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
          user={user}
          onRequestLogout={() => setLogoutDialogOpen(true)}
        />

        <div
          className={`za-main-wrap ${collapsed ? "is-sidebar-collapsed" : ""}`}
        >
          <AdminTopbar
            currentItem={currentItem}
            collapsed={collapsed}
            onToggleCollapse={toggleCollapse}
            onOpenMobile={() => setMobileOpen(true)}
            user={user}
            onRequestLogout={() => setLogoutDialogOpen(true)}
          />

          <main className="za-content">
            <Outlet />
          </main>
        </div>
      </div>

      <ConfirmDialog
        open={logoutDialogOpen}
        onClose={() => setLogoutDialogOpen(false)}
        onConfirm={handleConfirmLogout}
        title="Sign out of CMS Admin?"
        description="You will need to sign in again to manage Zainussunna Academy website content."
        confirmLabel="Sign Out"
        loading={loggingOut}
      />
    </div>
  );
};

export const AdminLayout = () => (
  <ToastProvider>
    <AdminShellInner />
  </ToastProvider>
);

export default AdminLayout;
