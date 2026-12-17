import React, { useEffect } from "react";
import { X } from "lucide-react";
import Button from "./Button";

export const Dialog = ({
  open,
  onClose,
  title,
  description,
  children,
  footer = null,
  size = "md",
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="za-dialog-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`za-dialog ${size === "lg" ? "za-dialog-lg" : size === "sm" ? "za-dialog-sm" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="za-dialog-header">
          <div>
            <h2 className="za-dialog-title">{title}</h2>
            {description && <p className="za-dialog-desc">{description}</p>}
          </div>
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            onClick={onClose}
            aria-label="Close dialog"
            icon={<X size={16} />}
          />
        </div>
        <div className="za-dialog-body">{children}</div>
        {footer && <div className="za-dialog-footer">{footer}</div>}
      </div>
    </div>
  );
};

export const ConfirmDialog = ({
  open,
  onClose,
  onConfirm,
  title = "Confirm action",
  description = "Are you sure you want to continue?",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  loading = false,
}) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? "destructive" : "primary"}
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p style={{ fontSize: 14, color: "var(--za-fg-secondary)", lineHeight: 1.55 }}>
        {description}
      </p>
    </Dialog>
  );
};
