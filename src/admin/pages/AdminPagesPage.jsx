import React, { useEffect, useState, useCallback, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Eye,
  ExternalLink,
  GripVertical,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  RotateCcw,
  Save,
  Send,
  Trash2,
} from "lucide-react";
import { cmsApi } from "../services/cmsApi";
import RichTextEditor from "../components/RichTextEditor";
import PublicPagePreview from "../components/PublicPagePreview";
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
  PanelBody,
  PanelHeader,
  SearchInput,
  Select,
  Switch,
  Tabs,
  Textarea,
  useToast,
} from "../components/ui";

const BLOCK_TYPES = [
  { value: "rich_text", label: "Rich Text" },
  { value: "image", label: "Image" },
  { value: "image_text", label: "Image with Text" },
  { value: "stats", label: "Statistics" },
  { value: "cards", label: "Feature Cards" },
  { value: "faq", label: "FAQ" },
  { value: "cta", label: "Call to Action" },
  { value: "gallery", label: "Gallery" },
  { value: "video_embed", label: "Video Embed" },
];

function defaultContentForType(type) {
  switch (type) {
    case "rich_text":
      return { html: "<p></p>" };
    case "image":
      return { image: "", caption: "", alt: "" };
    case "image_text":
      return { image: "", heading: "", body: "", align: "left" };
    case "stats":
      return { items: [{ value: "50+", label: "Alumni" }] };
    case "cards":
      return { items: [{ title: "Card Title", description: "" }] };
    case "faq":
      return { items: [{ q: "Question?", a: "Answer." }] };
    case "cta":
      return {
        heading: "Ready to Begin?",
        description: "",
        button_label: "Apply Now",
        button_url: "/admissions",
      };
    case "gallery":
      return { images: [{ url: "", caption: "" }] };
    case "video_embed":
      return { video_url: "", caption: "" };
    default:
      return {};
  }
}

export const AdminPagesPage = () => {
  const { addToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  // Table state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pages, setPages] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [ordering, setOrdering] = useState("display_order");

  // 3-panel editor state
  const [selectedId, setSelectedId] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [pageForm, setPageForm] = useState(null);
  const [sections, setSections] = useState([]);
  const [activeSectionIdx, setActiveSectionIdx] = useState(0);
  const [revisions, setRevisions] = useState([]);
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const [inspectorTab, setInspectorTab] = useState("settings");
  const [mobilePanel, setMobilePanel] = useState("editor");
  const [dragIdx, setDragIdx] = useState(null);

  // Autosave & publish state
  const [dirty, setDirty] = useState(false);
  const [saveState, setSaveState] = useState("saved"); // saved | saving | unsaved | error
  const [publishing, setPublishing] = useState(false);
  const [publishConfirmOpen, setPublishConfirmOpen] = useState(false);
  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);
  const autosaveTimer = useRef(null);

  // Dialogs
  const [createOpen, setCreateOpen] = useState(false);
  const [newPage, setNewPage] = useState({ title: "", slug: "", introduction: "" });
  const [creating, setCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [restoreTarget, setRestoreTarget] = useState(null);
  const [newBlockType, setNewBlockType] = useState("rich_text");

  const loadPages = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await cmsApi.getPages({
        page: pageNum,
        search,
        status: statusFilter !== "all" ? statusFilter : "",
        ordering,
      });
      setPages(res?.results || res || []);
      setTotalCount(res?.count ?? (res?.results || res || []).length);
    } catch (err) {
      setError(err?.message || "Failed to load pages.");
    } finally {
      setLoading(false);
    }
  }, [pageNum, search, statusFilter, ordering]);

  useEffect(() => {
    loadPages();
  }, [loadPages]);

  useEffect(() => {
    if (searchParams.get("create") === "1") {
      setCreateOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  // Warn browser tab close when unsaved
  useEffect(() => {
    if (!dirty) return;
    const handler = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const openPageEditor = async (id) => {
    setSelectedId(id);
    setDetailLoading(true);
    setDirty(false);
    setSaveState("saved");
    try {
      const detail = await cmsApi.getPage(id);
      const draft = detail.draft_data || {};
      setPageForm({
        id: detail.id,
        slug: detail.slug,
        title: draft.title ?? detail.title,
        subtitle: draft.subtitle ?? detail.subtitle ?? "",
        introduction: draft.introduction ?? detail.introduction ?? "",
        meta_title: draft.meta_title ?? detail.meta_title ?? "",
        meta_description: draft.meta_description ?? detail.meta_description ?? "",
        canonical_url: draft.canonical_url ?? "",
        show_in_navigation: Boolean(detail.show_in_navigation),
        display_order: detail.display_order ?? 0,
        is_published: Boolean(detail.is_published),
        has_unpublished_changes: Boolean(detail.has_unpublished_changes),
        is_system: Boolean(detail.is_system),
        version: detail.version || 1,
        featured_image_url: detail.featured_image || "",
        featured_image_file: null,
      });
      const loadedSections = detail.draft_sections || [];
      setSections(loadedSections);
      setActiveSectionIdx(0);
      setRevisions(detail.revisions || []);
    } catch (err) {
      addToast({ type: "error", title: "Failed to load page", description: err.message });
      setSelectedId(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const persistDraft = useCallback(
    async (quiet = false) => {
      if (!pageForm) return false;
      setSaveState("saving");
      try {
        const payload = {
          slug: pageForm.slug,
          title: pageForm.title,
          subtitle: pageForm.subtitle,
          introduction: pageForm.introduction,
          meta_title: pageForm.meta_title,
          meta_description: pageForm.meta_description,
          show_in_navigation: pageForm.show_in_navigation,
          display_order: Number(pageForm.display_order) || 0,
        };
        if (pageForm.featured_image_file instanceof File) {
          payload.featured_image = pageForm.featured_image_file;
        }
        const updated = await cmsApi.updatePage(pageForm.id, payload);
        await cmsApi.savePageSections(
          pageForm.id,
          sections.map((sec, idx) => ({ ...sec, display_order: idx }))
        );
        setPageForm((prev) =>
          prev
            ? {
                ...prev,
                has_unpublished_changes: updated.has_unpublished_changes,
                featured_image_file: null,
                featured_image_url: updated.featured_image || prev.featured_image_url,
              }
            : prev
        );
        setDirty(false);
        setSaveState("saved");
        if (!quiet) {
          addToast({ type: "success", title: "Page draft saved" });
        }
        loadPages();
        return true;
      } catch (err) {
        setSaveState("error");
        if (!quiet) {
          addToast({ type: "error", title: "Save failed", description: err.message });
        }
        return false;
      }
    },
    [pageForm, sections, addToast, loadPages]
  );

  // Debounced 2s autosave while editing
  useEffect(() => {
    if (!dirty || !pageForm) return;
    if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    autosaveTimer.current = setTimeout(() => {
      persistDraft(true);
    }, 2000);
    return () => {
      if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    };
  }, [dirty, pageForm, sections, persistDraft]);

  const markFormChange = (patch) => {
    setPageForm((prev) => ({ ...prev, ...patch }));
    setDirty(true);
    setSaveState("unsaved");
  };

  const markSectionsChange = (updater) => {
    setSections((prev) => updater(prev));
    setDirty(true);
    setSaveState("unsaved");
  };

  const handleCreatePage = async (e) => {
    e.preventDefault();
    if (!newPage.title.trim()) {
      addToast({ type: "warning", title: "Page title is required" });
      return;
    }
    setCreating(true);
    try {
      const slugVal =
        newPage.slug.trim() ||
        newPage.title
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
      const created = await cmsApi.createPage({
        title: newPage.title.trim(),
        slug: slugVal,
        introduction: newPage.introduction.trim(),
      });
      setCreateOpen(false);
      setNewPage({ title: "", slug: "", introduction: "" });
      addToast({ type: "success", title: "Draft page created" });
      await loadPages();
      openPageEditor(created.id);
    } catch (err) {
      addToast({ type: "error", title: "Could not create page", description: err.message });
    } finally {
      setCreating(false);
    }
  };

  const handleConfirmPublish = async () => {
    if (!pageForm) return;
    setPublishing(true);
    try {
      const saved = await persistDraft(true);
      if (!saved) return;
      const res = await cmsApi.publishPage(pageForm.id, "Published from CMS");
      setPublishConfirmOpen(false);
      addToast({
        type: "success",
        title: `${pageForm.title} published (v${res.revision.version_number})`,
      });
      await openPageEditor(pageForm.id);
      loadPages();
    } catch (err) {
      addToast({ type: "error", title: "Publish failed", description: err.message });
    } finally {
      setPublishing(false);
    }
  };

  const handleDeletePage = async () => {
    if (!deleteTarget) return;
    try {
      await cmsApi.deletePage(deleteTarget.id);
      addToast({ type: "success", title: `Deleted "${deleteTarget.title}"` });
      if (selectedId === deleteTarget.id) setSelectedId(null);
      setDeleteTarget(null);
      loadPages();
    } catch (err) {
      addToast({ type: "error", title: "Delete blocked", description: err.message });
      setDeleteTarget(null);
    }
  };

  const handleRestoreRevision = async () => {
    if (!restoreTarget || !pageForm) return;
    try {
      await cmsApi.restorePageRevision(pageForm.id, restoreTarget.id, false);
      addToast({
        type: "success",
        title: `Restored v${restoreTarget.version_number} into draft`,
      });
      setRestoreTarget(null);
      await openPageEditor(pageForm.id);
    } catch (err) {
      addToast({ type: "error", title: "Restore failed", description: err.message });
    }
  };

  const addBlock = () => {
    const newBlock = {
      section_type: newBlockType,
      title: BLOCK_TYPES.find((b) => b.value === newBlockType)?.label || "Section",
      content: defaultContentForType(newBlockType),
      display_order: sections.length,
      is_visible: true,
    };
    markSectionsChange((prev) => {
      const next = [...prev, newBlock];
      setActiveSectionIdx(next.length - 1);
      return next;
    });
  };

  const updateBlock = (idx, patch) => {
    markSectionsChange((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  };

  const moveBlock = (from, to) => {
    if (to < 0 || to >= sections.length || from === to) return;
    markSectionsChange((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      setActiveSectionIdx(to);
      return next;
    });
  };

  const removeBlock = (idx) => {
    markSectionsChange((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      setActiveSectionIdx((curr) => Math.max(0, Math.min(curr, next.length - 1)));
      return next;
    });
  };

  // ===========================================================================
  // 3-PANEL ADVANCED PAGE EDITOR
  // ===========================================================================
  if (selectedId) {
    if (detailLoading || !pageForm) return <PageSkeleton rows={6} />;

    const activeSection = sections[activeSectionIdx] || null;
    const saveBadge =
      saveState === "saving"
        ? "Saving..."
        : saveState === "unsaved"
        ? "Unsaved changes"
        : saveState === "error"
        ? "Autosave failed"
        : "Saved";

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <PageHeader
          title={pageForm.title || "Untitled Page"}
          subtitle={`/${pageForm.slug} · Version ${pageForm.version} · ${saveBadge}`}
          actions={
            <>
              <Button
                variant="ghost"
                size="sm"
                icon={<ArrowLeft size={14} />}
                onClick={() => (dirty ? setLeaveConfirmOpen(true) : setSelectedId(null))}
              >
                All Pages
              </Button>
              <Badge variant={pageForm.is_published ? "success" : "warning"} dot>
                {pageForm.is_published ? "Published" : "Draft"}
              </Badge>
              <Badge variant={saveState === "saved" ? "accent" : "warning"}>
                {saveState === "saved" && <Check size={12} />}
                <span>{saveBadge}</span>
              </Badge>
              <Button
                variant="secondary"
                size="sm"
                icon={<Eye size={14} />}
                onClick={() => setPreviewOpen(true)}
              >
                Preview
              </Button>
              <Button
                variant="secondary"
                size="sm"
                icon={<Save size={14} />}
                loading={saveState === "saving"}
                onClick={() => persistDraft(false)}
              >
                Save Draft
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={<Send size={14} />}
                onClick={() => setPublishConfirmOpen(true)}
              >
                Publish
              </Button>
              <Button
                variant="ghost"
                size="sm"
                iconOnly
                onClick={() => setRightCollapsed((c) => !c)}
                title={rightCollapsed ? "Expand inspector" : "Collapse inspector"}
                icon={rightCollapsed ? <PanelRightOpen size={16} /> : <PanelRightClose size={16} />}
              />
            </>
          }
        />

        {/* Mobile/Tablet switcher */}
        <div className="za-editor-mobile-only">
          <Tabs
            tabs={[
              { id: "sections", label: "Sections", count: sections.length },
              { id: "editor", label: "Editor" },
              { id: "settings", label: "Settings & SEO" },
            ]}
            activeTab={mobilePanel}
            onChange={setMobilePanel}
          />
        </div>

        <div className={`za-editor-shell ${rightCollapsed ? "is-right-collapsed" : ""}`}>
          {/* LEFT PANEL: Section Outline & Ordering */}
          <Panel
            className={`za-editor-sidebar-panel ${
              mobilePanel !== "sections" ? "za-editor-panel-hidden-mobile" : ""
            }`}
          >
            <PanelHeader
              title="Sections"
              subtitle={`${sections.length} block(s)`}
            />
            <PanelBody className="za-form-stack" style={{ padding: 12, gap: 10 }}>
              <div style={{ display: "flex", gap: 6 }}>
                <div style={{ flex: 1 }}>
                  <Select
                    value={newBlockType}
                    onChange={(e) => setNewBlockType(e.target.value)}
                    options={BLOCK_TYPES}
                  />
                </div>
                <Button size="sm" variant="primary" iconOnly icon={<Plus size={14} />} onClick={addBlock} title="Add section" />
              </div>

              {sections.length === 0 ? (
                <p style={{ fontSize: 12, color: "var(--za-fg-secondary)", padding: "8px 4px" }}>
                  No sections yet. Pick a block type and click + to add one.
                </p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {sections.map((sec, idx) => (
                    <div
                      key={idx}
                      draggable
                      onDragStart={() => setDragIdx(idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (dragIdx !== null) moveBlock(dragIdx, idx);
                        setDragIdx(null);
                      }}
                      onClick={() => {
                        setActiveSectionIdx(idx);
                        setMobilePanel("editor");
                      }}
                      className={`za-section-nav-item ${idx === activeSectionIdx ? "is-active" : ""} ${
                        dragIdx === idx ? "is-dragging" : ""
                      }`}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
                        <GripVertical size={13} style={{ color: "var(--za-fg-muted)", flexShrink: 0 }} />
                        <div style={{ minWidth: 0 }}>
                          <div
                            style={{
                              fontSize: 13,
                              fontWeight: 600,
                              color: "var(--za-fg)",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {sec.title || `Section ${idx + 1}`}
                          </div>
                          <div style={{ fontSize: 11, color: "var(--za-fg-secondary)" }}>
                            {sec.section_type} {sec.is_visible === false ? "· Hidden" : ""}
                          </div>
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 2 }} onClick={(e) => e.stopPropagation()}>
                        <Button
                          size="sm"
                          variant="ghost"
                          iconOnly
                          disabled={idx === 0}
                          onClick={() => moveBlock(idx, idx - 1)}
                          icon={<ArrowUp size={12} />}
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          iconOnly
                          disabled={idx === sections.length - 1}
                          onClick={() => moveBlock(idx, idx + 1)}
                          icon={<ArrowDown size={12} />}
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          iconOnly
                          onClick={() => removeBlock(idx)}
                          icon={<Trash2 size={12} />}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </PanelBody>
          </Panel>

          {/* CENTER PANEL: Visual Content Editor */}
          <div
            className={mobilePanel !== "editor" ? "za-editor-panel-hidden-mobile" : ""}
            style={{ display: "flex", flexDirection: "column", gap: 16 }}
          >
            <Panel>
              <PanelHeader title="Page Header & Introduction" />
              <PanelBody className="za-form-stack">
                <Input
                  label="Page Title"
                  required
                  value={pageForm.title}
                  onChange={(e) => markFormChange({ title: e.target.value })}
                />
                <Input
                  label="Subtitle"
                  value={pageForm.subtitle}
                  onChange={(e) => markFormChange({ subtitle: e.target.value })}
                />
                <Textarea
                  label="Introduction"
                  rows={3}
                  value={pageForm.introduction}
                  onChange={(e) => markFormChange({ introduction: e.target.value })}
                />
              </PanelBody>
            </Panel>

            <Panel>
              <PanelHeader
                title={
                  activeSection
                    ? `Editing Block: ${activeSection.title || activeSection.section_type}`
                    : "Section Content Editor"
                }
                subtitle={activeSection ? `Block type: ${activeSection.section_type}` : "Select or add a section on the left"}
                actions={
                  activeSection && (
                    <Switch
                      checked={activeSection.is_visible !== false}
                      onChange={(val) => updateBlock(activeSectionIdx, { is_visible: val })}
                      label="Visible"
                    />
                  )
                }
              />
              <PanelBody className="za-form-stack">
                {!activeSection ? (
                  <EmptyState
                    title="No section selected"
                    description="Add a content block from the left panel to begin editing structured sections."
                    action={
                      <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={addBlock}>
                        Add {BLOCK_TYPES.find((b) => b.value === newBlockType)?.label}
                      </Button>
                    }
                  />
                ) : (
                  <>
                    <Input
                      label="Section Heading"
                      value={activeSection.title || ""}
                      onChange={(e) => updateBlock(activeSectionIdx, { title: e.target.value })}
                    />

                    {activeSection.section_type === "rich_text" && (
                      <RichTextEditor
                        label="Body Content"
                        value={activeSection.content?.html || ""}
                        onChange={(html) =>
                          updateBlock(activeSectionIdx, {
                            content: { ...(activeSection.content || {}), html },
                          })
                        }
                      />
                    )}

                    {activeSection.section_type === "image" && (
                      <>
                        <ImageField
                          label="Image"
                          value={activeSection.content?.image || ""}
                          onUrlChange={(url) =>
                            updateBlock(activeSectionIdx, {
                              content: { ...(activeSection.content || {}), image: url },
                            })
                          }
                        />
                        <div className="za-form-row">
                          <Input
                            label="Caption"
                            value={activeSection.content?.caption || ""}
                            onChange={(e) =>
                              updateBlock(activeSectionIdx, {
                                content: { ...(activeSection.content || {}), caption: e.target.value },
                              })
                            }
                          />
                          <Input
                            label="Alt Text"
                            value={activeSection.content?.alt || ""}
                            onChange={(e) =>
                              updateBlock(activeSectionIdx, {
                                content: { ...(activeSection.content || {}), alt: e.target.value },
                              })
                            }
                          />
                        </div>
                      </>
                    )}

                    {activeSection.section_type === "image_text" && (
                      <>
                        <ImageField
                          label="Image"
                          value={activeSection.content?.image || ""}
                          onUrlChange={(url) =>
                            updateBlock(activeSectionIdx, {
                              content: { ...(activeSection.content || {}), image: url },
                            })
                          }
                        />
                        <div className="za-form-row">
                          <Input
                            label="Block Heading"
                            value={activeSection.content?.heading || ""}
                            onChange={(e) =>
                              updateBlock(activeSectionIdx, {
                                content: { ...(activeSection.content || {}), heading: e.target.value },
                              })
                            }
                          />
                          <Select
                            label="Image Position"
                            value={activeSection.content?.align || "left"}
                            onChange={(e) =>
                              updateBlock(activeSectionIdx, {
                                content: { ...(activeSection.content || {}), align: e.target.value },
                              })
                            }
                            options={[
                              { value: "left", label: "Image Left" },
                              { value: "right", label: "Image Right" },
                            ]}
                          />
                        </div>
                        <Textarea
                          label="Body Text"
                          rows={4}
                          value={activeSection.content?.body || ""}
                          onChange={(e) =>
                            updateBlock(activeSectionIdx, {
                              content: { ...(activeSection.content || {}), body: e.target.value },
                            })
                          }
                        />
                      </>
                    )}

                    {activeSection.section_type === "stats" && (
                      <div className="za-form-stack">
                        {(activeSection.content?.items || []).map((st, sIdx) => (
                          <div key={sIdx} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                            <Input
                              placeholder="Value (e.g. 50+)"
                              value={st.value || ""}
                              onChange={(e) => {
                                const next = [...(activeSection.content?.items || [])];
                                next[sIdx] = { ...st, value: e.target.value };
                                updateBlock(activeSectionIdx, { content: { items: next } });
                              }}
                            />
                            <Input
                              placeholder="Label"
                              value={st.label || ""}
                              onChange={(e) => {
                                const next = [...(activeSection.content?.items || [])];
                                next[sIdx] = { ...st, label: e.target.value };
                                updateBlock(activeSectionIdx, { content: { items: next } });
                              }}
                            />
                            <Button
                              size="sm"
                              variant="ghost"
                              iconOnly
                              icon={<Trash2 size={14} />}
                              onClick={() => {
                                const next = (activeSection.content?.items || []).filter(
                                  (_, i) => i !== sIdx
                                );
                                updateBlock(activeSectionIdx, { content: { items: next } });
                              }}
                            />
                          </div>
                        ))}
                        <Button
                          size="sm"
                          variant="secondary"
                          icon={<Plus size={14} />}
                          onClick={() =>
                            updateBlock(activeSectionIdx, {
                              content: {
                                items: [...(activeSection.content?.items || []), { value: "", label: "" }],
                              },
                            })
                          }
                        >
                          Add Stat Item
                        </Button>
                      </div>
                    )}

                    {activeSection.section_type === "cards" && (
                      <div className="za-form-stack">
                        {(activeSection.content?.items || []).map((card, cIdx) => (
                          <div key={cIdx} className="za-block-card">
                            <div className="za-block-head">
                              <span style={{ fontSize: 12, fontWeight: 600 }}>Card #{cIdx + 1}</span>
                              <Button
                                size="sm"
                                variant="ghost"
                                iconOnly
                                icon={<Trash2 size={13} />}
                                onClick={() => {
                                  const next = (activeSection.content?.items || []).filter(
                                    (_, i) => i !== cIdx
                                  );
                                  updateBlock(activeSectionIdx, { content: { items: next } });
                                }}
                              />
                            </div>
                            <div className="za-block-body">
                              <Input
                                label="Title"
                                value={card.title || ""}
                                onChange={(e) => {
                                  const next = [...(activeSection.content?.items || [])];
                                  next[cIdx] = { ...card, title: e.target.value };
                                  updateBlock(activeSectionIdx, { content: { items: next } });
                                }}
                              />
                              <Textarea
                                label="Description"
                                rows={2}
                                value={card.description || ""}
                                onChange={(e) => {
                                  const next = [...(activeSection.content?.items || [])];
                                  next[cIdx] = { ...card, description: e.target.value };
                                  updateBlock(activeSectionIdx, { content: { items: next } });
                                }}
                              />
                            </div>
                          </div>
                        ))}
                        <Button
                          size="sm"
                          variant="secondary"
                          icon={<Plus size={14} />}
                          onClick={() =>
                            updateBlock(activeSectionIdx, {
                              content: {
                                items: [
                                  ...(activeSection.content?.items || []),
                                  { title: "New Card", description: "" },
                                ],
                              },
                            })
                          }
                        >
                          Add Card
                        </Button>
                      </div>
                    )}

                    {activeSection.section_type === "faq" && (
                      <div className="za-form-stack">
                        {(activeSection.content?.items || []).map((faq, fIdx) => (
                          <div key={fIdx} className="za-block-card">
                            <div className="za-block-head">
                              <span style={{ fontSize: 12, fontWeight: 600 }}>Question #{fIdx + 1}</span>
                              <Button
                                size="sm"
                                variant="ghost"
                                iconOnly
                                icon={<Trash2 size={13} />}
                                onClick={() => {
                                  const next = (activeSection.content?.items || []).filter(
                                    (_, i) => i !== fIdx
                                  );
                                  updateBlock(activeSectionIdx, { content: { items: next } });
                                }}
                              />
                            </div>
                            <div className="za-block-body">
                              <Input
                                label="Question"
                                value={faq.q || ""}
                                onChange={(e) => {
                                  const next = [...(activeSection.content?.items || [])];
                                  next[fIdx] = { ...faq, q: e.target.value };
                                  updateBlock(activeSectionIdx, { content: { items: next } });
                                }}
                              />
                              <Textarea
                                label="Answer"
                                rows={2}
                                value={faq.a || ""}
                                onChange={(e) => {
                                  const next = [...(activeSection.content?.items || [])];
                                  next[fIdx] = { ...faq, a: e.target.value };
                                  updateBlock(activeSectionIdx, { content: { items: next } });
                                }}
                              />
                            </div>
                          </div>
                        ))}
                        <Button
                          size="sm"
                          variant="secondary"
                          icon={<Plus size={14} />}
                          onClick={() =>
                            updateBlock(activeSectionIdx, {
                              content: {
                                items: [...(activeSection.content?.items || []), { q: "", a: "" }],
                              },
                            })
                          }
                        >
                          Add FAQ Item
                        </Button>
                      </div>
                    )}

                    {activeSection.section_type === "cta" && (
                      <>
                        <Input
                          label="CTA Heading"
                          value={activeSection.content?.heading || ""}
                          onChange={(e) =>
                            updateBlock(activeSectionIdx, {
                              content: { ...(activeSection.content || {}), heading: e.target.value },
                            })
                          }
                        />
                        <Textarea
                          label="CTA Description"
                          rows={2}
                          value={activeSection.content?.description || ""}
                          onChange={(e) =>
                            updateBlock(activeSectionIdx, {
                              content: { ...(activeSection.content || {}), description: e.target.value },
                            })
                          }
                        />
                        <div className="za-form-row">
                          <Input
                            label="Button Label"
                            value={activeSection.content?.button_label || ""}
                            onChange={(e) =>
                              updateBlock(activeSectionIdx, {
                                content: {
                                  ...(activeSection.content || {}),
                                  button_label: e.target.value,
                                },
                              })
                            }
                          />
                          <Input
                            label="Button URL"
                            value={activeSection.content?.button_url || ""}
                            onChange={(e) =>
                              updateBlock(activeSectionIdx, {
                                content: { ...(activeSection.content || {}), button_url: e.target.value },
                              })
                            }
                          />
                        </div>
                      </>
                    )}

                    {activeSection.section_type === "gallery" && (
                      <div className="za-form-stack">
                        {(activeSection.content?.images || []).map((img, iIdx) => (
                          <div key={iIdx} className="za-block-card">
                            <div className="za-block-head">
                              <span style={{ fontSize: 12, fontWeight: 600 }}>Image #{iIdx + 1}</span>
                              <Button
                                size="sm"
                                variant="ghost"
                                iconOnly
                                icon={<Trash2 size={13} />}
                                onClick={() => {
                                  const next = (activeSection.content?.images || []).filter(
                                    (_, i) => i !== iIdx
                                  );
                                  updateBlock(activeSectionIdx, { content: { images: next } });
                                }}
                              />
                            </div>
                            <div className="za-block-body">
                              <ImageField
                                label="Photo"
                                value={img.url || ""}
                                onUrlChange={(url) => {
                                  const next = [...(activeSection.content?.images || [])];
                                  next[iIdx] = { ...img, url };
                                  updateBlock(activeSectionIdx, { content: { images: next } });
                                }}
                              />
                              <Input
                                label="Caption"
                                value={img.caption || ""}
                                onChange={(e) => {
                                  const next = [...(activeSection.content?.images || [])];
                                  next[iIdx] = { ...img, caption: e.target.value };
                                  updateBlock(activeSectionIdx, { content: { images: next } });
                                }}
                              />
                            </div>
                          </div>
                        ))}
                        <Button
                          size="sm"
                          variant="secondary"
                          icon={<Plus size={14} />}
                          onClick={() =>
                            updateBlock(activeSectionIdx, {
                              content: {
                                images: [
                                  ...(activeSection.content?.images || []),
                                  { url: "", caption: "" },
                                ],
                              },
                            })
                          }
                        >
                          Add Gallery Photo
                        </Button>
                      </div>
                    )}

                    {activeSection.section_type === "video_embed" && (
                      <div className="za-form-stack">
                        <Input
                          label="Video URL (YouTube / Vimeo)"
                          value={activeSection.content?.video_url || ""}
                          onChange={(e) =>
                            updateBlock(activeSectionIdx, {
                              content: { ...(activeSection.content || {}), video_url: e.target.value },
                            })
                          }
                        />
                        <Input
                          label="Caption"
                          value={activeSection.content?.caption || ""}
                          onChange={(e) =>
                            updateBlock(activeSectionIdx, {
                              content: { ...(activeSection.content || {}), caption: e.target.value },
                            })
                          }
                        />
                      </div>
                    )}
                  </>
                )}
              </PanelBody>
            </Panel>
          </div>

          {/* RIGHT PANEL: Publishing, Settings, SEO & Revisions */}
          {!rightCollapsed && (
            <div
              className={`za-editor-sidebar-panel ${
                mobilePanel !== "settings" ? "za-editor-panel-hidden-mobile" : ""
              }`}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <Tabs
                activeTab={inspectorTab}
                onChange={setInspectorTab}
                tabs={[
                  { id: "settings", label: "Settings & SEO" },
                  { id: "revisions", label: "Revisions", count: revisions.length },
                ]}
              />

              {inspectorTab === "settings" ? (
                <>
                  <Panel>
                    <PanelHeader title="Page Settings" />
                    <PanelBody className="za-form-stack">
                      <Input
                        label="URL Slug"
                        value={pageForm.slug}
                        onChange={(e) => markFormChange({ slug: e.target.value })}
                      />
                      <ImageField
                        label="Featured Image"
                        value={pageForm.featured_image_url}
                        file={pageForm.featured_image_file}
                        allowLibrary={false}
                        onFileChange={(f) => markFormChange({ featured_image_file: f })}
                      />
                      <Input
                        label="Display Order"
                        type="number"
                        value={pageForm.display_order}
                        onChange={(e) => markFormChange({ display_order: e.target.value })}
                      />
                      <Switch
                        checked={pageForm.show_in_navigation}
                        onChange={(val) => markFormChange({ show_in_navigation: val })}
                        label="Show in navigation"
                      />
                    </PanelBody>
                  </Panel>

                  <Panel>
                    <PanelHeader title="SEO Metadata" />
                    <PanelBody className="za-form-stack">
                      <Input
                        label="SEO Title"
                        value={pageForm.meta_title}
                        onChange={(e) => markFormChange({ meta_title: e.target.value })}
                        hint={`${pageForm.meta_title.length}/60 chars`}
                      />
                      <Textarea
                        label="SEO Description"
                        rows={3}
                        value={pageForm.meta_description}
                        onChange={(e) => markFormChange({ meta_description: e.target.value })}
                        hint={`${pageForm.meta_description.length}/160 chars`}
                      />
                    </PanelBody>
                  </Panel>
                </>
              ) : (
                <Panel>
                  <PanelHeader
                    title={`Revision History (${revisions.length})`}
                    subtitle="Snapshots created on publish"
                  />
                  <PanelBody style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {revisions.length === 0 ? (
                      <p style={{ fontSize: 12, color: "var(--za-fg-secondary)" }}>
                        Publish to create the first revision snapshot.
                      </p>
                    ) : (
                      revisions.map((rev) => (
                        <div
                          key={rev.id}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 8,
                            padding: "8px 10px",
                            borderRadius: 10,
                            border: "1px solid var(--za-border)",
                            backgroundColor: "var(--za-surface-secondary)",
                          }}
                        >
                          <div>
                            <div style={{ fontSize: 12, fontWeight: 600, color: "var(--za-fg)" }}>v{rev.version_number}</div>
                            <div style={{ fontSize: 11, color: "var(--za-fg-secondary)" }}>
                              {new Date(rev.created_at).toLocaleDateString()}
                            </div>
                          </div>
                          <Button
                            size="sm"
                            variant="secondary"
                            icon={<RotateCcw size={12} />}
                            onClick={() => setRestoreTarget(rev)}
                          >
                            Restore
                          </Button>
                        </div>
                      ))
                    )}
                  </PanelBody>
                </Panel>
              )}
            </div>
          )}
        </div>

        {/* Public Styled Preview */}
        <Dialog
          open={previewOpen}
          onClose={() => setPreviewOpen(false)}
          title={`Live Website Preview — ${pageForm.title}`}
          description={`Rendered with public Zainussunna Academy layout and typography`}
          size="lg"
          footer={
            <>
              <Button
                variant="secondary"
                icon={<ExternalLink size={14} />}
                onClick={async () => {
                  try {
                    await persistDraft(true);
                    const res = await cmsApi.createPreviewToken("page", pageForm.id);
                    window.open(cmsApi.getPublicSiteUrl(res.preview_path), "_blank", "noopener,noreferrer");
                  } catch (err) {
                    addToast({ type: "error", title: "Preview failed", description: err.message });
                  }
                }}
              >
                Open Secure Preview Tab
              </Button>
              <Button variant="primary" onClick={() => setPreviewOpen(false)}>
                Close Preview
              </Button>
            </>
          }
        >
          <PublicPagePreview pageForm={pageForm} sections={sections} />
        </Dialog>

        <ConfirmDialog
          open={publishConfirmOpen}
          onClose={() => setPublishConfirmOpen(false)}
          onConfirm={handleConfirmPublish}
          title={`Publish "${pageForm.title}"?`}
          description="This will update the live website immediately and record a new revision snapshot."
          confirmLabel="Publish Live"
          loading={publishing}
        />

        <ConfirmDialog
          open={leaveConfirmOpen}
          onClose={() => setLeaveConfirmOpen(false)}
          onConfirm={() => {
            setLeaveConfirmOpen(false);
            setDirty(false);
            setSelectedId(null);
          }}
          title="Leave with unsaved changes?"
          description="Your latest edits have not finished saving. Discard unsaved edits and return to Pages?"
          confirmLabel="Leave Editor"
          destructive
        />

        <ConfirmDialog
          open={Boolean(restoreTarget)}
          onClose={() => setRestoreTarget(null)}
          onConfirm={handleRestoreRevision}
          title={`Restore revision v${restoreTarget?.version_number}?`}
          description="Loads this historical snapshot into your draft without overwriting the live page until you publish."
          confirmLabel="Restore to Draft"
        />
      </div>
    );
  }

  // ===========================================================================
  // PAGES MANAGER TABLE
  // ===========================================================================
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <PageHeader
        title="Pages"
        subtitle="Manage structured website pages, SEO metadata readiness, drafts, and revisions."
        actions={
          <Button
            variant="primary"
            size="sm"
            icon={<Plus size={14} />}
            onClick={() => setCreateOpen(true)}
          >
            Create Page
          </Button>
        }
      />

      {!loading && !error && (
        <div className="za-summary-strip">
          <div className="za-summary-pill">
            <span className="za-summary-pill-label">Total Pages</span>
            <span className="za-summary-pill-val">{totalCount}</span>
          </div>
          <div className="za-summary-pill">
            <span className="za-summary-pill-label">Published</span>
            <span className="za-summary-pill-val">{pages.filter((p) => p.is_published).length}</span>
          </div>
          <div className="za-summary-pill">
            <span className="za-summary-pill-label">SEO Configured</span>
            <span className="za-summary-pill-val">{pages.filter((p) => p.seo_configured).length}</span>
          </div>
        </div>
      )}

      <Panel>
        <div className="za-toolbar">
          <Tabs
            activeTab={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setPageNum(1);
            }}
            tabs={[
              { id: "all", label: "All Pages" },
              { id: "published", label: "Published" },
              { id: "draft", label: "Drafts" },
            ]}
          />
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", flex: 1, justifyContent: "flex-end" }}>
            <div style={{ minWidth: 210, flex: 1, maxWidth: 300 }}>
              <SearchInput
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPageNum(1);
                }}
                placeholder="Search pages by title or slug..."
              />
            </div>
            <div style={{ width: 195 }}>
              <Select
                value={ordering}
                onChange={(e) => setOrdering(e.target.value)}
                options={[
                  { value: "display_order", label: "Sort: Display Order" },
                  { value: "-updated_at", label: "Sort: Last Updated" },
                  { value: "title", label: "Sort: Title A-Z" },
                ]}
              />
            </div>
          </div>
        </div>

        {loading ? (
          <PageSkeleton rows={4} />
        ) : error ? (
          <ErrorState description={error} onRetry={loadPages} />
        ) : (
          <DataTable
            columns={[
              {
                key: "title",
                label: "Page Title",
                render: (row) => (
                  <span style={{ fontWeight: 600, color: "var(--za-fg)" }}>
                    {row.draft_title || row.title}
                  </span>
                ),
              },
              {
                key: "slug",
                label: "URL Slug",
                render: (row) => <span style={{ color: "var(--za-fg-secondary)" }}>/{row.slug}</span>,
              },
              {
                key: "status",
                label: "Status",
                render: (row) => (
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <Badge variant={row.is_published ? "success" : "warning"} dot>
                      {row.is_published ? "Published" : "Draft"}
                    </Badge>
                    {row.has_unpublished_changes && <Badge variant="neutral">Edited</Badge>}
                  </div>
                ),
              },
              {
                key: "updated_at",
                label: "Last Updated",
                render: (row) => new Date(row.updated_at).toLocaleDateString(),
              },
              {
                key: "seo",
                label: "SEO Status",
                render: (row) => (
                  <Badge variant={row.seo_configured ? "success" : "neutral"}>
                    {row.seo_configured ? "Configured" : "Default"}
                  </Badge>
                ),
              },
              {
                key: "actions",
                label: "",
                align: "right",
                render: (row) => (
                  <div style={{ display: "inline-flex", gap: 6 }} onClick={(e) => e.stopPropagation()}>
                    <a
                      href={cmsApi.getPublicSiteUrl(`/${row.slug}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="za-btn za-btn-ghost za-btn-sm za-btn-icon"
                      title="Preview public route"
                    >
                      <ExternalLink size={14} />
                    </a>
                    <Button size="sm" variant="secondary" onClick={() => openPageEditor(row.id)}>
                      Edit
                    </Button>
                    {!row.is_system && (
                      <Button
                        size="sm"
                        variant="ghost"
                        iconOnly
                        icon={<Trash2 size={14} />}
                        onClick={() => setDeleteTarget(row)}
                        aria-label="Delete page"
                      />
                    )}
                  </div>
                ),
              },
            ]}
            data={pages}
            onRowClick={(row) => openPageEditor(row.id)}
            pagination={{
              page: pageNum,
              totalPages: Math.max(1, Math.ceil(totalCount / 20)),
              totalItems: totalCount,
              onPageChange: setPageNum,
            }}
            emptyTitle="No pages found"
            emptyDescription="Create a page or adjust your search and status filters."
          />
        )}
      </Panel>

      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create New Page"
        description="New pages start in Draft status."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" loading={creating} onClick={handleCreatePage}>
              Create Draft Page
            </Button>
          </>
        }
      >
        <form className="za-form-stack" onSubmit={handleCreatePage}>
          <Input
            label="Page Title"
            required
            placeholder="e.g., Campus Facilities"
            value={newPage.title}
            onChange={(e) => setNewPage({ ...newPage, title: e.target.value })}
          />
          <Input
            label="URL Slug"
            placeholder="auto-generated-from-title"
            value={newPage.slug}
            onChange={(e) => setNewPage({ ...newPage, slug: e.target.value })}
          />
          <Textarea
            label="Introduction"
            rows={3}
            value={newPage.introduction}
            onChange={(e) => setNewPage({ ...newPage, introduction: e.target.value })}
          />
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeletePage}
        title={`Delete "${deleteTarget?.title}"?`}
        description="This permanently removes the page and its revision history."
        confirmLabel="Delete Page"
        destructive
      />
    </div>
  );
};

export default AdminPagesPage;
