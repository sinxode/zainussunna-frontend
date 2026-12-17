import React, { useEffect, useState, useCallback } from "react";
import { Globe, Plus, Save, Search, Trash2 } from "lucide-react";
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
  PanelBody,
  PanelHeader,
  Select,
  Switch,
  Tabs,
  Textarea,
  useToast,
} from "../components/ui";

const EMPTY_SEO = {
  page_key: "",
  page: "",
  meta_title: "",
  meta_description: "",
  meta_keywords: "",
  og_title: "",
  og_description: "",
  canonical_url: "",
  robots_index: true,
  robots_follow: true,
  ogImageUrl: "",
  ogImageFile: null,
};

export const AdminSeoPage = () => {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("global");

  const [seoList, setSeoList] = useState([]);
  const [pages, setPages] = useState([]);
  const [sitemap, setSitemap] = useState([]);

  const [globalSeo, setGlobalSeo] = useState(EMPTY_SEO);
  const [globalId, setGlobalId] = useState(null);
  const [savingGlobal, setSavingGlobal] = useState(false);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_SEO);
  const [savingItem, setSavingItem] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [seoRes, pagesRes, mapRes] = await Promise.all([
        cmsApi.getSeoList({ page_size: 100 }),
        cmsApi.getPages({ page_size: 100 }),
        cmsApi.getSitemap(),
      ]);
      const list = seoRes?.results || seoRes || [];
      setSeoList(list);
      setPages(pagesRes?.results || pagesRes || []);
      setSitemap(mapRes?.urls || []);

      const glob = list.find((s) => s.page_key === "global");
      if (glob) {
        setGlobalId(glob.id);
        setGlobalSeo({
          ...EMPTY_SEO,
          ...glob,
          ogImageUrl: glob.og_image || "",
          ogImageFile: null,
        });
      }
    } catch (err) {
      setError(err?.message || "Failed to load SEO settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveGlobal = async (e) => {
    e.preventDefault();
    setSavingGlobal(true);
    try {
      const payload = {
        page_key: "global",
        meta_title: globalSeo.meta_title,
        meta_description: globalSeo.meta_description,
        meta_keywords: globalSeo.meta_keywords,
        og_title: globalSeo.og_title,
        og_description: globalSeo.og_description,
        canonical_url: globalSeo.canonical_url,
        robots_index: Boolean(globalSeo.robots_index),
        robots_follow: Boolean(globalSeo.robots_follow),
      };
      if (globalSeo.ogImageFile instanceof File) {
        payload.og_image = globalSeo.ogImageFile;
      }
      if (globalId) {
        await cmsApi.updateSeo(globalId, payload);
      } else {
        await cmsApi.createSeo(payload);
      }
      addToast({ type: "success", title: "Default SEO settings saved" });
      loadData();
    } catch (err) {
      addToast({ type: "error", title: "Save failed", description: err.message });
    } finally {
      setSavingGlobal(false);
    }
  };

  const openCreateOverride = () => {
    setEditingId(null);
    setForm(EMPTY_SEO);
    setDialogOpen(true);
  };

  const openEditOverride = (row) => {
    setEditingId(row.id);
    setForm({
      page_key: row.page_key || "",
      page: row.page || "",
      meta_title: row.meta_title || "",
      meta_description: row.meta_description || "",
      meta_keywords: row.meta_keywords || "",
      og_title: row.og_title || "",
      og_description: row.og_description || "",
      canonical_url: row.canonical_url || "",
      robots_index: row.robots_index !== false,
      robots_follow: row.robots_follow !== false,
      ogImageUrl: row.og_image || "",
      ogImageFile: null,
    });
    setDialogOpen(true);
  };

  const handleSaveOverride = async (e) => {
    e.preventDefault();
    if (!form.page_key.trim()) {
      addToast({ type: "warning", title: "Page key / route identifier is required" });
      return;
    }
    const payload = {
      page_key: form.page_key.trim().toLowerCase(),
      page: form.page || null,
      meta_title: form.meta_title,
      meta_description: form.meta_description,
      meta_keywords: form.meta_keywords,
      og_title: form.og_title,
      og_description: form.og_description,
      canonical_url: form.canonical_url,
      robots_index: Boolean(form.robots_index),
      robots_follow: Boolean(form.robots_follow),
    };
    if (form.ogImageFile instanceof File) payload.og_image = form.ogImageFile;

    setSavingItem(true);
    try {
      if (editingId) {
        await cmsApi.updateSeo(editingId, payload);
        addToast({ type: "success", title: "Page SEO override updated" });
      } else {
        await cmsApi.createSeo(payload);
        addToast({ type: "success", title: "Page SEO override created" });
      }
      setDialogOpen(false);
      loadData();
    } catch (err) {
      addToast({ type: "error", title: "Validation error", description: err.message });
    } finally {
      setSavingItem(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await cmsApi.deleteSeo(deleteTarget.id);
      addToast({ type: "success", title: "SEO override removed" });
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      addToast({ type: "error", title: "Delete failed", description: err.message });
      setDeleteTarget(null);
    }
  };

  if (loading) return <PageSkeleton rows={4} />;
  if (error) {
    return (
      <>
        <PageHeader title="SEO Settings" subtitle="Search metadata, Open Graph, and sitemap compatibility" />
        <Panel>
          <ErrorState description={error} onRetry={loadData} />
        </Panel>
      </>
    );
  }

  const overrides = seoList.filter((s) => s.page_key !== "global");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <PageHeader
        title="SEO Settings"
        subtitle="Configure default search metadata, Open Graph cards, indexing controls, and sitemap URLs."
        actions={
          tab === "overrides" ? (
            <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={openCreateOverride}>
              Add Page SEO
            </Button>
          ) : (
            <Button variant="primary" size="sm" icon={<Save size={14} />} loading={savingGlobal} onClick={handleSaveGlobal}>
              Save Defaults
            </Button>
          )
        }
      />

      <Tabs
        tabs={[
          { id: "global", label: "Global Defaults" },
          { id: "overrides", label: "Page Overrides", count: overrides.length },
          { id: "sitemap", label: "Sitemap Index", count: sitemap.length },
        ]}
        activeTab={tab}
        onChange={setTab}
      />

      {tab === "global" && (
        <div className="za-grid za-grid-2-1">
          <Panel>
            <PanelHeader title="Default Website SEO" subtitle="Applied when a page does not define a specific override" />
            <PanelBody>
              <form className="za-form-stack" onSubmit={handleSaveGlobal}>
                <Input
                  label="Default Meta Title"
                  value={globalSeo.meta_title}
                  onChange={(e) => setGlobalSeo({ ...globalSeo, meta_title: e.target.value })}
                  hint={`${globalSeo.meta_title.length} / 60 recommended characters`}
                />
                <Textarea
                  label="Default Meta Description"
                  rows={3}
                  value={globalSeo.meta_description}
                  onChange={(e) => setGlobalSeo({ ...globalSeo, meta_description: e.target.value })}
                  hint={`${globalSeo.meta_description.length} / 160 recommended characters`}
                />
                <div className="za-form-row">
                  <Input
                    label="Meta Keywords"
                    value={globalSeo.meta_keywords}
                    onChange={(e) => setGlobalSeo({ ...globalSeo, meta_keywords: e.target.value })}
                  />
                  <Input
                    label="Canonical Base URL"
                    placeholder="https://zainussunnaacademy.com"
                    value={globalSeo.canonical_url}
                    onChange={(e) => setGlobalSeo({ ...globalSeo, canonical_url: e.target.value })}
                  />
                </div>
                <div className="za-form-row">
                  <Input
                    label="Open Graph Title"
                    value={globalSeo.og_title}
                    onChange={(e) => setGlobalSeo({ ...globalSeo, og_title: e.target.value })}
                  />
                  <Input
                    label="Open Graph Description"
                    value={globalSeo.og_description}
                    onChange={(e) => setGlobalSeo({ ...globalSeo, og_description: e.target.value })}
                  />
                </div>
                <ImageField
                  label="Open Graph Share Image"
                  value={globalSeo.ogImageUrl}
                  file={globalSeo.ogImageFile}
                  allowLibrary={false}
                  onFileChange={(f) => setGlobalSeo({ ...globalSeo, ogImageFile: f })}
                />
                <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
                  <Switch
                    checked={globalSeo.robots_index}
                    onChange={(val) => setGlobalSeo({ ...globalSeo, robots_index: val })}
                    label="Allow search engines to index site"
                  />
                  <Switch
                    checked={globalSeo.robots_follow}
                    onChange={(val) => setGlobalSeo({ ...globalSeo, robots_follow: val })}
                    label="Allow search engines to follow links"
                  />
                </div>
              </form>
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader
              title="Search Result Preview"
              subtitle="Live snippet rendering as you edit"
              actions={<Search size={15} style={{ color: "var(--za-fg-muted)" }} />}
            />
            <PanelBody className="za-form-stack">
              <div className="za-serp-preview">
                <div className="za-serp-url">
                  {globalSeo.canonical_url || "https://zainussunnaacademy.com"}
                </div>
                <div className="za-serp-title">
                  {globalSeo.meta_title || "Zainussunna Academy • Structured Islamic Education"}
                </div>
                <div className="za-serp-desc">
                  {globalSeo.meta_description ||
                    "Authentic classical Islamic scholarship and Hifz education in a disciplined academy environment."}
                </div>
              </div>

              <div className="za-og-preview">
                <div className="za-og-media">
                  {globalSeo.ogImageFile || globalSeo.ogImageUrl ? (
                    <img
                      src={
                        globalSeo.ogImageFile
                          ? URL.createObjectURL(globalSeo.ogImageFile)
                          : cmsApi.getMediaUrl(globalSeo.ogImageUrl)
                      }
                      alt="Open Graph Preview"
                    />
                  ) : (
                    <Globe size={28} style={{ color: "var(--za-fg-muted)" }} />
                  )}
                </div>
                <div className="za-og-body">
                  <span className="za-og-domain">zainussunnaacademy.com</span>
                  <div className="za-og-title">
                    {globalSeo.og_title || globalSeo.meta_title || "Zainussunna Academy"}
                  </div>
                  <div className="za-og-desc">
                    {globalSeo.og_description ||
                      globalSeo.meta_description ||
                      "Structured Islamic education with authentic classical scholarship."}
                  </div>
                </div>
              </div>

              <div style={{ fontSize: 12, color: "var(--za-fg-secondary)", display: "flex", flexDirection: "column", gap: 6 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Title Length</span>
                  <strong>{globalSeo.meta_title.length} chars</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Description Length</span>
                  <strong>{globalSeo.meta_description.length} chars</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Robots Directive</span>
                  <strong>
                    {globalSeo.robots_index ? "index" : "noindex"},{" "}
                    {globalSeo.robots_follow ? "follow" : "nofollow"}
                  </strong>
                </div>
              </div>
            </PanelBody>
          </Panel>
        </div>
      )}

      {tab === "overrides" && (
        <Panel>
          <DataTable
            columns={[
              { key: "page_key", label: "Route / Page Key", render: (r) => <strong>{r.page_key}</strong> },
              { key: "meta_title", label: "Meta Title" },
              {
                key: "robots",
                label: "Indexing",
                render: (r) => (
                  <Badge variant={r.robots_index ? "success" : "warning"}>
                    {r.robots_index ? "Index" : "Noindex"}
                  </Badge>
                ),
              },
              {
                key: "actions",
                label: "",
                align: "right",
                render: (r) => (
                  <div style={{ display: "inline-flex", gap: 6 }} onClick={(e) => e.stopPropagation()}>
                    <Button size="sm" variant="secondary" onClick={() => openEditOverride(r)}>
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      iconOnly
                      icon={<Trash2 size={14} />}
                      onClick={() => setDeleteTarget(r)}
                    />
                  </div>
                ),
              },
            ]}
            data={overrides}
            onRowClick={openEditOverride}
            emptyTitle="No per-page SEO overrides yet"
            emptyDescription="Add overrides for routes like programs, about, admissions, or custom pages."
          />
        </Panel>
      )}

      {tab === "sitemap" && (
        <Panel>
          <PanelHeader
            title="Public Sitemap Preview"
            subtitle="Indexable published URLs exposed at /api/core/cms/public/sitemap/"
          />
          <DataTable
            columns={[
              {
                key: "loc",
                label: "Path",
                render: (r) => (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 500 }}>
                    <Globe size={14} /> {r.loc}
                  </span>
                ),
              },
              { key: "type", label: "Type", render: (r) => <Badge>{r.type}</Badge> },
              {
                key: "lastmod",
                label: "Last Modified",
                render: (r) => (r.lastmod ? new Date(r.lastmod).toLocaleDateString() : "—"),
              },
            ]}
            data={sitemap}
            rowKey={(r) => `${r.type}-${r.loc}`}
          />
        </Panel>
      )}

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={editingId ? `Edit SEO: ${form.page_key}` : "Add Page SEO Override"}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" loading={savingItem} onClick={handleSaveOverride}>
              Save Override
            </Button>
          </>
        }
      >
        <form className="za-form-stack" onSubmit={handleSaveOverride}>
          <div className="za-form-row">
            <Input
              label="Page Key / Slug"
              required
              placeholder="e.g., programs, about, admissions"
              value={form.page_key}
              onChange={(e) => setForm({ ...form, page_key: e.target.value })}
            />
            <Select
              label="Link to CMS Page (Optional)"
              value={form.page}
              onChange={(e) => setForm({ ...form, page: e.target.value })}
              options={[
                { value: "", label: "None / Route key only" },
                ...pages.map((p) => ({ value: p.id, label: `${p.title} (/${p.slug})` })),
              ]}
            />
          </div>
          <Input
            label="Meta Title"
            value={form.meta_title}
            onChange={(e) => setForm({ ...form, meta_title: e.target.value })}
          />
          <Textarea
            label="Meta Description"
            rows={2}
            value={form.meta_description}
            onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
          />
          <div className="za-form-row">
            <Input
              label="Canonical URL"
              value={form.canonical_url}
              onChange={(e) => setForm({ ...form, canonical_url: e.target.value })}
            />
            <Input
              label="Meta Keywords"
              value={form.meta_keywords}
              onChange={(e) => setForm({ ...form, meta_keywords: e.target.value })}
            />
          </div>
          <div className="za-form-row">
            <Input
              label="OG Title"
              value={form.og_title}
              onChange={(e) => setForm({ ...form, og_title: e.target.value })}
            />
            <Input
              label="OG Description"
              value={form.og_description}
              onChange={(e) => setForm({ ...form, og_description: e.target.value })}
            />
          </div>
          <ImageField
            label="OG Image"
            value={form.ogImageUrl}
            file={form.ogImageFile}
            allowLibrary={false}
            onFileChange={(f) => setForm({ ...form, ogImageFile: f })}
          />
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            <Switch
              checked={form.robots_index}
              onChange={(val) => setForm({ ...form, robots_index: val })}
              label="Index Page"
            />
            <Switch
              checked={form.robots_follow}
              onChange={(val) => setForm({ ...form, robots_follow: val })}
              label="Follow Links"
            />
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={`Remove SEO override for "${deleteTarget?.page_key}"?`}
        description="This page will fall back to Global Default SEO settings."
        confirmLabel="Remove"
        destructive
      />
    </div>
  );
};

export default AdminSeoPage;
