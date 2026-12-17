import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

export const PageHeader = ({ title, subtitle, actions = null }) => (
  <div className="za-page-header">
    <div>
      <h1 className="za-page-title">{title}</h1>
      {subtitle && <p className="za-page-subtitle">{subtitle}</p>}
    </div>
    {actions && <div className="za-page-actions">{actions}</div>}
  </div>
);

export const Panel = ({ children, className = "", style }) => (
  <section className={`za-panel ${className}`} style={style}>
    {children}
  </section>
);

export const PanelHeader = ({ title, subtitle, actions = null }) => (
  <div className="za-panel-header">
    <div>
      <h2 className="za-panel-title">{title}</h2>
      {subtitle && <p className="za-panel-subtitle">{subtitle}</p>}
    </div>
    {actions && <div style={{ display: "flex", alignItems: "center", gap: 8 }}>{actions}</div>}
  </div>
);

export const PanelBody = ({ children, className = "", style }) => (
  <div className={`za-panel-body ${className}`} style={style}>
    {children}
  </div>
);

export const PanelFooter = ({ children, className = "" }) => (
  <div className={`za-panel-footer ${className}`}>{children}</div>
);

export const StatCard = ({
  label,
  value,
  meta,
  icon = null,
  featured = false,
  to = null,
}) => {
  const inner = (
    <>
      <div className="za-stat-top">
        <span className="za-stat-label">{label}</span>
        <div className="za-stat-actions">
          {icon && <span className="za-stat-icon">{icon}</span>}
          {to && (
            <span className="za-stat-arrow" aria-hidden="true">
              <ArrowUpRight size={14} />
            </span>
          )}
        </div>
      </div>
      <div className="za-stat-value">{value}</div>
      {meta && <div className="za-stat-meta">{meta}</div>}
    </>
  );

  const classes = [
    "za-stat-card",
    featured ? "is-featured" : "",
    to ? "is-clickable" : "",
  ]
    .filter(Boolean)
    .join(" ");

  if (to) {
    return (
      <Link to={to} className={classes}>
        {inner}
      </Link>
    );
  }

  return <div className={classes}>{inner}</div>;
};
