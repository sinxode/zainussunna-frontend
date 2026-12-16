import React from "react";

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

export const StatCard = ({ label, value, meta, icon = null }) => (
  <div className="za-stat-card">
    <div className="za-stat-top">
      <span className="za-stat-label">{label}</span>
      {icon && <span className="za-stat-icon">{icon}</span>}
    </div>
    <div className="za-stat-value">{value}</div>
    {meta && <div className="za-stat-meta">{meta}</div>}
  </div>
);
