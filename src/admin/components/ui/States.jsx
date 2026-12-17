import React from "react";
import { Loader2, Inbox, AlertCircle, RefreshCw } from "lucide-react";
import Button from "./Button";

export const LoadingSpinner = ({ label = "Loading..." }) => (
  <div className="za-state-box" style={{ padding: "40px 24px" }}>
    <Loader2 size={24} className="za-spinner" style={{ color: "var(--za-accent-deep)" }} />
    {label && <p className="za-state-desc">{label}</p>}
  </div>
);

export const PageSkeleton = ({ rows = 4 }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
    <div className="za-skeleton" style={{ height: 28, width: 220 }} />
    <div className="za-grid za-grid-4">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="za-panel" style={{ padding: 20 }}>
          <div className="za-skeleton" style={{ height: 14, width: "55%", marginBottom: 14 }} />
          <div className="za-skeleton" style={{ height: 28, width: "40%" }} />
        </div>
      ))}
    </div>
    <div className="za-panel" style={{ padding: 20 }}>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="za-skeleton"
          style={{ height: 18, width: `${88 - i * 8}%`, marginBottom: i === rows - 1 ? 0 : 14 }}
        />
      ))}
    </div>
  </div>
);

export const EmptyState = ({
  icon = <Inbox size={20} />,
  title = "No records found",
  description = "There are no items to display here yet.",
  action = null,
}) => (
  <div className="za-state-box">
    <div className="za-state-icon">{icon}</div>
    <h3 className="za-state-title">{title}</h3>
    {description && <p className="za-state-desc">{description}</p>}
    {action && <div className="za-state-actions">{action}</div>}
  </div>
);

export const ErrorState = ({
  title = "Unable to load data",
  description = "An unexpected error occurred while fetching this view.",
  onRetry = null,
}) => (
  <div className="za-state-box">
    <div className="za-state-icon is-error">
      <AlertCircle size={20} />
    </div>
    <h3 className="za-state-title">{title}</h3>
    {description && <p className="za-state-desc">{description}</p>}
    {onRetry && (
      <div className="za-state-actions">
        <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={onRetry}>
          Try again
        </Button>
      </div>
    )}
  </div>
);
