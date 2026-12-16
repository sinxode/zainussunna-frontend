import React, { useId } from "react";
import { ChevronDown, Search, X } from "lucide-react";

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
      placeholder,
      className = "",
      id,
      children,
      ...props
    },
    ref
  ) => {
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
        <div className="za-select-wrap">
          <select
            ref={ref}
            id={fieldId}
            className={`za-select ${error ? "is-error" : ""} ${className}`}
            aria-invalid={Boolean(error)}
            {...props}
          >
            {placeholder && <option value="">{placeholder}</option>}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            ))}
            {children}
          </select>
          <ChevronDown size={15} className="za-select-chevron" />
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
