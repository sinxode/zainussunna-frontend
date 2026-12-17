import React, { useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  ChevronsUpDown,
  LogOut,
  ShieldCheck,
  ExternalLink,
  X,
} from "lucide-react";
import logoImg from "../../assets/logos/logo.png";
import { cmsApi } from "../services/cmsApi";
import { ADMIN_NAV_GROUPS } from "./navigationConfig";
import { Button, Dropdown, Tooltip } from "../components/ui";

export const AdminSidebar = ({
  collapsed,
  mobileOpen,
  onCloseMobile,
  user,
  counts = {},
  onRequestLogout,
}) => {
  const navigate = useNavigate();

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") onCloseMobile();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen, onCloseMobile]);

  const initials = (user?.name || user?.username || "AD")
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const sidebarClasses = [
    "za-sidebar",
    collapsed ? "is-collapsed" : "",
    mobileOpen ? "is-mobile-open" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      {mobileOpen && (
        <div
          className="za-sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside className={sidebarClasses} aria-label="CMS Admin Navigation">
        <div className="za-sidebar-header">
          <div className="za-sidebar-brand">
            <img
              src={logoImg}
              alt="Zainussunna Academy"
              className="za-brand-logo"
            />
            <div className="za-sidebar-brand-text">
              <span className="za-brand-name">Zainussunna</span>
              <span className="za-brand-sub">Academy CMS</span>
            </div>
          </div>

          {mobileOpen && (
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              icon={<X size={16} />}
            />
          )}
        </div>

        <nav className="za-sidebar-nav">
          {ADMIN_NAV_GROUPS.map((group) => (
            <div key={group.id} className="za-nav-group">
              <div className="za-nav-group-label">{group.label}</div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const badgeCount =
                  item.countKey && typeof counts?.[item.countKey] === "number"
                    ? counts[item.countKey]
                    : null;

                const linkEl = (
                  <NavLink
                    key={item.id}
                    to={item.path}
                    end={Boolean(item.end)}
                    onClick={onCloseMobile}
                    className={({ isActive }) =>
                      `za-nav-link ${isActive ? "is-active" : ""}`
                    }
                    aria-label={item.label}
                  >
                    <Icon size={18} strokeWidth={1.85} className="za-nav-icon" />
                    <span className="za-nav-label">{item.label}</span>
                    {badgeCount !== null && badgeCount > 0 && (
                      <span className="za-nav-badge">{badgeCount}</span>
                    )}
                  </NavLink>
                );

                return collapsed && !mobileOpen ? (
                  <Tooltip key={item.id} content={item.label}>
                    {linkEl}
                  </Tooltip>
                ) : (
                  linkEl
                );
              })}
            </div>
          ))}
        </nav>

        <div className="za-sidebar-footer">
          <Dropdown
            align="left"
            direction="up"
            header={{
              title: user?.name || user?.username || "Administrator",
              subtitle: user?.email || user?.role_label || "Super Admin",
            }}
            trigger={({ toggle }) => (
              <button
                type="button"
                className="za-sidebar-user-btn"
                onClick={toggle}
                aria-label="Administrator account menu"
              >
                <span className="za-avatar" aria-hidden="true">
                  {initials}
                </span>
                <span className="za-sidebar-user-meta">
                  <span className="za-user-name">
                    {user?.name || user?.username || "Administrator"}
                  </span>
                  <span className="za-user-role">
                    {user?.role_label || "Super Admin"}
                  </span>
                </span>
                <ChevronsUpDown
                  size={15}
                  className="za-sidebar-user-chevron"
                />
              </button>
            )}
            items={[
              {
                label: "Account Settings",
                icon: <ShieldCheck size={15} />,
                onClick: () => {
                  onCloseMobile();
                  navigate("/admin/account");
                },
              },
              {
                label: "Visit Website",
                icon: <ExternalLink size={15} />,
                href: cmsApi.getPublicSiteUrl("/"),
                external: true,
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
      </aside>
    </>
  );
};

export default AdminSidebar;
