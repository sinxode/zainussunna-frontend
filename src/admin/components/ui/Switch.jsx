import React, { useId } from "react";

export const Switch = ({ checked = false, onChange, label, hint, disabled = false }) => {
  const id = useId();
  return (
    <label
      htmlFor={id}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.55 : 1,
      }}
    >
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={Boolean(checked)}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={`za-switch ${checked ? "is-checked" : ""}`}
      >
        <span className="za-switch-thumb" />
      </button>
      {(label || hint) && (
        <span style={{ display: "flex", flexDirection: "column" }}>
          {label && (
            <span style={{ fontSize: 13, fontWeight: 500, color: "var(--za-fg)" }}>
              {label}
            </span>
          )}
          {hint && (
            <span style={{ fontSize: 12, color: "var(--za-fg-secondary)" }}>{hint}</span>
          )}
        </span>
      )}
    </label>
  );
};

export default Switch;
