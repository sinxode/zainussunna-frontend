import React, { useEffect, useMemo, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";
import { ALL_ADMIN_NAV_ITEMS, findNavItemByPath } from "./navigationConfig";
import { useAdminAuth } from "../context/AdminAuthContext";
import { cmsApi } from "../services/cmsApi";
import {
  ConfirmDialog,
  Dialog,
  SearchInput,
  ToastProvider,
} from "../components/ui";

const SIDEBAR_STORAGE_KEY = "za_admin_sidebar_collapsed";

const AdminShellInner = () => {
  const location = useLocation();
  const navigate = useNavigate();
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
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [shellCounts, setShellCounts] = useState({});
  const [notifications, setNotifications] = useState([]);

  const currentItem = findNavItemByPath(location.pathname);

  useEffect(() => {
    let mounted = true;
    cmsApi
      .getOverview()
      .then((res) => {
        if (!mounted) return;
        setShellCounts(res?.counts || {});
        setNotifications(res?.recent_activity || []);
      })
      .catch(() => {
        // fail gracefully without disrupting shell
      });
    return () => {
      mounted = false;
    };
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredNavItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ALL_ADMIN_NAV_ITEMS;
    return ALL_ADMIN_NAV_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        (item.description || "").toLowerCase().includes(q)
    );
  }, [searchQuery]);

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
          counts={shellCounts}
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
            onOpenSearch={() => {
              setSearchQuery("");
              setSearchOpen(true);
            }}
            user={user}
            notifications={notifications}
            onRequestLogout={() => setLogoutDialogOpen(true)}
          />

          <main className="za-content">
            <Outlet />
          </main>
        </div>
      </div>

      <Dialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Quick Workspace Jump"
        description="Navigate directly to any Zainussunna Academy CMS module."
      >
        <div className="za-form-stack">
          <SearchInput
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter modules (e.g. Pages, Faculty, SEO, Media)..."
            autoFocus
          />
          <div className="za-cmd-list">
            {filteredNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className="za-cmd-item"
                  onClick={() => {
                    navigate(item.path);
                    setSearchOpen(false);
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                    <span className="za-stat-icon" style={{ width: 32, height: 32 }}>
                      <Icon size={15} />
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--za-fg)" }}>
                        {item.label}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--za-fg-secondary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {item.description}
                      </div>
                    </div>
                  </div>
                  <ArrowRight size={14} style={{ color: "var(--za-fg-muted)", flexShrink: 0 }} />
                </button>
              );
            })}
            {filteredNavItems.length === 0 && (
              <div style={{ padding: 18, textAlign: "center", fontSize: 13, color: "var(--za-fg-muted)" }}>
                No matching CMS modules found.
              </div>
            )}
          </div>
        </div>
      </Dialog>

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
