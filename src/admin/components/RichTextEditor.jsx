import React, { useRef, useEffect } from "react";
import { Bold, Italic, List, Heading2, Heading3, Link2, RemoveFormatting } from "lucide-react";

export const RichTextEditor = ({ label, value = "", onChange, hint }) => {
  const editorRef = useRef(null);
  const lastExternalValue = useRef(value);

  useEffect(() => {
    if (editorRef.current && value !== lastExternalValue.current) {
      if (editorRef.current.innerHTML !== value) {
        editorRef.current.innerHTML = value || "";
      }
      lastExternalValue.current = value;
    }
  }, [value]);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== (value || "")) {
      editorRef.current.innerHTML = value || "";
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const exec = (cmd, arg = null) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, arg);
    const html = editorRef.current?.innerHTML || "";
    lastExternalValue.current = html;
    onChange(html);
  };

  const handleLink = () => {
    const url = window.prompt("Enter destination URL (https://... or /path):", "https://");
    if (url && !/^\s*(javascript|vbscript|data:text\/html)\s*:/i.test(url)) {
      exec("createLink", url.trim());
    }
  };

  return (
    <div className="za-field">
      {label && <span className="za-label">{label}</span>}
      <div className="za-rte-wrap">
        <div className="za-rte-toolbar" role="toolbar" aria-label="Text formatting">
          <button type="button" className="za-rte-btn" onClick={() => exec("bold")} title="Bold">
            <Bold size={13} />
          </button>
          <button type="button" className="za-rte-btn" onClick={() => exec("italic")} title="Italic">
            <Italic size={13} />
          </button>
          <button
            type="button"
            className="za-rte-btn"
            onClick={() => exec("formatBlock", "<h2>")}
            title="Heading 2"
          >
            <Heading2 size={13} />
          </button>
          <button
            type="button"
            className="za-rte-btn"
            onClick={() => exec("formatBlock", "<h3>")}
            title="Heading 3"
          >
            <Heading3 size={13} />
          </button>
          <button
            type="button"
            className="za-rte-btn"
            onClick={() => exec("insertUnorderedList")}
            title="Bullet list"
          >
            <List size={13} />
          </button>
          <button type="button" className="za-rte-btn" onClick={handleLink} title="Insert link">
            <Link2 size={13} />
          </button>
          <button
            type="button"
            className="za-rte-btn"
            onClick={() => exec("removeFormat")}
            title="Clear formatting"
          >
            <RemoveFormatting size={13} />
          </button>
        </div>
        <div
          ref={editorRef}
          className="za-rte-editor"
          contentEditable
          suppressContentEditableWarning
          onInput={(e) => {
            const html = e.currentTarget.innerHTML;
            lastExternalValue.current = html;
            onChange(html);
          }}
        />
      </div>
      {hint && <span className="za-hint">{hint}</span>}
    </div>
  );
};

export default RichTextEditor;
