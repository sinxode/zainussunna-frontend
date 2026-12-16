import React, { useEffect, useState, useCallback } from "react";
import { ArrowLeft, ArrowRight, Plus, Upload, Eye, Edit2, Trash2, ExternalLink, Images } from "lucide-react";
import { cmsApi } from "../services/cmsApi";
import {
  Badge,
  Button,
  ConfirmDialog,
  Dialog,
  EmptyState,
  ErrorState,
  ImageField,
  Input,
  PageHeader,
  PageSkeleton,
  Panel,
  SearchInput,
  Select,
  Switch,
  Textarea,
  useToast,
} from "../components/ui";

const GALLERY_CATEGORIES = [
  { value: "campus", label: "Campus" },
  { value: "classroom", label: "Classroom" },
  { value: "events", label: "Events" },
  { value: "graduation", label: "Graduation" },
];

const EMPTY_GALLERY = {
  title: "",
  caption: "",
  alt_text: "",
  category: "campus",
  date_taken: "",
  display_order: 0,
  is_visible: true,
  is_featured: false,
  status: "published",
  imageUrl: "",
  imageFile: null,
};

export const AdminGalleryPage = () => {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_GALLERY);
  const [saving, setSaving] = useState(false);

  const [bulkUploading, setBulkUploading] = useState(false);
  const [bulkCategory, setBulkCategory] = useState("campus");
  const [previewItem, setPreviewItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadGallery = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await cmsApi.getGallery({
        search,
        category: categoryFilter !== "all" ? categoryFilter : "",
        page_size: 100,
      });
      setItems(res?.results || res || []);
    } catch (err) {
      setError(err?.message || "Failed to load gallery items.");
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter]);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_GALLERY);
    setDialogOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      title: item.title || "",
      caption: item.caption || "",
      alt_text: item.alt_text || "",
      category: item.category || "campus",
      date_taken: item.date_taken || "",
      display_order: item.display_order ?? 0,
      is_visible: item.is_visible !== false,
      is_featured: Boolean(item.is_featured),
      status: item.status || "published",
      imageUrl: item.image || "",
      imageFile: null,
    });
    setDialogOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editingId && !(form.imageFile instanceof File)) {
      addToast({ type: "warning", title: "Please choose an image file to upload" });
      return;
    }

    const payload = {
      title: form.title.trim(),
      caption: form.caption.trim(),
      alt_text: form.alt_text.trim(),
      category: form.category,
      date_taken: form.date_taken || null,
      display_order: Number(form.display_order) || 0,
      is_visible: Boolean(form.is_visible),
      is_featured: Boolean(form.is_featured),
      status: form.status,
    };
    if (form.imageFile instanceof File) {
      payload.image = form.imageFile;
    }

    setSaving(true);
    try {
      if (editingId) {
        await cmsApi.updateGalleryItem(editingId, payload);
        addToast({ type: "success", title: "Gallery item updated" });
      } else {
        await cmsApi.createGalleryItem(payload);
        addToast({ type: "success", title: "Photo uploaded to gallery" });
      }
      setDialogOpen(false);
      loadGallery();
    } catch (err) {
      addToast({ type: "error", title: "Save failed", description: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleBulkUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    setBulkUploading(true);
    try {
      const created = await cmsApi.bulkUploadGallery(files, {
        category: bulkCategory,
        status: "published",
        is_visible: true,
      });
      addToast({
        type: "success",
        title: `Uploaded ${created.length} photo(s) to ${bulkCategory}`,
      });
      loadGallery();
    } catch (err) {
      addToast({ type: "error", title: "Bulk upload failed", description: err.message });
    } finally {
      setBulkUploading(false);
    }
  };

  const handleMove = async (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[idx], next[target]] = [next[target], next[idx]];
    try {
      await cmsApi.reorderGallery(next.map((item, i) => ({ id: item.id, display_order: i + 1 })));
      addToast({ type: "success", title: "Gallery order updated" });
      loadGallery();
    } catch (err) {
      addToast({ type: "error", title: "Reorder failed", description: err.message });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await cmsApi.deleteGalleryItem(deleteTarget.id);
      addToast({ type: "success", title: "Gallery photo removed" });
      setDeleteTarget(null);
      loadGallery();
    } catch (err) {
      addToast({ type: "error", title: "Delete failed", description: err.message });
      setDeleteTarget(null);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <PageHeader
        title="Gallery"
        subtitle="Upload single or multiple campus photographs, organize categories, and manage captions."
        actions={
          <>
            <a href="/gallery" target="_blank" rel="noopener noreferrer" className="za-btn za-btn-secondary za-btn-sm">
              <span>Preview Gallery</span>
              <ExternalLink size={14} />
            </a>
            <label className="za-btn za-btn-secondary za-btn-sm" style={{ cursor: "pointer" }}>
              <Upload size={14} />
              <span>{bulkUploading ? "Uploading..." : "Bulk Upload"}</span>
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={bulkUploading}
                onChange={handleBulkUpload}
                style={{ display: "none" }}
              />
            </label>
            <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={openCreate}>
              Add Photo
            </Button>
          </>
        }
      />

      <Panel>
        <div className="za-toolbar">
          <div className="za-toolbar-group">
            <div style={{ minWidth: 220, flex: 1, maxWidth: 320 }}>
              <SearchInput
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search photos by title or caption..."
              />
            </div>
            <div style={{ width: 165 }}>
              <Select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                options={[{ value: "all", label: "All categories" }, ...GALLERY_CATEGORIES]}
              />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 12, color: "#6E655A" }}>Bulk upload category:</span>
            <div style={{ width: 140 }}>
              <Select
                value={bulkCategory}
                onChange={(e) => setBulkCategory(e.target.value)}
                options={GALLERY_CATEGORIES}
              />
            </div>
          </div>
        </div>

        {loading ? (
          <PageSkeleton rows={4} />
        ) : error ? (
          <ErrorState description={error} onRetry={loadGallery} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Images size={20} />}
            title="No gallery photos yet"
            description="Upload single photos or select multiple images using Bulk Upload."
            action={
              <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={openCreate}>
                Add First Photo
              </Button>
            }
          />
        ) : (
          <div className="za-asset-grid">
            {items.map((item, idx) => (
              <div key={item.id} className="za-asset-card">
                <div className="za-asset-thumb" style={{ aspectRatio: "4 / 3", height: "auto" }}>
                  <img
                    src={cmsApi.getMediaUrl(item.image)}
                    alt={item.alt_text || item.title || "Gallery photo"}
                  />
                </div>
                <div className="za-asset-body">
                  <div style={{ fontWeight: 600, fontSize: 13, color: "#171717" }}>
                    {item.title || "Untitled Photo"}
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <Badge variant="neutral">{item.category}</Badge>
                    <Badge variant={item.is_visible && item.status === "published" ? "success" : "warning"}>
                      {item.is_visible && item.status === "published" ? "Visible" : "Hidden"}
                    </Badge>
                  </div>
                  {item.caption && (
                    <div style={{ fontSize: 12, color: "#6E655A", lineHeight: 1.4 }}>
                      {item.caption.slice(0, 72)}
                      {item.caption.length > 72 ? "..." : ""}
                    </div>
                  )}
                </div>
                <div className="za-asset-footer">
                  <div style={{ display: "flex", gap: 2 }}>
                    <Button
                      size="sm"
                      variant="ghost"
                      iconOnly
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, -1)}
                      icon={<ArrowLeft size={13} />}
                      aria-label="Move earlier"
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      iconOnly
                      disabled={idx === items.length - 1}
                      onClick={() => handleMove(idx, 1)}
                      icon={<ArrowRight size={13} />}
                      aria-label="Move later"
                    />
                  </div>
                  <div style={{ display: "flex", gap: 4 }}>
                    <Button
                      size="sm"
                      variant="ghost"
                      iconOnly
                      icon={<Eye size={14} />}
                      onClick={() => setPreviewItem(item)}
                      aria-label="Preview"
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      iconOnly
                      icon={<Edit2 size={14} />}
                      onClick={() => openEdit(item)}
                      aria-label="Edit"
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      iconOnly
                      icon={<Trash2 size={14} />}
                      onClick={() => setDeleteTarget(item)}
                      aria-label="Delete"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={editingId ? "Edit Gallery Photo" : "Add Gallery Photo"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" loading={saving} onClick={handleSave}>
              {editingId ? "Save Changes" : "Upload Photo"}
            </Button>
          </>
        }
      >
        <form className="za-form-stack" onSubmit={handleSave}>
          <ImageField
            label="Photo"
            value={form.imageUrl}
            file={form.imageFile}
            allowLibrary={false}
            onFileChange={(f) => setForm({ ...form, imageFile: f })}
          />
          <div className="za-form-row">
            <Input
              label="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <Select
              label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              options={GALLERY_CATEGORIES}
            />
          </div>
          <Input
            label="Alt Text (Accessibility & SEO)"
            value={form.alt_text}
            onChange={(e) => setForm({ ...form, alt_text: e.target.value })}
          />
          <Textarea
            label="Caption"
            rows={2}
            value={form.caption}
            onChange={(e) => setForm({ ...form, caption: e.target.value })}
          />
          <div className="za-form-row">
            <Input
              label="Date Taken (Optional)"
              type="date"
              value={form.date_taken || ""}
              onChange={(e) => setForm({ ...form, date_taken: e.target.value })}
            />
            <Input
              label="Display Order"
              type="number"
              value={form.display_order}
              onChange={(e) => setForm({ ...form, display_order: e.target.value })}
            />
          </div>
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            <Switch
              checked={form.is_visible}
              onChange={(val) => setForm({ ...form, is_visible: val })}
              label="Visible in Gallery"
            />
            <Switch
              checked={form.is_featured}
              onChange={(val) => setForm({ ...form, is_featured: val })}
              label="Featured"
            />
          </div>
        </form>
      </Dialog>

      <Dialog
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title={previewItem?.title || "Photo Preview"}
        size="lg"
      >
        {previewItem && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <img
              src={cmsApi.getMediaUrl(previewItem.image)}
              alt={previewItem.alt_text || previewItem.title}
              style={{
                width: "100%",
                maxHeight: "60vh",
                objectFit: "contain",
                borderRadius: 10,
                backgroundColor: "#F5F1EA",
              }}
            />
            {previewItem.caption && <p>{previewItem.caption}</p>}
          </div>
        )}
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete gallery photo?"
        description="This permanently deletes the photo from the gallery."
        confirmLabel="Delete"
        destructive
      />
    </div>
  );
};

export default AdminGalleryPage;
