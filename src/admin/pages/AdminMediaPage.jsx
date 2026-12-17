import React, { useEffect, useState, useCallback } from "react";
import {
  Copy,
  FileText,
  FolderOpen,
  LayoutGrid,
  List,
  Trash2,
  Upload,
} from "lucide-react";
import { cmsApi } from "../services/cmsApi";
import {
  Badge,
  Button,
  ConfirmDialog,
  DataTable,
  Dialog,
  EmptyState,
  ErrorState,
  Input,
  PageHeader,
  PageSkeleton,
  Panel,
  SearchInput,
  Select,
  Tabs,
  Textarea,
  useToast,
} from "../components/ui";

const FOLDERS = [
  { value: "all", label: "All folders" },
  { value: "general", label: "General" },
  { value: "homepage", label: "Homepage" },
  { value: "pages", label: "Pages" },
  { value: "programs", label: "Programs" },
  { value: "events", label: "Events" },
  { value: "documents", label: "Documents" },
];

function formatBytes(bytes) {
  if (!bytes) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const AdminMediaPage = () => {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [assets, setAssets] = useState([]);
  const [viewMode, setViewMode] = useState("grid");
  const [search, setSearch] = useState("");
  const [folder, setFolder] = useState("all");
  const [mediaType, setMediaType] = useState("all");
  const [uploading, setUploading] = useState(false);

  // Detail / edit / usage modal
  const [selected, setSelected] = useState(null);
  const [editForm, setEditForm] = useState({ title: "", alt_text: "", caption: "", folder: "general" });
  const [replaceFile, setReplaceFile] = useState(null);
  const [usageRefs, setUsageRefs] = useState([]);
  const [saving, setSaving] = useState(false);

  // Safe delete
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [forceDelete, setForceDelete] = useState(false);

  const loadMedia = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await cmsApi.getMedia({
        search,
        folder: folder !== "all" ? folder : "",
        media_type: mediaType !== "all" ? mediaType : "",
        page_size: 100,
      });
      setAssets(res?.results || res || []);
    } catch (err) {
      setError(err?.message || "Failed to load Media Library.");
    } finally {
      setLoading(false);
    }
  }, [search, folder, mediaType]);

  useEffect(() => {
    loadMedia();
  }, [loadMedia]);

  const handleUploadFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    setUploading(true);
    try {
      const targetFolder = folder !== "all" ? folder : "general";
      if (files.length === 1) {
        const title = files[0].name.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ");
        await cmsApi.uploadMedia({ title, file: files[0], folder: targetFolder });
      } else {
        await cmsApi.bulkUploadMedia(files, targetFolder);
      }
      addToast({ type: "success", title: `Uploaded ${files.length} file(s)` });
      loadMedia();
    } catch (err) {
      addToast({ type: "error", title: "Upload failed", description: err.message });
    } finally {
      setUploading(false);
    }
  };

  const openDetails = async (asset) => {
    setSelected(asset);
    setEditForm({
      title: asset.title || "",
      alt_text: asset.alt_text || "",
      caption: asset.caption || "",
      folder: asset.folder || "general",
    });
    setReplaceFile(null);
    try {
      const usage = await cmsApi.getMediaUsage(asset.id);
      setUsageRefs(usage?.references || []);
    } catch {
      setUsageRefs([]);
    }
  };

  const handleSaveDetails = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const payload = { ...editForm };
      if (replaceFile instanceof File) payload.file = replaceFile;
      await cmsApi.updateMedia(selected.id, payload);
      addToast({ type: "success", title: "Media asset updated" });
      setSelected(null);
      loadMedia();
    } catch (err) {
      addToast({ type: "error", title: "Update failed", description: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleCopyUrl = async (url) => {
    const full = cmsApi.getMediaUrl(url);
    try {
      await navigator.clipboard.writeText(full);
      addToast({ type: "success", title: "Asset URL copied to clipboard" });
    } catch {
      addToast({ type: "info", title: "Asset URL", description: full });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await cmsApi.deleteMedia(deleteTarget.id, forceDelete);
      addToast({ type: "success", title: `Deleted "${deleteTarget.title}"` });
      setDeleteTarget(null);
      setForceDelete(false);
      if (selected?.id === deleteTarget.id) setSelected(null);
      loadMedia();
    } catch (err) {
      if (err.status === 409) {
        setForceDelete(true);
        addToast({
          type: "warning",
          title: "Asset is currently referenced",
          description: err.message,
        });
      } else {
        addToast({ type: "error", title: "Delete failed", description: err.message });
        setDeleteTarget(null);
      }
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <PageHeader
        title="Media Library"
        subtitle="Upload, organize, inspect references, and reuse Academy images and documents."
        actions={
          <>
            <div style={{ display: "inline-flex", border: "1px solid var(--za-border)", borderRadius: 10, overflow: "hidden" }}>
              <Button
                size="sm"
                variant={viewMode === "grid" ? "primary" : "ghost"}
                iconOnly
                icon={<LayoutGrid size={14} />}
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
              />
              <Button
                size="sm"
                variant={viewMode === "list" ? "primary" : "ghost"}
                iconOnly
                icon={<List size={14} />}
                onClick={() => setViewMode("list")}
                aria-label="List view"
              />
            </div>
            <label className="za-btn za-btn-primary za-btn-sm" style={{ cursor: "pointer" }}>
              <Upload size={14} />
              <span>{uploading ? "Uploading..." : "Upload Files"}</span>
              <input
                type="file"
                accept="image/*,.pdf,.doc,.docx"
                multiple
                disabled={uploading}
                onChange={handleUploadFiles}
                style={{ display: "none" }}
              />
            </label>
          </>
        }
      />

      <Panel>
        <div className="za-toolbar">
          <Tabs
            activeTab={mediaType}
            onChange={setMediaType}
            tabs={[
              { id: "all", label: "All Files" },
              { id: "image", label: "Images" },
              { id: "document", label: "Documents" },
            ]}
          />
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", flex: 1, justifyContent: "flex-end" }}>
            <div style={{ minWidth: 200, maxWidth: 280, flex: 1 }}>
              <SearchInput
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title or alt text..."
              />
            </div>
            <div style={{ width: 155 }}>
              <Select
                value={folder}
                onChange={(e) => setFolder(e.target.value)}
                options={FOLDERS}
              />
            </div>
          </div>
        </div>

        {loading ? (
          <PageSkeleton rows={4} />
        ) : error ? (
          <ErrorState description={error} onRetry={loadMedia} />
        ) : assets.length === 0 ? (
          <EmptyState
            icon={<FolderOpen size={20} />}
            title="No media assets found"
            description="Upload single or multiple images and documents to reuse across pages and settings."
          />
        ) : viewMode === "grid" ? (
          <div className="za-asset-grid">
            {assets.map((asset) => (
              <div key={asset.id} className="za-asset-card">
                <div
                  className="za-asset-thumb"
                  style={{ cursor: "pointer" }}
                  onClick={() => openDetails(asset)}
                >
                  {asset.media_type === "image" ? (
                    <img src={cmsApi.getMediaUrl(asset.url)} alt={asset.alt_text || asset.title} />
                  ) : (
                    <FileText size={32} style={{ color: "var(--za-fg-secondary)" }} />
                  )}
                </div>
                <div className="za-asset-body">
                  <div style={{ fontWeight: 600, fontSize: 13, color: "var(--za-fg)" }}>{asset.title}</div>
                  <div style={{ fontSize: 12, color: "var(--za-fg-secondary)" }}>
                    {asset.folder} · {formatBytes(asset.file_size)}
                    {asset.width ? ` · ${asset.width}×${asset.height}` : ""}
                  </div>
                </div>
                <div className="za-asset-footer">
                  <Button
                    size="sm"
                    variant="ghost"
                    icon={<Copy size={13} />}
                    onClick={() => handleCopyUrl(asset.url)}
                  >
                    Copy URL
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    iconOnly
                    icon={<Trash2 size={14} />}
                    onClick={() => {
                      setForceDelete(false);
                      setDeleteTarget(asset);
                    }}
                    aria-label="Delete asset"
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <DataTable
            columns={[
              {
                key: "title",
                label: "Asset",
                render: (row) => (
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 10,
                        backgroundColor: "var(--za-bg)",
                        border: "1px solid var(--za-border)",
                        overflow: "hidden",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {row.media_type === "image" ? (
                        <img
                          src={cmsApi.getMediaUrl(row.url)}
                          alt={row.alt_text || row.title}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      ) : (
                        <FileText size={16} />
                      )}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, color: "var(--za-fg)" }}>{row.title}</div>
                      <div style={{ fontSize: 12, color: "var(--za-fg-secondary)" }}>{row.mime_type}</div>
                    </div>
                  </div>
                ),
              },
              { key: "folder", label: "Folder", render: (r) => <Badge>{r.folder}</Badge> },
              { key: "size", label: "Size", render: (r) => formatBytes(r.file_size) },
              {
                key: "dimensions",
                label: "Dimensions",
                render: (r) => (r.width ? `${r.width} × ${r.height}` : "—"),
              },
              {
                key: "actions",
                label: "",
                align: "right",
                render: (row) => (
                  <div style={{ display: "inline-flex", gap: 6 }} onClick={(e) => e.stopPropagation()}>
                    <Button size="sm" variant="secondary" onClick={() => openDetails(row)}>
                      Details
                    </Button>
                    <Button size="sm" variant="ghost" iconOnly icon={<Copy size={14} />} onClick={() => handleCopyUrl(row.url)} />
                    <Button
                      size="sm"
                      variant="ghost"
                      iconOnly
                      icon={<Trash2 size={14} />}
                      onClick={() => {
                        setForceDelete(false);
                        setDeleteTarget(row);
                      }}
                    />
                  </div>
                ),
              },
            ]}
            data={assets}
            onRowClick={openDetails}
          />
        )}
      </Panel>

      <Dialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title || "Asset Details"}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => handleCopyUrl(selected?.url)}>
              Copy URL
            </Button>
            <Button variant="primary" loading={saving} onClick={handleSaveDetails}>
              Save Details
            </Button>
          </>
        }
      >
        {selected && (
          <div className="za-form-stack">
            {selected.media_type === "image" && (
              <img
                src={replaceFile ? URL.createObjectURL(replaceFile) : cmsApi.getMediaUrl(selected.url)}
                alt={editForm.alt_text || editForm.title}
                style={{
                  width: "100%",
                  maxHeight: 240,
                  objectFit: "contain",
                  borderRadius: 12,
                  backgroundColor: "var(--za-bg)",
                  border: "1px solid var(--za-border)",
                }}
              />
            )}
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", fontSize: 12, color: "var(--za-fg-secondary)" }}>
              <span>Size: {formatBytes(selected.file_size)}</span>
              {selected.width && <span>Dimensions: {selected.width}×{selected.height}px</span>}
              <span>Type: {selected.mime_type || selected.media_type}</span>
            </div>

            <div className="za-form-row">
              <Input
                label="Title"
                value={editForm.title}
                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
              />
              <Select
                label="Folder"
                value={editForm.folder}
                onChange={(e) => setEditForm({ ...editForm, folder: e.target.value })}
                options={FOLDERS.filter((f) => f.value !== "all")}
              />
            </div>
            <Input
              label="Alt Text"
              value={editForm.alt_text}
              onChange={(e) => setEditForm({ ...editForm, alt_text: e.target.value })}
            />
            <Textarea
              label="Caption"
              rows={2}
              value={editForm.caption}
              onChange={(e) => setEditForm({ ...editForm, caption: e.target.value })}
            />
            <div>
              <label className="za-btn za-btn-secondary za-btn-sm" style={{ cursor: "pointer" }}>
                <Upload size={14} />
                <span>{replaceFile ? `Selected: ${replaceFile.name}` : "Replace File"}</span>
                <input
                  type="file"
                  accept="image/*,.pdf,.doc,.docx"
                  onChange={(e) => setReplaceFile(e.target.files?.[0] || null)}
                  style={{ display: "none" }}
                />
              </label>
            </div>
            <div style={{ padding: 12, borderRadius: 10, backgroundColor: "var(--za-surface-secondary)", border: "1px solid var(--za-border)" }}>
              <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4, color: "var(--za-fg)" }}>
                Referenced in CMS ({usageRefs.length})
              </div>
              {usageRefs.length === 0 ? (
                <div style={{ fontSize: 12, color: "var(--za-fg-secondary)" }}>
                  No pages, homepage sections, or settings currently reference this file.
                </div>
              ) : (
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: "var(--za-fg-secondary)" }}>
                  {usageRefs.map((ref, idx) => (
                    <li key={idx}>
                      {ref.type}: {ref.label}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => {
          setDeleteTarget(null);
          setForceDelete(false);
        }}
        onConfirm={handleDelete}
        title={forceDelete ? `Force delete "${deleteTarget?.title}"?` : `Delete "${deleteTarget?.title}"?`}
        description={
          forceDelete
            ? "This file is currently referenced on the site. Deleting it anyway will break those image links."
            : "This checks if any CMS pages or settings reference the asset before deleting."
        }
        confirmLabel={forceDelete ? "Force Delete" : "Delete Asset"}
        destructive
      />
    </div>
  );
};

export default AdminMediaPage;
