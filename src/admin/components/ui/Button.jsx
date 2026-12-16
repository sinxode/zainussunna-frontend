import React from "react";
import { Loader2 } from "lucide-react";

const VARIANT_CLASSES = {
  primary: "za-btn-primary",
  secondary: "za-btn-secondary",
  ghost: "za-btn-ghost",
  destructive: "za-btn-destructive",
  "destructive-outline": "za-btn-destructive-outline",
};

const SIZE_CLASSES = {
  sm: "za-btn-sm",
  md: "",
  lg: "za-btn-lg",
};

export const Button = React.forwardRef(
  (
    {
      children,
      variant = "secondary",
      size = "md",
      iconOnly = false,
      loading = false,
      disabled = false,
      icon = null,
      iconRight = null,
      className = "",
      type = "button",
      ...props
    },
    ref
  ) => {
    const classes = [
      "za-btn",
      VARIANT_CLASSES[variant] || VARIANT_CLASSES.secondary,
      SIZE_CLASSES[size] || "",
      iconOnly ? "za-btn-icon" : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <button
        ref={ref}
        type={type}
        className={classes}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <Loader2 size={size === "sm" ? 14 : 16} className="za-spinner" />
        ) : (
          icon
        )}
        {children && <span>{children}</span>}
        {!loading && iconRight}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
