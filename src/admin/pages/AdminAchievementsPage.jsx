import React, { useEffect, useState, useCallback } from "react";
import { Plus, Trash2, Trophy, ExternalLink } from "lucide-react";
import { cmsApi } from "../services/cmsApi";
import {
  Badge,
  Button,
  ConfirmDialog,
  DataTable,
  Dialog,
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

const EMPTY_ACHIEVEMENT = {
  title: "",
  description: "",
  category: "academic",
  date: new Date().toISOString().slice(0, 10),
  display_order: 0,
  is_visible: true,
  is_featured: false,
  status: "published",
  imageUrl: "",
  imageFile: null,
};

export const AdminAchievementsPage = () => {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [items, setItems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_ACHIEVEMENT);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadAchievements = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await cmsApi.getAchievements({
        page,
        search,
        category: category !== "all" ? category : "",
      });
      setItems(res?.results || res || []);
      setTotalCount(res?.count ?? (res?.results || res || []).length);
    } catch (err) {
      setError(err?.message || "Failed to load achievements.");
    } finally {
      setLoading(false);
    }
  }, [page, search, category]);

  useEffect(() => {
    loadAchievements();
  }, [loadAchievements]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_ACHIEVEMENT);
    setDialogOpen(true);
  };

  const openEdit = (row) => {
    setEditingId(row.id);
    setForm({
      title: row.title || "",
      description: row.description || "",
      category: row.category || "academic",
      date: row.date || new Date().toISOString().slice(0, 10),
      display_order: row.display_order ?? 0,
      is_visible: row.is_visible !== false,
      is_featured: Boolean(row.is_featured),
      status: row.status || "published",
      imageUrl: row.image || "",
      imageFile: null,
    });
    setDialogOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim() || !form.date) {
      addToast({ type: "warning", title: "Title, description, and date are required" });
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      date: form.date,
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
        await cmsApi.updateAchievement(editingId, payload);
        addToast({ type: "success", title: "Achievement updated" });
      } else {
        await cmsApi.createAchievement(payload);
        addToast({ type: "success", title: "Achievement created" });
      }
      setDialogOpen(false);
      loadAchievements();
    } catch (err) {
      addToast({ type: "error", title: "Save failed", description: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await cmsApi.deleteAchievement(deleteTarget.id);
      addToast({ type: "success", title: `Deleted "${deleteTarget.title}"` });
      setDeleteTarget(null);
      loadAchievements();
    } catch (err) {
      addToast({ type: "error", title: "Delete failed", description: err.message });
      setDeleteTarget(null);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <PageHeader
        title="Achievements"
        subtitle="Manage student milestones, awards, featured highlights, and display order."
        actions={
          <>
            <a href="/achievements" target="_blank" rel="noopener noreferrer" className="za-btn za-btn-secondary za-btn-sm">
              <span>Preview Achievements</span>
              <ExternalLink size={14} />
            </a>
            <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={openCreate}>
              Add Achievement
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
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search achievements..."
              />
            </div>
            <div style={{ width: 170 }}>
              <Select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
                options={[
                  { value: "all", label: "All categories" },
                  { value: "academic", label: "Academic" },
                  { value: "hifz", label: "Hifz Completion" },
                  { value: "competition", label: "Competition" },
                ]}
              />
            </div>
          </div>
        </div>

        {loading ? (
          <PageSkeleton rows={4} />
        ) : error ? (
          <ErrorState description={error} onRetry={loadAchievements} />
        ) : (
          <DataTable
            columns={[
              {
                key: "title",
                label: "Achievement",
                render: (row) => (
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 8,
                        backgroundColor: "#F5F1EA",
                        border: "1px solid #E7DED0",
                        overflow: "hidden",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      {row.image ? (
                        <img
                          src={cmsApi.getMediaUrl(row.image)}
                          alt={row.title}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      ) : (
                        <Trophy size={16} style={{ color: "#6E655A" }} />
                      )}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, color: "#171717" }}>{row.title}</div>
                      <div style={{ fontSize: 12, color: "#6E655A" }}>
                        {row.category} · {row.date}
                      </div>
                    </div>
                  </div>
                ),
              },
              {
                key: "status",
                label: "Status",
                render: (row) => (
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <Badge variant={row.status === "published" && row.is_visible ? "success" : "warning"} dot>
                      {row.status === "published" && row.is_visible ? "Visible" : "Hidden / Draft"}
                    </Badge>
                    {row.is_featured && <Badge variant="dark">Featured</Badge>}
                  </div>
                ),
              },
              { key: "display_order", label: "Order" },
              {
                key: "actions",
                label: "",
                align: "right",
                render: (row) => (
                  <div style={{ display: "inline-flex", gap: 6 }} onClick={(e) => e.stopPropagation()}>
                    <Button size="sm" variant="secondary" onClick={() => openEdit(row)}>
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      iconOnly
                      icon={<Trash2 size={14} />}
                      onClick={() => setDeleteTarget(row)}
                      aria-label="Delete achievement"
                    />
                  </div>
                ),
              },
            ]}
            data={items}
            onRowClick={openEdit}
            pagination={{
              page,
              totalPages: Math.max(1, Math.ceil(totalCount / 20)),
              totalItems: totalCount,
              onPageChange: setPage,
            }}
          />
        )}
      </Panel>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={editingId ? "Edit Achievement" : "Add Achievement"}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" loading={saving} onClick={handleSave}>
              {editingId ? "Save Changes" : "Create Achievement"}
            </Button>
          </>
        }
      >
        <form className="za-form-stack" onSubmit={handleSave}>
          <Input
            label="Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <Textarea
            label="Description"
            required
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <div className="za-form-row">
            <Select
              label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              options={[
                { value: "academic", label: "Academic" },
                { value: "hifz", label: "Hifz Completion" },
                { value: "competition", label: "Competition" },
              ]}
            />
            <Input
              label="Achievement Date"
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>
          <ImageField
            label="Achievement Image"
            value={form.imageUrl}
            file={form.imageFile}
            allowLibrary={false}
            onFileChange={(f) => setForm({ ...form, imageFile: f })}
          />
          <div className="za-form-row">
            <Input
              label="Display Order"
              type="number"
              value={form.display_order}
              onChange={(e) => setForm({ ...form, display_order: e.target.value })}
            />
            <Select
              label="Publish Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              options={[
                { value: "published", label: "Published" },
                { value: "draft", label: "Draft" },
              ]}
            />
          </div>
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            <Switch
              checked={form.is_visible}
              onChange={(val) => setForm({ ...form, is_visible: val })}
              label="Visible on Public Site"
            />
            <Switch
              checked={form.is_featured}
              onChange={(val) => setForm({ ...form, is_featured: val })}
              label="Featured Highlight"
            />
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={`Delete "${deleteTarget?.title}"?`}
        description="This permanently removes this achievement from the database."
        confirmLabel="Delete"
        destructive
      />
    </div>
  );
};

export default AdminAchievementsPage;
