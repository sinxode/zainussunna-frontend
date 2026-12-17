import React, { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";

export const Input = React.forwardRef(
  (
    {
      label,
      hint,
      error,
      required = false,
      leftIcon = null,
      rightIcon = null,
      size = "md",
      className = "",
      id,
      ...props
    },
    ref
  ) => {
    const autoId = useId();
    const inputId = id || autoId;

    const inputClasses = [
      "za-input",
      size === "lg" ? "za-input-lg" : "",
      leftIcon ? "has-left-icon" : "",
      rightIcon ? "has-right-icon" : "",
      error ? "is-error" : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div className="za-field">
        {label && (
          <label className="za-label" htmlFor={inputId}>
            {label}
            {required && <span className="za-required" aria-hidden="true">*</span>}
          </label>
        )}
        <div className="za-input-wrap">
          {leftIcon && <span className="za-input-icon-left">{leftIcon}</span>}
          <input ref={ref} id={inputId} className={inputClasses} aria-invalid={Boolean(error)} {...props} />
          {rightIcon && <span className="za-input-icon-right">{rightIcon}</span>}
        </div>
        {error ? (
          <span className="za-error-text">{error}</span>
        ) : hint ? (
          <span className="za-hint">{hint}</span>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";

export const SearchInput = ({
  value = "",
  onChange,
  onClear,
  placeholder = "Search...",
  className = "",
  ...props
}) => {
  return (
    <Input
      type="search"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      leftIcon={<Search size={15} />}
      rightIcon={
        value ? (
          <button
            type="button"
            className="za-btn za-btn-ghost za-btn-sm za-btn-icon"
            style={{ width: 24, height: 24 }}
            onClick={() => (onClear ? onClear() : onChange({ target: { value: "" } }))}
            aria-label="Clear search"
          >
            <X size={14} />
          </button>
        ) : null
      }
      className={className}
      {...props}
    />
  );
};

export const Textarea = React.forwardRef(
  ({ label, hint, error, required = false, className = "", id, rows = 4, ...props }, ref) => {
    const autoId = useId();
    const fieldId = id || autoId;

    return (
      <div className="za-field">
        {label && (
          <label className="za-label" htmlFor={fieldId}>
            {label}
            {required && <span className="za-required" aria-hidden="true">*</span>}
          </label>
        )}
        <textarea
          ref={ref}
          id={fieldId}
          rows={rows}
          className={`za-textarea ${error ? "is-error" : ""} ${className}`}
          aria-invalid={Boolean(error)}
          {...props}
        />
        {error ? (
          <span className="za-error-text">{error}</span>
        ) : hint ? (
          <span className="za-hint">{hint}</span>
        ) : null}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

export const Select = React.forwardRef(
  (
    {
      label,
      hint,
      error,
      required = false,
      options = [],
      placeholder = "Select option...",
      value = "",
      onChange,
      disabled = false,
      className = "",
      id,
      "aria-label": ariaLabel,
    },
    ref
  ) => {
    const autoId = useId();
    const fieldId = id || autoId;
    const [open, setOpen] = useState(false);
    const wrapRef = useRef(null);

    const normalizedValue = value === null || value === undefined ? "" : String(value);
    const selectedOption = options.find((opt) => String(opt.value) === normalizedValue);
    const displayLabel = selectedOption ? selectedOption.label : placeholder;

    useEffect(() => {
      if (!open) return;
      const handleOutside = (e) => {
        if (wrapRef.current && !wrapRef.current.contains(e.target)) {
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

    const handleChoose = (opt) => {
      if (opt.disabled) return;
      setOpen(false);
      if (onChange) {
        onChange({ target: { value: opt.value } });
      }
    };

    return (
      <div className="za-field" ref={wrapRef}>
        {label && (
          <label className="za-label" htmlFor={fieldId}>
            {label}
            {required && <span className="za-required" aria-hidden="true">*</span>}
          </label>
        )}
        <div className="za-select-wrap">
          <button
            ref={ref}
            id={fieldId}
            type="button"
            role="combobox"
            aria-controls={`${fieldId}-listbox`}
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-label={ariaLabel || label}
            aria-invalid={Boolean(error)}
            disabled={disabled}
            onClick={() => !disabled && setOpen((v) => !v)}
            className={`za-select za-select-trigger ${open ? "is-open" : ""} ${error ? "is-error" : ""} ${className}`}
          >
            <span className={`za-select-value ${!selectedOption ? "is-placeholder" : ""}`}>
              {displayLabel}
            </span>
            <ChevronDown
              size={15}
              className={`za-select-chevron ${open ? "is-rotated" : ""}`}
              aria-hidden="true"
            />
          </button>

          {open && (
            <div
              id={`${fieldId}-listbox`}
              className="za-select-popover"
              role="listbox"
              aria-label={ariaLabel || label}
            >
              {options.length === 0 ? (
                <div className="za-select-empty">No options available</div>
              ) : (
                options.map((opt) => {
                  const isSelected = String(opt.value) === normalizedValue;
                  return (
                    <button
                      key={String(opt.value)}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      disabled={opt.disabled}
                      className={`za-select-option ${isSelected ? "is-selected" : ""}`}
                      onClick={() => handleChoose(opt)}
                    >
                      <span className="za-select-option-label">{opt.label}</span>
                      {isSelected && <Check size={14} className="za-select-check" aria-hidden="true" />}
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>
        {error ? (
          <span className="za-error-text">{error}</span>
        ) : hint ? (
          <span className="za-hint">{hint}</span>
        ) : null}
      </div>
    );
  }
);

Select.displayName = "Select";
