import React, { useEffect, useState, useCallback } from "react";
import { ArrowDown, ArrowUp, ExternalLink, GripVertical, Plus, Trash2 } from "lucide-react";
import { cmsApi } from "../services/cmsApi";
import {
  Badge,
  Button,
  ConfirmDialog,
  DataTable,
  Dialog,
  ErrorState,
  Input,
  PageHeader,
  PageSkeleton,
  Panel,
  Select,
  Switch,
  Tabs,
  useToast,
} from "../components/ui";

const NAV_LOCATIONS = [
  { id: "header", label: "Header Menu" },
  { id: "footer_explore", label: "Footer Explore" },
  { id: "footer_legal", label: "Footer Legal" },
];

const EMPTY_NAV = {
  location: "header",
  label: "",
  url: "",
  target: "_self",
  parent: "",
  icon: "",
  display_order: 0,
  is_active: true,
  status: "published",
};

export const AdminNavigationPage = () => {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [items, setItems] = useState([]);
  const [activeLoc, setActiveLoc] = useState("header");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_NAV);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [dragIdx, setDragIdx] = useState(null);

  const loadNav = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await cmsApi.getNavigation({ page_size: 200 });
      setItems(res?.results || res || []);
    } catch (err) {
      setError(err?.message || "Failed to load navigation links.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNav();
  }, [loadNav]);

  const filtered = items
    .filter((i) => i.location === activeLoc)
    .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_NAV,
      location: activeLoc,
      display_order: filtered.length + 1,
    });
    setDialogOpen(true);
  };

  const openEdit = (row) => {
    setEditingId(row.id);
    setForm({
      location: row.location,
      label: row.label || "",
      url: row.url || "",
      target: row.target || "_self",
      parent: row.parent || "",
      icon: row.icon || "",
      display_order: row.display_order ?? 0,
      is_active: row.is_active !== false,
      status: row.status || "published",
    });
    setDialogOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.label.trim() || !form.url.trim()) {
      addToast({ type: "warning", title: "Label and destination URL are required" });
      return;
    }

    const payload = {
      location: form.location,
      label: form.label.trim(),
      url: form.url.trim(),
      target: form.target,
      parent: form.parent || null,
      icon: form.icon.trim(),
      display_order: Number(form.display_order) || 0,
      is_active: Boolean(form.is_active),
      status: form.status,
    };

    setSaving(true);
    try {
      if (editingId) {
        await cmsApi.updateNavigationItem(editingId, payload);
        addToast({ type: "success", title: "Navigation link updated" });
      } else {
        await cmsApi.createNavigationItem(payload);
        addToast({ type: "success", title: "Navigation link added" });
      }
      setDialogOpen(false);
      loadNav();
    } catch (err) {
      addToast({ type: "error", title: "Validation error", description: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDropReorder = async (fromIdx, toIdx) => {
    if (fromIdx === null || fromIdx === toIdx || toIdx < 0 || toIdx >= filtered.length) return;
    const reordered = [...filtered];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);
    const updates = reordered.map((item, i) => ({ id: item.id, display_order: i + 1 }));
    try {
      await cmsApi.reorderNavigation(updates);
      addToast({ type: "success", title: "Navigation order saved" });
      loadNav();
    } catch (err) {
      addToast({ type: "error", title: "Reorder failed", description: err.message });
    }
  };

  const handleMove = async (idx, dir) => {
    await handleDropReorder(idx, idx + dir);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await cmsApi.deleteNavigationItem(deleteTarget.id);
      addToast({ type: "success", title: `Removed "${deleteTarget.label}"` });
      setDeleteTarget(null);
      loadNav();
    } catch (err) {
      addToast({ type: "error", title: "Delete failed", description: err.message });
      setDeleteTarget(null);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <PageHeader
        title="Navigation"
        subtitle="Manage header and footer navigation links, parent relationships, and display order."
        actions={
          <>
            <a href="/" target="_blank" rel="noopener noreferrer" className="za-btn za-btn-secondary za-btn-sm">
              <span>Preview Site</span>
              <ExternalLink size={14} />
            </a>
            <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={openCreate}>
              Add Link
            </Button>
          </>
        }
      />

      <Tabs
        tabs={NAV_LOCATIONS.map((loc) => ({
          ...loc,
          count: items.filter((i) => i.location === loc.id).length,
        }))}
        activeTab={activeLoc}
        onChange={setActiveLoc}
      />

      <Panel>
        {loading ? (
          <PageSkeleton rows={4} />
        ) : error ? (
          <ErrorState description={error} onRetry={loadNav} />
        ) : (
          <DataTable
            columns={[
              {
                key: "label",
                label: "Label",
                render: (row) => {
                  const pos = filtered.findIndex((i) => i.id === row.id);
                  return (
                    <div
                      draggable
                      onDragStart={() => setDragIdx(pos)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        handleDropReorder(dragIdx, pos);
                        setDragIdx(null);
                      }}
                      style={{ display: "flex", alignItems: "center", gap: 8, cursor: "grab" }}
                    >
                      <GripVertical size={14} style={{ color: "#8C8275", flexShrink: 0 }} />
                      <div>
                        <div style={{ fontWeight: 600, color: "#171717" }}>{row.label}</div>
                        {row.parent_label && (
                          <div style={{ fontSize: 12, color: "#6E655A" }}>Under: {row.parent_label}</div>
                        )}
                      </div>
                    </div>
                  );
                },
              },
              {
                key: "url",
                label: "Destination",
                render: (row) => {
                  const isExternal = /^https?:\/\//i.test(row.url || "") || row.target === "_blank";
                  return (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                      <span>{row.url}</span>
                      {isExternal && (
                        <Badge variant="neutral">
                          <ExternalLink size={11} /> External
                        </Badge>
                      )}
                    </span>
                  );
                },
              },
              {
                key: "status",
                label: "Visibility",
                render: (row) => (
                  <Badge variant={row.is_active && row.status === "published" ? "success" : "warning"} dot>
                    {row.is_active && row.status === "published" ? "Visible" : "Hidden"}
                  </Badge>
                ),
              },
              {
                key: "order",
                label: "Order",
                render: (row, idx) => {
                  const pos = filtered.findIndex((i) => i.id === row.id);
                  return (
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <Button
                        size="sm"
                        variant="ghost"
                        iconOnly
                        disabled={pos <= 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMove(pos, -1);
                        }}
                        icon={<ArrowUp size={13} />}
                      />
                      <Button
                        size="sm"
                        variant="ghost"
                        iconOnly
                        disabled={pos >= filtered.length - 1}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMove(pos, 1);
                        }}
                        icon={<ArrowDown size={13} />}
                      />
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
                    <Button size="sm" variant="secondary" onClick={() => openEdit(row)}>
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      iconOnly
                      icon={<Trash2 size={14} />}
                      onClick={() => setDeleteTarget(row)}
                      aria-label="Delete link"
                    />
                  </div>
                ),
              },
            ]}
            data={filtered}
            onRowClick={openEdit}
            emptyTitle="No navigation links in this location"
            emptyDescription="Click Add Link to create a menu item here."
          />
        )}
      </Panel>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={editingId ? "Edit Navigation Link" : "Add Navigation Link"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" loading={saving} onClick={handleSave}>
              {editingId ? "Save Changes" : "Add Link"}
            </Button>
          </>
        }
      >
        <form className="za-form-stack" onSubmit={handleSave}>
          <div className="za-form-row">
            <Select
              label="Menu Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value, parent: "" })}
              options={NAV_LOCATIONS.map((l) => ({ value: l.id, label: l.label }))}
            />
            <Input
              label="Menu Label"
              required
              placeholder="e.g., Programs"
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
            />
          </div>
          <Input
            label="Destination URL"
            required
            placeholder="/programs or https://..."
            value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
            hint="Use relative paths like /about for internal pages or full https:// URLs for external sites."
          />
          <div className="za-form-row">
            <Select
              label="Parent Menu Item (Optional)"
              value={form.parent}
              onChange={(e) => setForm({ ...form, parent: e.target.value })}
              options={[
                { value: "", label: "Top-level item" },
                ...items
                  .filter((i) => i.location === form.location && i.id !== editingId)
                  .map((i) => ({ value: i.id, label: i.label })),
              ]}
            />
            <Select
              label="Open In"
              value={form.target}
              onChange={(e) => setForm({ ...form, target: e.target.value })}
              options={[
                { value: "_self", label: "Same Tab" },
                { value: "_blank", label: "New Tab" },
              ]}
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
                { value: "published", label: "Published" },
                { value: "draft", label: "Draft" },
              ]}
            />
          </div>
          <Switch
            checked={form.is_active}
            onChange={(val) => setForm({ ...form, is_active: val })}
            label="Active / Visible"
          />
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={`Remove "${deleteTarget?.label}"?`}
        description="This deletes the navigation link from the menu."
        confirmLabel="Remove"
        destructive
      />
    </div>
  );
};

export default AdminNavigationPage;
