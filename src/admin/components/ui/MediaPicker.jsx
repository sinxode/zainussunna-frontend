import React, { useState, useEffect, useCallback } from "react";
import { Upload, FolderOpen, Image as ImageIcon, Check, X } from "lucide-react";
import { cmsApi } from "../../services/cmsApi";
import Button from "./Button";
import { Dialog } from "./Dialog";
import { SearchInput } from "./FormControls";
import { EmptyState, LoadingSpinner } from "./States";

export const MediaPickerModal = ({ open, onClose, onSelect, mediaType = "image" }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const loadMedia = useCallback(async () => {
    setLoading(true);
    try {
      const data = await cmsApi.getMedia({ search, media_type: mediaType });
      setItems(data?.results || data || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [search, mediaType]);

  useEffect(() => {
    if (open) loadMedia();
  }, [open, loadMedia]);

  const handleQuickUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadProgress(0);
    try {
      const title = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ");
      const created = await cmsApi.uploadMedia(
        {
          title,
          file,
          folder: "general",
        },
        (pct) => setUploadProgress(pct)
      );
      onSelect(created.url);
      onClose();
    } catch {
      // handled silently or user retries
    } finally {
      setUploading(false);
      setUploadProgress(0);
      e.target.value = "";
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Select Media Asset"
      description="Choose an uploaded asset from the Media Library or upload a new file."
      size="lg"
      footer={
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search media by title or alt text..."
            />
          </div>
          <label className="za-btn za-btn-primary" style={{ cursor: "pointer" }}>
            <Upload size={14} />
            <span>{uploading ? `Uploading ${uploadProgress}%` : "Upload New"}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleQuickUpload}
              style={{ display: "none" }}
              disabled={uploading}
            />
          </label>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading media library..." />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<ImageIcon size={20} />}
            title="No matching media assets"
            description="Upload a new image above to add it to the Media Library."
          />
        ) : (
          <div className="za-media-picker-grid">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                className="za-media-picker-card"
                onClick={() => {
                  onSelect(item.url);
                  onClose();
                }}
              >
                <div className="za-media-thumb">
                  <img
                    src={cmsApi.getMediaUrl(item.url)}
                    alt={item.alt_text || item.title}
                  />
                </div>
                <div className="za-media-meta">
                  <span className="za-media-title">{item.title}</span>
                  <Check size={14} className="za-media-check" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </Dialog>
  );
};

export const ImageField = ({
  label = "Image",
  hint,
  value = "",
  file = null,
  onFileChange,
  onUrlChange,
  allowLibrary = true,
  accept = "image/*",
}) => {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (file instanceof File) {
      const objUrl = URL.createObjectURL(file);
      setPreviewUrl(objUrl);
      return () => URL.revokeObjectURL(objUrl);
    }
    setPreviewUrl(value ? cmsApi.getMediaUrl(value) : "");
  }, [file, value]);

  return (
    <div className="za-field">
      {label && <span className="za-label">{label}</span>}
      <div className="za-image-field-box">
        <div className="za-image-preview-frame">
          {previewUrl ? (
            <img src={previewUrl} alt={label} />
          ) : (
            <ImageIcon size={22} style={{ color: "var(--za-fg-muted)" }} />
          )}
        </div>
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {onFileChange && (
              <label className="za-btn za-btn-secondary za-btn-sm" style={{ cursor: "pointer" }}>
                <Upload size={14} />
                <span>{previewUrl ? "Replace Image" : "Upload Image"}</span>
                <input
                  type="file"
                  accept={accept}
                  onChange={(e) => {
                    const selected = e.target.files?.[0];
                    if (selected) onFileChange(selected);
                    e.target.value = "";
                  }}
                  style={{ display: "none" }}
                />
              </label>
            )}
            {allowLibrary && onUrlChange && (
              <Button
                variant="secondary"
                size="sm"
                icon={<FolderOpen size={14} />}
                onClick={() => setPickerOpen(true)}
              >
                Choose from Library
              </Button>
            )}
            {(file || value) && (onUrlChange || onFileChange) && (
              <Button
                variant="ghost"
                size="sm"
                icon={<X size={14} />}
                onClick={() => {
                  if (onFileChange) onFileChange(null);
                  if (onUrlChange) onUrlChange("");
                }}
              >
                Clear
              </Button>
            )}
          </div>
          {onUrlChange && (
            <input
              type="text"
              className="za-input"
              style={{ height: 32, fontSize: 12 }}
              placeholder="Or paste image URL..."
              value={value || ""}
              onChange={(e) => onUrlChange(e.target.value)}
            />
          )}
          {hint && <span className="za-hint">{hint}</span>}
        </div>
      </div>

      {allowLibrary && onUrlChange && (
        <MediaPickerModal
          open={pickerOpen}
          onClose={() => setPickerOpen(false)}
          onSelect={(url) => {
            if (onFileChange) onFileChange(null);
            onUrlChange(url);
          }}
        />
      )}
    </div>
  );
};
