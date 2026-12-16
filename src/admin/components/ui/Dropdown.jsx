import React, { useState, useRef, useEffect } from "react";

export const Dropdown = ({
  trigger,
  header = null,
  items = [],
  align = "right",
  direction = "down",
  className = "",
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div className={`za-dropdown ${className}`} ref={rootRef}>
      {typeof trigger === "function" ? (
        trigger({ open, toggle: () => setOpen((v) => !v) })
      ) : (
        <div onClick={() => setOpen((v) => !v)}>{trigger}</div>
      )}

      {open && (
        <div
          className={`za-dropdown-menu ${align === "left" ? "is-left" : ""} ${
            direction === "up" ? "is-up" : ""
          }`}
          role="menu"
        >
          {header && (
            <div className="za-dropdown-header">
              <div className="za-dropdown-title">{header.title}</div>
              {header.subtitle && (
                <div className="za-dropdown-sub">{header.subtitle}</div>
              )}
            </div>
          )}

          {items.map((item, idx) => {
            if (item.divider) {
              return <div key={`div-${idx}`} className="za-dropdown-divider" />;
            }
            if (item.href) {
              return (
                <a
                  key={item.label || idx}
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  className={`za-dropdown-item ${item.danger ? "is-danger" : ""}`}
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    if (item.onClick) item.onClick();
                  }}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </a>
              );
            }
            return (
              <button
                key={item.label || idx}
                type="button"
                disabled={item.disabled}
                className={`za-dropdown-item ${item.danger ? "is-danger" : ""}`}
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  if (item.onClick) item.onClick();
                }}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Dropdown;
