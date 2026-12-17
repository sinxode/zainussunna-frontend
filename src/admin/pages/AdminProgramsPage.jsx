import React, { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Plus,
  Trash2,
  BookOpen,
  ExternalLink,
  LayoutGrid,
  List as ListIcon,
  Clock,
  GraduationCap,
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

const EMPTY_FORM = {
  name: "",
  slug: "",
  subtitle: "",
  short_description: "",
  description: "",
  duration: "",
  eligibility: "",
  medium: "",
  min_age: 10,
  max_age: 18,
  display_order: 0,
  is_active: true,
  status: "published",
  curriculumText: "",
  outcomesText: "",
  faqItems: [],
  meta_title: "",
  meta_description: "",
  imageUrl: "",
  imageFile: null,
};

export const AdminProgramsPage = () => {
  const { addToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [programs, setPrograms] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [ordering, setOrdering] = useState("display_order");
  const [viewMode, setViewMode] = useState("grid");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogTab, setDialogTab] = useState("basics");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadPrograms = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await cmsApi.getPrograms({
        page,
        search,
        status: statusFilter !== "all" ? statusFilter : "",
        ordering,
      });
      setPrograms(res?.results || res || []);
      setTotalCount(res?.count ?? (res?.results || res || []).length);
    } catch (err) {
      setError(err?.message || "Failed to load programs.");
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, ordering]);

  useEffect(() => {
    loadPrograms();
  }, [loadPrograms]);

  useEffect(() => {
    if (searchParams.get("create") === "1") {
      setEditingId(null);
      setForm(EMPTY_FORM);
      setDialogTab("basics");
      setDialogOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setDialogTab("basics");
    setDialogOpen(true);
  };

  const openEdit = (row) => {
    setEditingId(row.id);
    setForm({
      name: row.name || "",
      slug: row.slug || "",
      subtitle: row.subtitle || "",
      short_description: row.short_description || "",
      description: row.description || "",
      duration: row.duration || row.config?.duration || "",
      eligibility: row.eligibility || "",
      medium: row.medium || "",
      min_age: row.min_age ?? 10,
      max_age: row.max_age ?? 18,
      display_order: row.display_order ?? 0,
      is_active: Boolean(row.is_active),
      status: row.status || "published",
      curriculumText: Array.isArray(row.curriculum) ? row.curriculum.join("\n") : "",
      outcomesText: Array.isArray(row.outcomes) ? row.outcomes.join("\n") : "",
      faqItems: Array.isArray(row.faq) ? row.faq : [],
      meta_title: row.meta_title || "",
      meta_description: row.meta_description || "",
      imageUrl: row.image || "",
      imageFile: null,
    });
    setDialogTab("basics");
    setDialogOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      addToast({ type: "warning", title: "Program name is required" });
      return;
    }

    const payload = {
      name: form.name.trim(),
      slug:
        form.slug.trim() ||
        form.name
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, ""),
      subtitle: form.subtitle.trim(),
      short_description: form.short_description.trim(),
      description: form.description.trim(),
      duration: form.duration.trim(),
      eligibility: form.eligibility.trim(),
      medium: form.medium.trim(),
      min_age: Number(form.min_age) || 10,
      max_age: Number(form.max_age) || 18,
      display_order: Number(form.display_order) || 0,
      is_active: Boolean(form.is_active),
      status: form.status,
      curriculum: form.curriculumText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      outcomes: form.outcomesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      faq: (form.faqItems || []).filter((f) => (f.q || "").trim() || (f.a || "").trim()),
      meta_title: form.meta_title.trim(),
      meta_description: form.meta_description.trim(),
    };
    if (form.imageFile instanceof File) {
      payload.image = form.imageFile;
    }

    setSaving(true);
    try {
      if (editingId) {
        await cmsApi.updateProgram(editingId, payload);
        addToast({ type: "success", title: "Program updated" });
      } else {
        await cmsApi.createProgram(payload);
        addToast({ type: "success", title: "Program created" });
      }
      setDialogOpen(false);
      loadPrograms();
    } catch (err) {
      addToast({ type: "error", title: "Save failed", description: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await cmsApi.deleteProgram(deleteTarget.id);
      addToast({ type: "success", title: `Deleted "${deleteTarget.name}"` });
      setDeleteTarget(null);
      loadPrograms();
    } catch (err) {
      addToast({ type: "error", title: "Cannot delete program", description: err.message });
      setDeleteTarget(null);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <PageHeader
        title="Programs"
        subtitle="Manage academic programs, curriculum, eligibility, FAQs, and admission age criteria."
        actions={
          <>
            <a href={cmsApi.getPublicSiteUrl("/programs")} target="_blank" rel="noopener noreferrer" className="za-btn za-btn-secondary za-btn-sm">
              <span>Preview Programs</span>
              <ExternalLink size={14} />
            </a>
            <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={openCreate}>
              Add Program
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
                placeholder="Search programs..."
              />
            </div>
            <div style={{ width: 150 }}>
              <Select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                options={[
                  { value: "all", label: "All statuses" },
                  { value: "published", label: "Published" },
                  { value: "draft", label: "Draft" },
                ]}
              />
            </div>
            <div style={{ width: 195 }}>
              <Select
                value={ordering}
                onChange={(e) => setOrdering(e.target.value)}
                options={[
                  { value: "display_order", label: "Order: Display" },
                  { value: "name", label: "Order: Name A-Z" },
                  { value: "-updated_at", label: "Order: Recent" },
                ]}
              />
            </div>
          </div>

          <div style={{ display: "inline-flex", border: "1px solid var(--za-border)", borderRadius: 10, overflow: "hidden" }}>
            <Button
              size="sm"
              variant={viewMode === "grid" ? "primary" : "ghost"}
              iconOnly
              icon={<LayoutGrid size={15} />}
              onClick={() => setViewMode("grid")}
              aria-label="Cards view"
            />
            <Button
              size="sm"
              variant={viewMode === "table" ? "primary" : "ghost"}
              iconOnly
              icon={<ListIcon size={15} />}
              onClick={() => setViewMode("table")}
              aria-label="Table view"
            />
          </div>
        </div>

        {loading ? (
          <PageSkeleton rows={4} />
        ) : error ? (
          <ErrorState description={error} onRetry={loadPrograms} />
        ) : programs.length === 0 ? (
          <EmptyState
            icon={<BookOpen size={22} />}
            title="No programs found"
            description="Add an academic program track to manage its curriculum, eligibility, and FAQs."
            action={
              <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={openCreate}>
                Add Program
              </Button>
            }
          />
        ) : viewMode === "grid" ? (
          <div className="za-card-grid">
            {programs.map((row) => (
              <div key={row.id} className="za-showcase-card">
                <div className="za-showcase-media">
                  {row.image ? (
                    <img src={cmsApi.getMediaUrl(row.image)} alt={row.name} />
                  ) : (
                    <BookOpen size={28} style={{ color: "var(--za-fg-muted)" }} />
                  )}
                  <div className="za-showcase-badge-tl">
                    <Badge variant={row.status === "published" ? "success" : "warning"} dot>
                      {row.status}
                    </Badge>
                  </div>
                  <div className="za-showcase-badge-tr">
                    <Badge variant={row.is_active ? "accent" : "danger"}>
                      {row.is_active ? "Admissions Open" : "Closed"}
                    </Badge>
                  </div>
                </div>
                <div className="za-showcase-body">
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: "var(--za-fg)", fontFamily: '"DMSans", sans-serif' }}>
                      {row.name}
                    </div>
                    <div style={{ fontSize: 12.5, color: "var(--za-fg-secondary)", marginTop: 2 }}>
                      /{row.slug} {row.subtitle ? `· ${row.subtitle}` : ""}
                    </div>
                  </div>
                  {row.short_description && (
                    <p style={{ fontSize: 13, color: "var(--za-fg-secondary)", lineHeight: 1.45 }}>
                      {row.short_description}
                    </p>
                  )}
                  {Array.isArray(row.curriculum) && row.curriculum.length > 0 && (
                    <div style={{ display: "flex", gap: 5, flexWrap: "wrap", paddingTop: 2 }}>
                      {row.curriculum.slice(0, 3).map((topic, tIdx) => (
                        <span
                          key={tIdx}
                          style={{
                            fontSize: 11,
                            padding: "2px 8px",
                            borderRadius: 9999,
                            backgroundColor: "var(--za-surface-tertiary)",
                            color: "var(--za-fg-secondary)",
                            fontWeight: 500,
                          }}
                        >
                          {topic}
                        </span>
                      ))}
                      {row.curriculum.length > 3 && (
                        <span style={{ fontSize: 11, color: "var(--za-fg-muted)", padding: "2px 4px" }}>
                          +{row.curriculum.length - 3} more
                        </span>
                      )}
                    </div>
                  )}
                  <div style={{ display: "flex", gap: 12, flexWrap: "wrap", fontSize: 12, color: "var(--za-fg-muted)", marginTop: "auto", paddingTop: 4 }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <GraduationCap size={13} /> {row.min_age}–{row.max_age} yrs
                    </span>
                    {(row.duration || row.config?.duration) && (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                        <Clock size={13} /> {row.duration || row.config?.duration}
                      </span>
                    )}
                    <span>{Array.isArray(row.curriculum) ? row.curriculum.length : 0} subjects</span>
                  </div>
                </div>
                <div className="za-showcase-footer">
                  <span style={{ fontSize: 12, color: "var(--za-fg-muted)" }}>
                    Order #{row.display_order ?? 0}
                  </span>
                  <div style={{ display: "inline-flex", gap: 6 }}>
                    <Button size="sm" variant="secondary" onClick={() => openEdit(row)}>
                      Edit Program
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      iconOnly
                      icon={<Trash2 size={14} />}
                      onClick={() => setDeleteTarget(row)}
                      aria-label="Delete program"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <DataTable
            columns={[
              {
                key: "name",
                label: "Program",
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
                        flexShrink: 0,
                      }}
                    >
                      {row.image ? (
                        <img
                          src={cmsApi.getMediaUrl(row.image)}
                          alt={row.name}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      ) : (
                        <BookOpen size={16} style={{ color: "var(--za-fg-muted)" }} />
                      )}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, color: "var(--za-fg)" }}>{row.name}</div>
                      <div style={{ fontSize: 12, color: "var(--za-fg-secondary)" }}>
                        /{row.slug} {row.subtitle ? `· ${row.subtitle}` : ""}
                      </div>
                    </div>
                  </div>
                ),
              },
              {
                key: "age",
                label: "Age Range",
                render: (row) => `${row.min_age} – ${row.max_age} yrs`,
              },
              {
                key: "status",
                label: "Status",
                render: (row) => (
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <Badge variant={row.status === "published" ? "success" : "warning"} dot>
                      {row.status}
                    </Badge>
                    <Badge variant={row.is_active ? "accent" : "danger"}>
                      {row.is_active ? "Admissions Open" : "Inactive"}
                    </Badge>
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
                      aria-label="Delete program"
                    />
                  </div>
                ),
              },
            ]}
            data={programs}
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
        title={editingId ? `Edit Program: ${form.name}` : "Create Program"}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" loading={saving} onClick={handleSave}>
              {editingId ? "Save Changes" : "Create Program"}
            </Button>
          </>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Tabs
            activeTab={dialogTab}
            onChange={setDialogTab}
            tabs={[
              { id: "basics", label: "Basics" },
              { id: "curriculum", label: "Curriculum & FAQs", count: form.faqItems.length },
              { id: "seo", label: "Status & SEO" },
            ]}
          />

          <form className="za-form-stack" onSubmit={handleSave}>
            {dialogTab === "basics" && (
              <>
                <div className="za-form-row">
                  <Input
                    label="Program Name"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                  <Input
                    label="Slug"
                    required
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  />
                </div>
                <div className="za-form-row">
                  <Input
                    label="Subtitle"
                    value={form.subtitle}
                    onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  />
                  <Input
                    label="Duration"
                    placeholder="e.g. 4-6 Years"
                    value={form.duration}
                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  />
                </div>
                <div className="za-form-row">
                  <Input
                    label="Eligibility"
                    placeholder="e.g. Aged 12-18"
                    value={form.eligibility}
                    onChange={(e) => setForm({ ...form, eligibility: e.target.value })}
                  />
                  <Input
                    label="Medium of Instruction"
                    placeholder="e.g. Arabic & Malayalam"
                    value={form.medium}
                    onChange={(e) => setForm({ ...form, medium: e.target.value })}
                  />
                </div>
                <Textarea
                  label="Short Description"
                  rows={2}
                  value={form.short_description}
                  onChange={(e) => setForm({ ...form, short_description: e.target.value })}
                />
                <Textarea
                  label="Full Description"
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
                <ImageField
                  label="Featured Image"
                  value={form.imageUrl}
                  file={form.imageFile}
                  allowLibrary={false}
                  onFileChange={(f) => setForm({ ...form, imageFile: f })}
                />
                <div className="za-form-row">
                  <Input
                    label="Minimum Age"
                    type="number"
                    value={form.min_age}
                    onChange={(e) => setForm({ ...form, min_age: e.target.value })}
                  />
                  <Input
                    label="Maximum Age"
                    type="number"
                    value={form.max_age}
                    onChange={(e) => setForm({ ...form, max_age: e.target.value })}
                  />
                </div>
              </>
            )}

            {dialogTab === "curriculum" && (
              <>
                <div className="za-form-row">
                  <Textarea
                    label="Curriculum Subjects (one per line)"
                    rows={5}
                    value={form.curriculumText}
                    onChange={(e) => setForm({ ...form, curriculumText: e.target.value })}
                  />
                  <Textarea
                    label="Key Learning Outcomes (one per line)"
                    rows={5}
                    value={form.outcomesText}
                    onChange={(e) => setForm({ ...form, outcomesText: e.target.value })}
                  />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <span className="za-label">Frequently Asked Questions ({form.faqItems.length})</span>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      icon={<Plus size={13} />}
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          faqItems: [...(p.faqItems || []), { q: "", a: "" }],
                        }))
                      }
                    >
                      Add FAQ
                    </Button>
                  </div>
                  {(form.faqItems || []).map((item, idx) => (
                    <div key={idx} className="za-block-card">
                      <div className="za-block-head">
                        <span style={{ fontSize: 12, fontWeight: 600 }}>FAQ #{idx + 1}</span>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          iconOnly
                          icon={<Trash2 size={13} />}
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              faqItems: p.faqItems.filter((_, i) => i !== idx),
                            }))
                          }
                        />
                      </div>
                      <div className="za-block-body">
                        <Input
                          label="Question"
                          value={item.q || ""}
                          onChange={(e) => {
                            const next = [...form.faqItems];
                            next[idx] = { ...item, q: e.target.value };
                            setForm({ ...form, faqItems: next });
                          }}
                        />
                        <Textarea
                          label="Answer"
                          rows={2}
                          value={item.a || ""}
                          onChange={(e) => {
                            const next = [...form.faqItems];
                            next[idx] = { ...item, a: e.target.value };
                            setForm({ ...form, faqItems: next });
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {dialogTab === "seo" && (
              <>
                <div className="za-form-row">
                  <Select
                    label="Publish Status"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    options={[
                      { value: "published", label: "Published" },
                      { value: "draft", label: "Draft" },
                    ]}
                  />
                  <Input
                    label="Display Order"
                    type="number"
                    value={form.display_order}
                    onChange={(e) => setForm({ ...form, display_order: e.target.value })}
                  />
                </div>
                <Switch
                  checked={form.is_active}
                  onChange={(val) => setForm({ ...form, is_active: val })}
                  label="Accepting Admissions (Active)"
                  hint="Controls whether this program appears in admission forms."
                />
                <Input
                  label="SEO Meta Title"
                  value={form.meta_title}
                  onChange={(e) => setForm({ ...form, meta_title: e.target.value })}
                />
                <Textarea
                  label="SEO Meta Description"
                  rows={3}
                  value={form.meta_description}
                  onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
                />
              </>
            )}
          </form>
        </div>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={`Delete "${deleteTarget?.name}"?`}
        description="If admissions or students already reference this program, deletion will be blocked safely so you can set it inactive instead."
        confirmLabel="Delete Program"
        destructive
      />
    </div>
  );
};

export default AdminProgramsPage;
