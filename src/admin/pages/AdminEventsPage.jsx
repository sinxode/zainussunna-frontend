import React, { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { Archive, MapPin, Plus, Send, Trash2 } from "lucide-react";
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
  Tabs,
  Textarea,
  useToast,
} from "../components/ui";

const EMPTY_EVENT = {
  title: "",
  slug: "",
  event_type: "event",
  summary: "",
  description: "",
  start_date: "",
  end_date: "",
  location: "",
  cta_label: "",
  cta_url: "",
  is_featured: false,
  status: "draft",
  is_active: true,
  display_order: 0,
  imageUrl: "",
  imageFile: null,
};

function toDateTimeLocal(iso) {
  if (!iso) return "";
  return iso.slice(0, 16);
}

export const AdminEventsPage = () => {
  const { addToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_EVENT);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await cmsApi.getEvents({
        search,
        status: statusFilter !== "all" ? statusFilter : "",
        event_type: typeFilter !== "all" ? typeFilter : "",
        page_size: 100,
      });
      setEvents(res?.results || res || []);
    } catch (err) {
      setError(err?.message || "Failed to load events.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, typeFilter]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  useEffect(() => {
    if (searchParams.get("create") === "1") {
      setEditingId(null);
      setForm({
        ...EMPTY_EVENT,
        start_date: new Date().toISOString().slice(0, 16),
      });
      setDialogOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_EVENT,
      start_date: new Date().toISOString().slice(0, 16),
    });
    setDialogOpen(true);
  };

  const openEdit = (row) => {
    setEditingId(row.id);
    setForm({
      title: row.title || "",
      slug: row.slug || "",
      event_type: row.event_type || "event",
      summary: row.summary || "",
      description: row.description || "",
      start_date: toDateTimeLocal(row.start_date),
      end_date: toDateTimeLocal(row.end_date),
      location: row.location || "",
      cta_label: row.cta_label || "",
      cta_url: row.cta_url || "",
      is_featured: Boolean(row.is_featured),
      status: row.status || "draft",
      is_active: row.is_active !== false,
      display_order: row.display_order ?? 0,
      imageUrl: row.image || "",
      imageFile: null,
    });
    setDialogOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.start_date) {
      addToast({ type: "warning", title: "Title and start date are required" });
      return;
    }

    const payload = {
      title: form.title.trim(),
      slug:
        form.slug.trim() ||
        form.title
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, ""),
      event_type: form.event_type,
      summary: form.summary.trim(),
      description: form.description.trim(),
      start_date: new Date(form.start_date).toISOString(),
      end_date: form.end_date ? new Date(form.end_date).toISOString() : null,
      location: form.location.trim(),
      cta_label: form.cta_label.trim(),
      cta_url: form.cta_url.trim(),
      is_featured: Boolean(form.is_featured),
      status: form.status,
      is_active: Boolean(form.is_active),
      display_order: Number(form.display_order) || 0,
    };
    if (form.imageFile instanceof File) {
      payload.image = form.imageFile;
    }

    setSaving(true);
    try {
      if (editingId) {
        await cmsApi.updateEvent(editingId, payload);
        addToast({ type: "success", title: "Event updated" });
      } else {
        await cmsApi.createEvent(payload);
        addToast({ type: "success", title: "Event created" });
      }
      setDialogOpen(false);
      loadEvents();
    } catch (err) {
      addToast({ type: "error", title: "Save failed", description: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async (row) => {
    try {
      await cmsApi.publishEvent(row.id);
      addToast({ type: "success", title: `Published "${row.title}"` });
      loadEvents();
    } catch (err) {
      addToast({ type: "error", title: "Publish failed", description: err.message });
    }
  };

  const handleArchive = async (row) => {
    try {
      await cmsApi.archiveEvent(row.id);
      addToast({ type: "info", title: `Archived "${row.title}"` });
      loadEvents();
    } catch (err) {
      addToast({ type: "error", title: "Archive failed", description: err.message });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await cmsApi.deleteEvent(deleteTarget.id);
      addToast({ type: "success", title: `Deleted "${deleteTarget.title}"` });
      setDeleteTarget(null);
      loadEvents();
    } catch (err) {
      addToast({ type: "error", title: "Delete failed", description: err.message });
      setDeleteTarget(null);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <PageHeader
        title="Events & Announcements"
        subtitle="Create, publish, and archive academy events, notices, and academic calendar dates."
        actions={
          <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={openCreate}>
            New Event / Notice
          </Button>
        }
      />

      <Panel>
        <div className="za-toolbar">
          <Tabs
            activeTab={statusFilter}
            onChange={setStatusFilter}
            tabs={[
              { id: "all", label: "All" },
              { id: "published", label: "Published" },
              { id: "draft", label: "Drafts" },
              { id: "archived", label: "Archived" },
            ]}
          />
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", flex: 1, justifyContent: "flex-end" }}>
            <div style={{ minWidth: 200, maxWidth: 280, flex: 1 }}>
              <SearchInput
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events and announcements..."
              />
            </div>
            <div style={{ width: 155 }}>
              <Select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                options={[
                  { value: "all", label: "All types" },
                  { value: "event", label: "Event" },
                  { value: "announcement", label: "Announcement" },
                  { value: "academic_date", label: "Academic Date" },
                  { value: "notice", label: "Notice" },
                ]}
              />
            </div>
          </div>
        </div>

        {loading ? (
          <PageSkeleton rows={4} />
        ) : error ? (
          <ErrorState description={error} onRetry={loadEvents} />
        ) : (
          <DataTable
            columns={[
              {
                key: "title",
                label: "Event / Notice",
                render: (row) => {
                  const dt = new Date(row.start_date);
                  const month = Number.isNaN(dt.getTime())
                    ? "—"
                    : dt.toLocaleDateString("en-US", { month: "short" });
                  const day = Number.isNaN(dt.getTime()) ? "--" : String(dt.getDate());
                  return (
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div className="za-date-chip" aria-hidden="true">
                        <span className="za-date-month">{month}</span>
                        <span className="za-date-day">{day}</span>
                      </div>
                      {row.image && (
                        <div
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 10,
                            border: "1px solid var(--za-border)",
                            overflow: "hidden",
                            flexShrink: 0,
                          }}
                        >
                          <img
                            src={cmsApi.getMediaUrl(row.image)}
                            alt={row.title}
                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          />
                        </div>
                      )}
                      <div>
                        <div style={{ fontWeight: 600, color: "var(--za-fg)" }}>{row.title}</div>
                        <div style={{ fontSize: 12, color: "var(--za-fg-secondary)", display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                          <span>{row.event_type}</span>
                          {row.location && (
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
                              <MapPin size={11} /> {row.location}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                },
              },
              {
                key: "start_date",
                label: "Schedule",
                render: (row) =>
                  new Date(row.start_date).toLocaleString([], {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
              },
              {
                key: "status",
                label: "Status",
                render: (row) => {
                  const isUpcoming =
                    row.status === "published" && new Date(row.start_date) > new Date();
                  return (
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <Badge
                        variant={
                          row.status === "published"
                            ? "success"
                            : row.status === "archived"
                            ? "neutral"
                            : "warning"
                        }
                        dot
                      >
                        {row.status}
                      </Badge>
                      {isUpcoming && <Badge variant="info">Upcoming</Badge>}
                    </div>
                  );
                },
              },
              {
                key: "actions",
                label: "",
                align: "right",
                render: (row) => (
                  <div style={{ display: "inline-flex", gap: 6 }} onClick={(e) => e.stopPropagation()}>
                    {row.status !== "published" && (
                      <Button
                        size="sm"
                        variant="secondary"
                        icon={<Send size={13} />}
                        onClick={() => handlePublish(row)}
                      >
                        Publish
                      </Button>
                    )}
                    {row.status !== "archived" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        icon={<Archive size={13} />}
                        onClick={() => handleArchive(row)}
                        title="Archive"
                      >
                        Archive
                      </Button>
                    )}
                    <Button size="sm" variant="secondary" onClick={() => openEdit(row)}>
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      iconOnly
                      icon={<Trash2 size={14} />}
                      onClick={() => setDeleteTarget(row)}
                      aria-label="Delete event"
                    />
                  </div>
                ),
              },
            ]}
            data={events}
            onRowClick={openEdit}
            emptyTitle="No events or announcements yet"
            emptyDescription="Create an event, admission notice, or academic date to display on the website."
          />
        )}
      </Panel>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={editingId ? "Edit Event / Announcement" : "Create Event / Announcement"}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" loading={saving} onClick={handleSave}>
              {editingId ? "Save Changes" : "Create"}
            </Button>
          </>
        }
      >
        <form className="za-form-stack" onSubmit={handleSave}>
          <div className="za-form-row">
            <Input
              label="Title"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <Input
              label="Slug"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="auto-generated-if-empty"
            />
          </div>
          <div className="za-form-row">
            <Select
              label="Type"
              value={form.event_type}
              onChange={(e) => setForm({ ...form, event_type: e.target.value })}
              options={[
                { value: "event", label: "Event" },
                { value: "announcement", label: "Announcement" },
                { value: "academic_date", label: "Academic Date" },
                { value: "notice", label: "Notice" },
              ]}
            />
            <Input
              label="Location"
              placeholder="e.g., Main Campus Auditorium"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>
          <div className="za-form-row">
            <Input
              label="Start Date & Time"
              type="datetime-local"
              required
              value={form.start_date}
              onChange={(e) => setForm({ ...form, start_date: e.target.value })}
            />
            <Input
              label="End Date & Time (Optional)"
              type="datetime-local"
              value={form.end_date}
              onChange={(e) => setForm({ ...form, end_date: e.target.value })}
            />
          </div>
          <Textarea
            label="Summary"
            rows={2}
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
          />
          <Textarea
            label="Full Description"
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
              label="CTA Button Label (Optional)"
              value={form.cta_label}
              onChange={(e) => setForm({ ...form, cta_label: e.target.value })}
            />
            <Input
              label="CTA Destination URL"
              value={form.cta_url}
              onChange={(e) => setForm({ ...form, cta_url: e.target.value })}
            />
          </div>
          <div className="za-form-row">
            <Select
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              options={[
                { value: "draft", label: "Draft" },
                { value: "published", label: "Published" },
                { value: "archived", label: "Archived" },
              ]}
            />
            <div style={{ display: "flex", alignItems: "flex-end", gap: 20, paddingBottom: 6 }}>
              <Switch
                checked={form.is_featured}
                onChange={(val) => setForm({ ...form, is_featured: val })}
                label="Featured"
              />
              <Switch
                checked={form.is_active}
                onChange={(val) => setForm({ ...form, is_active: val })}
                label="Active"
              />
            </div>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={`Delete "${deleteTarget?.title}"?`}
        description="This permanently removes the event or announcement."
        confirmLabel="Delete"
        destructive
      />
    </div>
  );
};

export default AdminEventsPage;
