import React from "react";

const VARIANT_CLASSES = {
  neutral: "za-badge-neutral",
  success: "za-badge-success",
  warning: "za-badge-warning",
  danger: "za-badge-danger",
  dark: "za-badge-dark",
  accent: "za-badge-accent",
  info: "za-badge-info",
};

export const Badge = ({ children, variant = "neutral", dot = false, className = "" }) => {
  return (
    <span className={`za-badge ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral} ${className}`}>
      {dot && <span className="za-badge-dot" aria-hidden="true" />}
      {children}
    </span>
  );
};

export default Badge;
