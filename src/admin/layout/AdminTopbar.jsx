import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronRight,
  ExternalLink,
  Eye,
  Bell,
  ShieldCheck,
  LogOut,
  Inbox,
} from "lucide-react";
import { Button, Dropdown } from "../components/ui";

export const AdminTopbar = ({
  currentItem,
  collapsed,
  onToggleCollapse,
  onOpenMobile,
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
        <a
          href={previewPath}
          target="_blank"
          rel="noopener noreferrer"
          className="za-btn za-btn-secondary za-btn-sm"
          title={`Preview ${previewPath} on the public website`}
        >
          <Eye size={14} />
          <span className="za-topbar-visit-label">Preview</span>
        </a>

        <a
          href="/"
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
            title: "Notifications",
            subtitle:
              notifications.length > 0
                ? `${notifications.length} recent update(s)`
                : "No unread notifications",
          }}
          trigger={({ toggle }) => (
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              onClick={toggle}
              aria-label="Notifications"
              icon={<Bell size={16} />}
            />
          )}
          items={
            notifications.length > 0
              ? notifications.map((n) => ({
                  label: n.title,
                  onClick: () => n.path && navigate(n.path),
                }))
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
            subtitle: user?.roleLabel || "Super Admin",
          }}
          trigger={({ toggle }) => (
            <button
              type="button"
              className="za-btn za-btn-ghost za-btn-sm"
              style={{ padding: "0 6px", gap: 6 }}
              onClick={toggle}
              aria-label="Profile menu"
            >
              <span
                className="za-avatar"
                style={{ width: 26, height: 26, fontSize: 11 }}
              >
                {initials}
              </span>
            </button>
          )}
          items={[
            {
              label: "Account & Security",
              icon: <ShieldCheck size={15} />,
              onClick: () => navigate("/admin/account"),
            },
            {
              label: "Activity History",
              icon: <Eye size={15} />,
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
