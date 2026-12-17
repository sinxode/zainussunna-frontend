import React, { useEffect, useState, useCallback } from "react";
import { Plus, Trash2, Users, ExternalLink, LayoutGrid, List as ListIcon, Star } from "lucide-react";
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
  Textarea,
  useToast,
} from "../components/ui";

const EMPTY_FACULTY = {
  name: "",
  role: "",
  qualification: "",
  specialization: "",
  bio: "",
  phone: "",
  email: "",
  display_order: 0,
  status: "active",
  is_visible: true,
  is_featured: false,
  publish_status: "published",
  photoUrl: "",
  photoFile: null,
};

export const AdminFacultyPage = () => {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [faculty, setFaculty] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState("grid");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FACULTY);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadFaculty = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await cmsApi.getFaculty({
        page,
        search,
        status: statusFilter !== "all" ? statusFilter : "",
      });
      setFaculty(res?.results || res || []);
      setTotalCount(res?.count ?? (res?.results || res || []).length);
    } catch (err) {
      setError(err?.message || "Failed to load faculty directory.");
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    loadFaculty();
  }, [loadFaculty]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FACULTY);
    setDialogOpen(true);
  };

  const openEdit = (row) => {
    setEditingId(row.id);
    setForm({
      name: row.name || "",
      role: row.role || "",
      qualification: row.qualification || "",
      specialization: row.specialization || "",
      bio: row.bio || "",
      phone: row.phone || "",
      email: row.email || "",
      display_order: row.display_order ?? 0,
      status: row.status || "active",
      is_visible: row.is_visible !== false,
      is_featured: Boolean(row.is_featured),
      publish_status: row.publish_status || "published",
      photoUrl: row.photo || "",
      photoFile: null,
    });
    setDialogOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.role.trim()) {
      addToast({ type: "warning", title: "Name and designation are required" });
      return;
    }

    const payload = {
      name: form.name.trim(),
      role: form.role.trim(),
      qualification: form.qualification.trim(),
      specialization: form.specialization.trim(),
      bio: form.bio.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      display_order: Number(form.display_order) || 0,
      status: form.status,
      is_visible: Boolean(form.is_visible),
      is_featured: Boolean(form.is_featured),
      publish_status: form.publish_status,
    };
    if (form.photoFile instanceof File) {
      payload.photo = form.photoFile;
    }

    setSaving(true);
    try {
      if (editingId) {
        await cmsApi.updateFaculty(editingId, payload);
        addToast({ type: "success", title: "Faculty profile updated" });
      } else {
        await cmsApi.createFaculty(payload);
        addToast({ type: "success", title: "Faculty member added" });
      }
      setDialogOpen(false);
      loadFaculty();
    } catch (err) {
      addToast({ type: "error", title: "Save failed", description: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await cmsApi.deleteFaculty(deleteTarget.id);
      addToast({ type: "success", title: `Removed "${deleteTarget.name}"` });
      setDeleteTarget(null);
      loadFaculty();
    } catch (err) {
      addToast({ type: "error", title: "Cannot remove faculty member", description: err.message });
      setDeleteTarget(null);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <PageHeader
        title="Faculty"
        subtitle="Manage faculty profiles, designations, qualifications, biographies, and directory visibility."
        actions={
          <>
            <a href={cmsApi.getPublicSiteUrl("/faculty")} target="_blank" rel="noopener noreferrer" className="za-btn za-btn-secondary za-btn-sm">
              <span>Preview Faculty</span>
              <ExternalLink size={14} />
            </a>
            <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={openCreate}>
              Add Faculty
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
                placeholder="Search by name, role, qualification..."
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
                  { value: "all", label: "All status" },
                  { value: "active", label: "Active" },
                  { value: "inactive", label: "Inactive" },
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
              aria-label="Profile cards view"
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
          <ErrorState description={error} onRetry={loadFaculty} />
        ) : faculty.length === 0 ? (
          <EmptyState
            icon={<Users size={22} />}
            title="No faculty members found"
            description="Add a faculty profile to showcase educators on the Academy website."
            action={
              <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={openCreate}>
                Add Faculty
              </Button>
            }
          />
        ) : viewMode === "grid" ? (
          <div className="za-card-grid">
            {faculty.map((row) => (
              <div key={row.id} className="za-faculty-card">
                <div className="za-faculty-head">
                  <div className="za-faculty-avatar">
                    {row.photo ? (
                      <img src={cmsApi.getMediaUrl(row.photo)} alt={row.name} />
                    ) : (
                      <Users size={22} style={{ color: "var(--za-fg-muted)" }} />
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: 15,
                        color: "var(--za-fg)",
                        fontFamily: '"DMSans", sans-serif',
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {row.name}
                    </div>
                    <div style={{ fontSize: 12.5, color: "var(--za-fg-secondary)", marginTop: 2 }}>
                      {row.role}
                    </div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
                      <Badge variant={row.status === "active" && row.is_visible ? "success" : "warning"} dot>
                        {row.status === "active" && row.is_visible ? "Visible" : "Hidden"}
                      </Badge>
                      {row.is_featured && (
                        <Badge variant="accent">
                          <Star size={10} />
                          <span>Featured</span>
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
                  {row.qualification && (
                    <div style={{ fontSize: 12, color: "var(--za-fg-secondary)" }}>
                      <strong>Qualification:</strong> {row.qualification}
                    </div>
                  )}
                  {row.specialization && (
                    <div style={{ fontSize: 12, color: "var(--za-fg-secondary)" }}>
                      <strong>Specialization:</strong> {row.specialization}
                    </div>
                  )}
                  {row.bio && (
                    <p
                      style={{
                        fontSize: 12.5,
                        color: "var(--za-fg-muted)",
                        lineHeight: 1.45,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {row.bio}
                    </p>
                  )}
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingTop: 12,
                    borderTop: "1px solid var(--za-border-subtle)",
                  }}
                >
                  <span style={{ fontSize: 12, color: "var(--za-fg-muted)" }}>
                    Order #{row.display_order ?? 0}
                  </span>
                  <div style={{ display: "inline-flex", gap: 6 }}>
                    <Button size="sm" variant="secondary" onClick={() => openEdit(row)}>
                      Edit Profile
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      iconOnly
                      icon={<Trash2 size={14} />}
                      onClick={() => setDeleteTarget(row)}
                      aria-label="Delete faculty"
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
                label: "Faculty Member",
                render: (row) => (
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: "50%",
                        backgroundColor: "var(--za-bg)",
                        border: "1px solid var(--za-border)",
                        overflow: "hidden",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      {row.photo ? (
                        <img
                          src={cmsApi.getMediaUrl(row.photo)}
                          alt={row.name}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      ) : (
                        <Users size={16} style={{ color: "var(--za-fg-muted)" }} />
                      )}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, color: "var(--za-fg)" }}>{row.name}</div>
                      <div style={{ fontSize: 12, color: "var(--za-fg-secondary)" }}>{row.role}</div>
                    </div>
                  </div>
                ),
              },
              { key: "qualification", label: "Qualification", render: (r) => r.qualification || "—" },
              {
                key: "status",
                label: "Visibility",
                render: (row) => (
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <Badge variant={row.status === "active" && row.is_visible ? "success" : "warning"} dot>
                      {row.status === "active" && row.is_visible ? "Visible" : "Hidden"}
                    </Badge>
                    {row.is_featured && <Badge variant="accent">Featured</Badge>}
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
                      aria-label="Delete faculty"
                    />
                  </div>
                ),
              },
            ]}
            data={faculty}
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
        title={editingId ? `Edit Faculty: ${form.name}` : "Add Faculty Member"}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" loading={saving} onClick={handleSave}>
              {editingId ? "Save Changes" : "Add Faculty"}
            </Button>
          </>
        }
      >
        <form className="za-form-stack" onSubmit={handleSave}>
          <ImageField
            label="Profile Photograph"
            value={form.photoUrl}
            file={form.photoFile}
            allowLibrary={false}
            onFileChange={(f) => setForm({ ...form, photoFile: f })}
          />
          <div className="za-form-row">
            <Input
              label="Full Name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Input
              label="Designation / Role"
              required
              placeholder="e.g., Senior Lecturer"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            />
          </div>
          <div className="za-form-row">
            <Input
              label="Qualifications"
              placeholder="e.g., Alim, Hafiz"
              value={form.qualification}
              onChange={(e) => setForm({ ...form, qualification: e.target.value })}
            />
            <Input
              label="Specialization"
              placeholder="e.g., Fiqh, Arabic Grammar"
              value={form.specialization}
              onChange={(e) => setForm({ ...form, specialization: e.target.value })}
            />
          </div>
          <Textarea
            label="Biography"
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
          />
          <div className="za-form-row">
            <Input
              label="Phone (Optional)"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <Input
              label="Email (Optional)"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="za-form-row">
            <Input
              label="Display Order"
              type="number"
              value={form.display_order}
              onChange={(e) => setForm({ ...form, display_order: e.target.value })}
            />
            <Select
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              options={[
                { value: "active", label: "Active" },
                { value: "inactive", label: "Inactive" },
              ]}
            />
          </div>
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            <Switch
              checked={form.is_visible}
              onChange={(val) => setForm({ ...form, is_visible: val })}
              label="Visible on Public Directory"
            />
            <Switch
              checked={form.is_featured}
              onChange={(val) => setForm({ ...form, is_featured: val })}
              label="Featured on Homepage"
            />
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={`Remove "${deleteTarget?.name}"?`}
        description="If academic classes or marks reference this faculty account, deletion is protected safely."
        confirmLabel="Remove"
        destructive
      />
    </div>
  );
};

export default AdminFacultyPage;
