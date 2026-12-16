import React, { useState } from "react";

export const Tooltip = ({ content, children, disabled = false }) => {
  const [visible, setVisible] = useState(false);

  if (!content || disabled) return children;

  return (
    <span
      className="za-tooltip-wrap"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children}
      {visible && (
        <span className="za-tooltip-bubble" role="tooltip">
          {content}
        </span>
      )}
    </span>
  );
};

export default Tooltip;
