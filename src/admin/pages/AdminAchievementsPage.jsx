import React, { useEffect, useState, useCallback } from "react";
import { Plus, Trash2, Trophy, ExternalLink, Star, Calendar } from "lucide-react";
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
  Tabs,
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

  const totalPages = Math.max(1, Math.ceil(totalCount / 20));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <PageHeader
        title="Achievements"
        subtitle="Showcase student milestones, awards, featured highlights, and recognition order."
        actions={
          <>
            <a href={cmsApi.getPublicSiteUrl("/achievements")} target="_blank" rel="noopener noreferrer" className="za-btn za-btn-secondary za-btn-sm">
              <span>Preview Achievements</span>
              <ExternalLink size={14} />
            </a>
            <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={openCreate}>
              Add Achievement
            </Button>
          </>
        }
      />

      {!loading && !error && items.some((i) => i.is_featured) && (() => {
        const featured = items.find((i) => i.is_featured);
        return (
          <section className="za-spotlight-banner">
            <div className="za-spotlight-media">
              {featured.image ? (
                <img src={cmsApi.getMediaUrl(featured.image)} alt={featured.title} />
              ) : (
                <Trophy size={32} style={{ color: "var(--za-accent-deep)" }} />
              )}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <Badge variant="accent">
                  <Star size={11} />
                  <span>Featured Spotlight</span>
                </Badge>
                <Badge variant="neutral">{featured.category}</Badge>
                <span style={{ fontSize: 12, color: "var(--za-fg-muted)" }}>{featured.date}</span>
              </div>
              <h2 style={{ fontFamily: '"DMSans", sans-serif', fontSize: 19, fontWeight: 700, color: "var(--za-fg)" }}>
                {featured.title}
              </h2>
              {featured.description && (
                <p style={{ fontSize: 13.5, color: "var(--za-fg-secondary)", lineHeight: 1.5 }}>
                  {featured.description}
                </p>
              )}
              <div>
                <Button size="sm" variant="secondary" onClick={() => openEdit(featured)}>
                  Edit Featured Milestone
                </Button>
              </div>
            </div>
          </section>
        );
      })()}

      <Panel>
        <div className="za-toolbar">
          <Tabs
            activeTab={category}
            onChange={(val) => {
              setCategory(val);
              setPage(1);
            }}
            tabs={[
              { id: "all", label: "All Categories" },
              { id: "academic", label: "Academic" },
              { id: "hifz", label: "Hifz Completion" },
              { id: "competition", label: "Competition" },
            ]}
          />
          <div style={{ minWidth: 220, flex: 1, maxWidth: 300 }}>
            <SearchInput
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search achievements..."
            />
          </div>
        </div>

        {loading ? (
          <PageSkeleton rows={4} />
        ) : error ? (
          <ErrorState description={error} onRetry={loadAchievements} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Trophy size={22} />}
            title="No achievements found"
            description="Add an academy achievement or milestone to feature it on the public website."
            action={
              <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={openCreate}>
                Add Achievement
              </Button>
            }
          />
        ) : (
          <>
            <div className="za-card-grid">
              {items.map((row) => (
                <div key={row.id} className="za-showcase-card">
                  <div className="za-showcase-media">
                    {row.image ? (
                      <img src={cmsApi.getMediaUrl(row.image)} alt={row.title} />
                    ) : (
                      <Trophy size={28} style={{ color: "var(--za-fg-muted)" }} />
                    )}
                    <div className="za-showcase-badge-tl">
                      <Badge variant={row.status === "published" && row.is_visible ? "success" : "warning"} dot>
                        {row.status === "published" && row.is_visible ? "Visible" : "Hidden / Draft"}
                      </Badge>
                    </div>
                    {row.is_featured && (
                      <div className="za-showcase-badge-tr">
                        <Badge variant="accent">
                          <Star size={10} />
                          <span>Featured</span>
                        </Badge>
                      </div>
                    )}
                  </div>
                  <div className="za-showcase-body">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                      <Badge variant="neutral">{row.category}</Badge>
                      <span style={{ fontSize: 11.5, color: "var(--za-fg-muted)", display: "inline-flex", alignItems: "center", gap: 4 }}>
                        <Calendar size={12} /> {row.date}
                      </span>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 15, color: "var(--za-fg)", fontFamily: '"DMSans", sans-serif' }}>
                      {row.title}
                    </div>
                    {row.description && (
                      <p
                        style={{
                          fontSize: 12.5,
                          color: "var(--za-fg-secondary)",
                          lineHeight: 1.45,
                          display: "-webkit-box",
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {row.description}
                      </p>
                    )}
                  </div>
                  <div className="za-showcase-footer">
                    <span style={{ fontSize: 12, color: "var(--za-fg-muted)" }}>
                      Order #{row.display_order ?? 0}
                    </span>
                    <div style={{ display: "inline-flex", gap: 6 }}>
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
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="za-table-pagination">
                <span>Page {page} of {totalPages} · {totalCount} total</span>
                <div style={{ display: "flex", gap: 6 }}>
                  <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                    Previous
                  </Button>
                  <Button size="sm" variant="secondary" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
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
