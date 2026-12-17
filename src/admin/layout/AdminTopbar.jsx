import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronRight,
  ChevronDown,
  ExternalLink,
  Eye,
  Bell,
  ShieldCheck,
  LogOut,
  Inbox,
  Search,
  History,
} from "lucide-react";
import { Button, Dropdown } from "../components/ui";
import { cmsApi } from "../services/cmsApi";

export const AdminTopbar = ({
  currentItem,
  collapsed,
  onToggleCollapse,
  onOpenMobile,
  onOpenSearch,
  user,
  notifications = [],
  onRequestLogout,
}) => {
  const navigate = useNavigate();
  const previewPath = currentItem?.previewPath || "/";

  const initials = (user?.name || user?.username || "AD")
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="za-topbar">
      <div className="za-topbar-left">
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          className="za-mobile-menu-btn"
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
          icon={<Menu size={18} />}
        />

        <Button
          variant="ghost"
          size="sm"
          iconOnly
          className="za-desktop-collapse-btn"
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          icon={collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
        />

        <nav className="za-breadcrumbs" aria-label="Breadcrumb">
          <Link to="/admin" className="za-crumb-link">
            CMS Admin
          </Link>
          <ChevronRight size={14} className="za-crumb-sep" aria-hidden="true" />
          <span className="za-crumb-current">
            {currentItem?.label || "Overview"}
          </span>
        </nav>
      </div>

      <div className="za-topbar-right">
        {onOpenSearch && (
          <button
            type="button"
            className="za-topbar-search-btn"
            onClick={onOpenSearch}
            aria-label="Quick search modules"
          >
            <Search size={14} />
            <span className="za-search-placeholder">Search workspace...</span>
            <kbd className="za-kbd">⌘K</kbd>
          </button>
        )}

        <a
          href={cmsApi.getPublicSiteUrl(previewPath)}
          target="_blank"
          rel="noopener noreferrer"
          className="za-btn za-btn-secondary za-btn-sm"
          title={`Preview ${previewPath} on the public website`}
        >
          <Eye size={14} />
          <span className="za-topbar-visit-label">Preview</span>
        </a>

        <a
          href={cmsApi.getPublicSiteUrl("/")}
          target="_blank"
          rel="noopener noreferrer"
          className="za-btn za-btn-ghost za-btn-sm"
          title="Open Zainussunna Academy website"
        >
          <ExternalLink size={14} />
          <span className="za-topbar-visit-label">Visit Website</span>
        </a>

        <Dropdown
          align="right"
          header={{
            title: "Recent Activity",
            subtitle:
              notifications.length > 0
                ? `${notifications.length} latest CMS event(s)`
                : "No recent CMS events",
          }}
          trigger={({ toggle }) => (
            <button
              type="button"
              className="za-btn za-btn-ghost za-btn-sm za-btn-icon"
              style={{ position: "relative" }}
              onClick={toggle}
              aria-label="Notifications"
            >
              <Bell size={16} />
              {notifications.length > 0 && <span className="za-notif-dot" aria-hidden="true" />}
            </button>
          )}
          items={
            notifications.length > 0
              ? [
                  ...notifications.slice(0, 5).map((n) => ({
                    label: `${n.action}: ${n.resource_label || n.resource_type}`,
                    onClick: () => navigate("/admin/activity"),
                  })),
                  { divider: true },
                  {
                    label: "View Full Activity History",
                    icon: <History size={14} />,
                    onClick: () => navigate("/admin/activity"),
                  },
                ]
              : [
                  {
                    label: "You're all caught up",
                    icon: <Inbox size={14} />,
                    disabled: true,
                  },
                ]
          }
        />

        <Dropdown
          align="right"
          header={{
            title: user?.name || user?.username || "Administrator",
            subtitle: user?.email || user?.role_label || "Super Admin",
          }}
          trigger={({ toggle }) => (
            <button
              type="button"
              className="za-topbar-user-pill"
              onClick={toggle}
              aria-label="Profile menu"
            >
              <span
                className="za-avatar"
                style={{ width: 28, height: 28, fontSize: 11 }}
              >
                {initials}
              </span>
              <div className="za-topbar-user-info">
                <strong>{user?.name || user?.username || "Administrator"}</strong>
                <span>{user?.role_label || "Super Admin"}</span>
              </div>
              <ChevronDown size={13} style={{ color: "var(--za-fg-muted)" }} />
            </button>
          )}
          items={[
            {
              label: "Account Settings",
              icon: <ShieldCheck size={15} />,
              onClick: () => navigate("/admin/account"),
            },
            {
              label: "Activity History",
              icon: <History size={15} />,
              onClick: () => navigate("/admin/activity"),
            },
            { divider: true },
            {
              label: "Sign Out",
              icon: <LogOut size={15} />,
              danger: true,
              onClick: onRequestLogout,
            },
          ]}
        />
      </div>
    </header>
  );
};

export default AdminTopbar;
