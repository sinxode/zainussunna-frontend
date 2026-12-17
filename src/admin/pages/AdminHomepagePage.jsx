import React, { useEffect, useState, useCallback } from "react";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  ExternalLink,
  Plus,
  RotateCcw,
  Save,
  Send,
  Trash2,
} from "lucide-react";
import { cmsApi } from "../services/cmsApi";
import {
  Badge,
  Button,
  ConfirmDialog,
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
  Textarea,
  useToast,
} from "../components/ui";

const HOMEPAGE_TABS = [
  { id: "hero", label: "Hero" },
  { id: "stats", label: "Statistics" },
  { id: "about", label: "About" },
  { id: "features", label: "Features" },
  { id: "featured", label: "Programs & Faculty" },
  { id: "cta_contact", label: "CTA, Contact & Footer" },
  { id: "layout", label: "Order & Visibility" },
];

const SECTION_LABELS = {
  hero: "Hero Banner",
  stats: "Statistics Strip",
  about: "About Highlight",
  features: "Why Choose Us Features",
  programs: "Featured Programs",
  events: "Events & Announcements",
  cta: "Call To Action",
  faculty: "Featured Faculty",
  contact_strip: "Contact Strip",
};

export const AdminHomepagePage = () => {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("hero");

  const [meta, setMeta] = useState({ version: 1, has_unpublished_changes: false, published_at: null });
  const [draft, setDraft] = useState(null);
  const [programs, setPrograms] = useState([]);
  const [facultyList, setFacultyList] = useState([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [hp, progRes, facRes] = await Promise.all([
        cmsApi.getHomepage(),
        cmsApi.getPrograms({ page_size: 100 }),
        cmsApi.getFaculty({ page_size: 100 }),
      ]);
      setDraft(hp.draft_data || hp.published_data || {});
      setMeta({
        version: hp.version || 1,
        has_unpublished_changes: Boolean(hp.has_unpublished_changes),
        published_at: hp.published_at,
      });
      setPrograms(progRes?.results || progRes || []);
      setFacultyList(facRes?.results || facRes || []);
    } catch (err) {
      setError(err?.message || "Unable to load homepage configuration.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateSection = (sectionKey, patch) => {
    setDraft((prev) => ({
      ...prev,
      [sectionKey]: { ...(prev?.[sectionKey] || {}), ...patch },
    }));
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    try {
      const res = await cmsApi.saveHomepageDraft(draft);
      setMeta({
        version: res.version,
        has_unpublished_changes: res.has_unpublished_changes,
        published_at: res.published_at,
      });
      addToast({ type: "success", title: "Homepage draft saved" });
    } catch (err) {
      addToast({ type: "error", title: "Failed to save draft", description: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    try {
      await cmsApi.saveHomepageDraft(draft);
      const res = await cmsApi.publishHomepage();
      setDraft(res.draft_data);
      setMeta({
        version: res.version,
        has_unpublished_changes: res.has_unpublished_changes,
        published_at: res.published_at,
      });
      addToast({
        type: "success",
        title: `Homepage v${res.version} published`,
        description: "Live website visitors now see these updates.",
      });
    } catch (err) {
      addToast({ type: "error", title: "Publish failed", description: err.message });
    } finally {
      setPublishing(false);
    }
  };

  const handleDiscard = async () => {
    try {
      const res = await cmsApi.discardHomepageDraft();
      setDraft(res.draft_data);
      setMeta({
        version: res.version,
        has_unpublished_changes: res.has_unpublished_changes,
        published_at: res.published_at,
      });
      setDiscardOpen(false);
      addToast({ type: "info", title: "Draft changes discarded" });
    } catch (err) {
      addToast({ type: "error", title: "Failed to discard draft", description: err.message });
    }
  };

  const handleOpenSecurePreview = async () => {
    try {
      await cmsApi.saveHomepageDraft(draft);
      const tokenRes = await cmsApi.createPreviewToken("homepage");
      window.open(cmsApi.getPublicSiteUrl(tokenRes.preview_path || "/"), "_blank", "noopener,noreferrer");
    } catch (err) {
      addToast({ type: "error", title: "Could not open preview", description: err.message });
    }
  };

  if (loading) return <PageSkeleton rows={5} />;
  if (error || !draft) {
    return (
      <>
        <PageHeader title="Homepage" subtitle="Manage Zainussunna Academy homepage content" />
        <Panel>
          <ErrorState description={error || "Homepage data unavailable."} onRetry={loadData} />
        </Panel>
      </>
    );
  }

  const hero = draft.hero || {};
  const stats = Array.isArray(draft.stats) ? draft.stats : [];
  const about = draft.about || {};
  const features = draft.features || { items: [] };
  const programsSection = draft.programs_section || {};
  const facultySection = draft.faculty_section || {};
  const cta = draft.cta || {};
  const contactStrip = draft.contact_strip || {};
  const footer = draft.footer || {};
  const visibility = draft.section_visibility || {};
  const sectionOrder = Array.isArray(draft.section_order)
    ? draft.section_order
    : Object.keys(SECTION_LABELS);

  const toggleFeaturedProgram = (slug) => {
    const current = programsSection.featured_program_slugs || [];
    const next = current.includes(slug)
      ? current.filter((s) => s !== slug)
      : [...current, slug];
    updateSection("programs_section", { featured_program_slugs: next });
  };

  const toggleFeaturedFaculty = (id) => {
    const current = facultySection.featured_faculty_ids || [];
    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : [...current, id];
    updateSection("faculty_section", { featured_faculty_ids: next });
  };

  const moveSectionOrder = (idx, dir) => {
    const next = [...sectionOrder];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setDraft((prev) => ({ ...prev, section_order: next }));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <PageHeader
        title="Homepage"
        subtitle="Edit homepage sections safely as a draft, then publish to update the live website."
        actions={
          <>
            <Badge variant={meta.has_unpublished_changes ? "warning" : "success"} dot>
              {meta.has_unpublished_changes ? "Unpublished draft changes" : `Published v${meta.version}`}
            </Badge>
            <Button
              variant="secondary"
              size="sm"
              icon={<Eye size={14} />}
              onClick={() => setPreviewOpen(true)}
            >
              Quick Preview
            </Button>
            <Button
              variant="ghost"
              size="sm"
              icon={<ExternalLink size={14} />}
              onClick={handleOpenSecurePreview}
            >
              Preview on Site
            </Button>
            {meta.has_unpublished_changes && (
              <Button
                variant="ghost"
                size="sm"
                icon={<RotateCcw size={14} />}
                onClick={() => setDiscardOpen(true)}
              >
                Discard Draft
              </Button>
            )}
            <Button
              variant="secondary"
              size="sm"
              icon={<Save size={14} />}
              loading={saving}
              onClick={handleSaveDraft}
            >
              Save Draft
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<Send size={14} />}
              loading={publishing}
              onClick={handlePublish}
            >
              Publish Changes
            </Button>
          </>
        }
      />

      <div className="za-settings-shell">
        <nav className="za-settings-rail" aria-label="Homepage Sections">
          {HOMEPAGE_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`za-rail-btn ${activeTab === t.id ? "is-active" : ""}`}
              onClick={() => setActiveTab(t.id)}
            >
              <span>{t.label}</span>
              {t.id !== "layout" && t.id !== "featured" && t.id !== "cta_contact" && (
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    backgroundColor: visibility[t.id] !== false ? "var(--za-success)" : "var(--za-fg-muted)",
                    flexShrink: 0,
                  }}
                />
              )}
            </button>
          ))}
        </nav>

        <div style={{ minWidth: 0 }}>
      {activeTab === "hero" && (
        <Panel>
          <PanelHeader
            title="Hero Section"
            subtitle="Primary headline, background image, and action buttons"
            actions={
              <Switch
                checked={visibility.hero !== false}
                onChange={(val) =>
                  setDraft((p) => ({
                    ...p,
                    section_visibility: { ...(p.section_visibility || {}), hero: val },
                  }))
                }
                label="Visible"
              />
            }
          />
          <PanelBody className="za-form-stack">
            <div className="za-form-row">
              <Input
                label="Overline Badge"
                value={hero.overline || ""}
                onChange={(e) => updateSection("hero", { overline: e.target.value })}
              />
              <Input
                label="Highlighted Heading Phrase"
                value={hero.heading_highlight || ""}
                onChange={(e) => updateSection("hero", { heading_highlight: e.target.value })}
              />
            </div>
            <Input
              label="Main Heading"
              value={hero.heading || ""}
              onChange={(e) => updateSection("hero", { heading: e.target.value })}
            />
            <Textarea
              label="Hero Subtitle"
              rows={3}
              value={hero.subtitle || ""}
              onChange={(e) => updateSection("hero", { subtitle: e.target.value })}
            />
            <ImageField
              label="Hero Background Image"
              hint="Optional custom hero image; falls back to existing campus photography if empty."
              value={hero.image || ""}
              onUrlChange={(url) => updateSection("hero", { image: url })}
            />
            <Input
              label="Hero Image Alt Text"
              value={hero.image_alt || ""}
              onChange={(e) => updateSection("hero", { image_alt: e.target.value })}
            />
            <div className="za-form-row">
              <Input
                label="Primary Button Label"
                value={hero.primary_button?.label || ""}
                onChange={(e) =>
                  updateSection("hero", {
                    primary_button: { ...(hero.primary_button || {}), label: e.target.value },
                  })
                }
              />
              <Input
                label="Primary Button Destination"
                value={hero.primary_button?.url || ""}
                onChange={(e) =>
                  updateSection("hero", {
                    primary_button: { ...(hero.primary_button || {}), url: e.target.value },
                  })
                }
              />
            </div>
            <div className="za-form-row">
              <Input
                label="Secondary Button Label"
                value={hero.secondary_button?.label || ""}
                onChange={(e) =>
                  updateSection("hero", {
                    secondary_button: { ...(hero.secondary_button || {}), label: e.target.value },
                  })
                }
              />
              <Input
                label="Secondary Button Destination"
                value={hero.secondary_button?.url || ""}
                onChange={(e) =>
                  updateSection("hero", {
                    secondary_button: { ...(hero.secondary_button || {}), url: e.target.value },
                  })
                }
              />
            </div>
          </PanelBody>
        </Panel>
      )}

      {activeTab === "stats" && (
        <Panel>
          <PanelHeader
            title="Statistics Strip"
            subtitle="Animated counters displayed below the hero banner"
            actions={
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <Switch
                  checked={visibility.stats !== false}
                  onChange={(val) =>
                    setDraft((p) => ({
                      ...p,
                      section_visibility: { ...(p.section_visibility || {}), stats: val },
                    }))
                  }
                  label="Visible"
                />
                <Button
                  size="sm"
                  icon={<Plus size={14} />}
                  onClick={() =>
                    setDraft((p) => ({
                      ...p,
                      stats: [...stats, { value: 10, suffix: "+", label: "New Metric" }],
                    }))
                  }
                >
                  Add Stat
                </Button>
              </div>
            }
          />
          <PanelBody className="za-form-stack">
            {stats.map((stat, idx) => (
              <div key={idx} className="za-block-card">
                <div className="za-block-head">
                  <span style={{ fontWeight: 600, fontSize: 13 }}>Statistic #{idx + 1}</span>
                  <div style={{ display: "flex", gap: 4 }}>
                    <Button
                      variant="ghost"
                      size="sm"
                      iconOnly
                      disabled={idx === 0}
                      onClick={() => {
                        const next = [...stats];
                        [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                        setDraft((p) => ({ ...p, stats: next }));
                      }}
                      icon={<ArrowUp size={14} />}
                      aria-label="Move up"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      iconOnly
                      disabled={idx === stats.length - 1}
                      onClick={() => {
                        const next = [...stats];
                        [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                        setDraft((p) => ({ ...p, stats: next }));
                      }}
                      icon={<ArrowDown size={14} />}
                      aria-label="Move down"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      iconOnly
                      onClick={() =>
                        setDraft((p) => ({ ...p, stats: stats.filter((_, i) => i !== idx) }))
                      }
                      icon={<Trash2 size={14} />}
                      aria-label="Remove"
                    />
                  </div>
                </div>
                <div className="za-block-body">
                  <div className="za-form-row">
                    <Input
                      label="Number Value"
                      type="number"
                      value={stat.value ?? ""}
                      onChange={(e) => {
                        const next = [...stats];
                        next[idx] = { ...stat, value: Number(e.target.value) };
                        setDraft((p) => ({ ...p, stats: next }));
                      }}
                    />
                    <Input
                      label="Suffix (e.g. + or %)"
                      value={stat.suffix || ""}
                      onChange={(e) => {
                        const next = [...stats];
                        next[idx] = { ...stat, suffix: e.target.value };
                        setDraft((p) => ({ ...p, stats: next }));
                      }}
                    />
                  </div>
                  <Input
                    label="Label"
                    value={stat.label || ""}
                    onChange={(e) => {
                      const next = [...stats];
                      next[idx] = { ...stat, label: e.target.value };
                      setDraft((p) => ({ ...p, stats: next }));
                    }}
                  />
                </div>
              </div>
            ))}
          </PanelBody>
        </Panel>
      )}

      {activeTab === "about" && (
        <Panel>
          <PanelHeader
            title="About Section"
            subtitle="Academy story preview on the homepage"
            actions={
              <Switch
                checked={visibility.about !== false}
                onChange={(val) =>
                  setDraft((p) => ({
                    ...p,
                    section_visibility: { ...(p.section_visibility || {}), about: val },
                  }))
                }
                label="Visible"
              />
            }
          />
          <PanelBody className="za-form-stack">
            <div className="za-form-row">
              <Input
                label="Overline"
                value={about.overline || ""}
                onChange={(e) => updateSection("about", { overline: e.target.value })}
              />
              <Input
                label="Heading"
                value={about.heading || ""}
                onChange={(e) => updateSection("about", { heading: e.target.value })}
              />
            </div>
            <Textarea
              label="Description"
              rows={4}
              value={about.description || ""}
              onChange={(e) => updateSection("about", { description: e.target.value })}
            />
            <Textarea
              label="Highlight Bullet Points (one per line)"
              rows={3}
              value={(about.points || []).join("\n")}
              onChange={(e) =>
                updateSection("about", {
                  points: e.target.value.split("\n").filter((l) => l.trim() !== ""),
                })
              }
            />
            <ImageField
              label="About Section Image"
              value={about.image || ""}
              onUrlChange={(url) => updateSection("about", { image: url })}
            />
            <Input
              label="About Image Alt Text"
              value={about.image_alt || ""}
              onChange={(e) => updateSection("about", { image_alt: e.target.value })}
            />
            <div className="za-form-row">
              <Input
                label="Button Label"
                value={about.button_label || ""}
                onChange={(e) => updateSection("about", { button_label: e.target.value })}
              />
              <Input
                label="Button Destination"
                value={about.button_url || ""}
                onChange={(e) => updateSection("about", { button_url: e.target.value })}
              />
            </div>
          </PanelBody>
        </Panel>
      )}

      {activeTab === "features" && (
        <Panel>
          <PanelHeader
            title="Features Section"
            subtitle="Core pillars displayed on the homepage"
            actions={
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <Switch
                  checked={visibility.features !== false}
                  onChange={(val) =>
                    setDraft((p) => ({
                      ...p,
                      section_visibility: { ...(p.section_visibility || {}), features: val },
                    }))
                  }
                  label="Visible"
                />
                <Button
                  size="sm"
                  icon={<Plus size={14} />}
                  onClick={() =>
                    updateSection("features", {
                      items: [
                        ...(features.items || []),
                        { icon: "book-open", title: "New Feature", description: "" },
                      ],
                    })
                  }
                >
                  Add Feature
                </Button>
              </div>
            }
          />
          <PanelBody className="za-form-stack">
            <div className="za-form-row">
              <Input
                label="Overline"
                value={features.overline || ""}
                onChange={(e) => updateSection("features", { overline: e.target.value })}
              />
              <Input
                label="Section Heading"
                value={features.heading || ""}
                onChange={(e) => updateSection("features", { heading: e.target.value })}
              />
            </div>
            <Input
              label="Section Subtitle"
              value={features.subtitle || ""}
              onChange={(e) => updateSection("features", { subtitle: e.target.value })}
            />
            {(features.items || []).map((feat, idx) => (
              <div key={idx} className="za-block-card">
                <div className="za-block-head">
                  <span style={{ fontWeight: 600, fontSize: 13 }}>{feat.title || `Feature #${idx + 1}`}</span>
                  <div style={{ display: "flex", gap: 4 }}>
                    <Button
                      variant="ghost"
                      size="sm"
                      iconOnly
                      disabled={idx === 0}
                      onClick={() => {
                        const next = [...(features.items || [])];
                        [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                        updateSection("features", { items: next });
                      }}
                      icon={<ArrowUp size={14} />}
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      iconOnly
                      disabled={idx === (features.items || []).length - 1}
                      onClick={() => {
                        const next = [...(features.items || [])];
                        [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                        updateSection("features", { items: next });
                      }}
                      icon={<ArrowDown size={14} />}
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      iconOnly
                      onClick={() =>
                        updateSection("features", {
                          items: (features.items || []).filter((_, i) => i !== idx),
                        })
                      }
                      icon={<Trash2 size={14} />}
                    />
                  </div>
                </div>
                <div className="za-block-body">
                  <div className="za-form-row">
                    <Input
                      label="Title"
                      value={feat.title || ""}
                      onChange={(e) => {
                        const next = [...(features.items || [])];
                        next[idx] = { ...feat, title: e.target.value };
                        updateSection("features", { items: next });
                      }}
                    />
                    <Select
                      label="Icon"
                      value={feat.icon || "book-open"}
                      onChange={(e) => {
                        const next = [...(features.items || [])];
                        next[idx] = { ...feat, icon: e.target.value };
                        updateSection("features", { items: next });
                      }}
                      options={[
                        { value: "book-open", label: "Book Open" },
                        { value: "search", label: "Search / Research" },
                        { value: "sparkles", label: "Sparkles / Holistic" },
                        { value: "school", label: "School / Campus" },
                        { value: "award", label: "Award" },
                        { value: "users", label: "Community / Users" },
                      ]}
                    />
                  </div>
                  <Textarea
                    label="Description"
                    rows={2}
                    value={feat.description || ""}
                    onChange={(e) => {
                      const next = [...(features.items || [])];
                      next[idx] = { ...feat, description: e.target.value };
                      updateSection("features", { items: next });
                    }}
                  />
                </div>
              </div>
            ))}
          </PanelBody>
        </Panel>
      )}

      {activeTab === "featured" && (
        <div className="za-grid za-grid-2">
          <Panel>
            <PanelHeader
              title="Featured Programs"
              subtitle="Select which programs appear on the homepage"
              actions={
                <Switch
                  checked={visibility.programs !== false}
                  onChange={(val) =>
                    setDraft((p) => ({
                      ...p,
                      section_visibility: { ...(p.section_visibility || {}), programs: val },
                    }))
                  }
                  label="Visible"
                />
              }
            />
            <PanelBody className="za-form-stack">
              <div className="za-form-row">
                <Input
                  label="Overline"
                  value={programsSection.overline || ""}
                  onChange={(e) => updateSection("programs_section", { overline: e.target.value })}
                />
                <Input
                  label="Heading"
                  value={programsSection.heading || ""}
                  onChange={(e) => updateSection("programs_section", { heading: e.target.value })}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <span className="za-label">Selected Programs</span>
                {programs.map((prog) => {
                  const selected = (programsSection.featured_program_slugs || []).includes(prog.slug);
                  return (
                    <label
                      key={prog.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "10px 12px",
                        border: selected ? "1px solid var(--za-accent)" : "1px solid var(--za-border)",
                        borderRadius: 10,
                        backgroundColor: selected ? "var(--za-accent-soft)" : "var(--za-surface)",
                        cursor: "pointer",
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13, color: "var(--za-fg)" }}>{prog.name}</div>
                        <div style={{ fontSize: 12, color: "var(--za-fg-secondary)" }}>{prog.subtitle}</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleFeaturedProgram(prog.slug)}
                      />
                    </label>
                  );
                })}
              </div>
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader
              title="Featured Faculty"
              subtitle="Choose which instructors appear on the homepage"
              actions={
                <Switch
                  checked={visibility.faculty !== false}
                  onChange={(val) =>
                    setDraft((p) => ({
                      ...p,
                      section_visibility: { ...(p.section_visibility || {}), faculty: val },
                    }))
                  }
                  label="Visible"
                />
              }
            />
            <PanelBody className="za-form-stack">
              <div className="za-form-row">
                <Input
                  label="Overline"
                  value={facultySection.overline || ""}
                  onChange={(e) => updateSection("faculty_section", { overline: e.target.value })}
                />
                <Input
                  label="Heading"
                  value={facultySection.heading || ""}
                  onChange={(e) => updateSection("faculty_section", { heading: e.target.value })}
                />
              </div>
              <Textarea
                label="Section Description"
                rows={2}
                value={facultySection.description || ""}
                onChange={(e) => updateSection("faculty_section", { description: e.target.value })}
              />
              <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 260, overflowY: "auto" }}>
                <span className="za-label">Featured Faculty Members (leave all unchecked to auto-pick top ordered)</span>
                {facultyList.map((f) => {
                  const selected = (facultySection.featured_faculty_ids || []).includes(f.id);
                  return (
                    <label
                      key={f.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "9px 12px",
                        border: selected ? "1px solid var(--za-accent)" : "1px solid var(--za-border)",
                        borderRadius: 10,
                        backgroundColor: selected ? "var(--za-accent-soft)" : "var(--za-surface)",
                        cursor: "pointer",
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13, color: "var(--za-fg)" }}>{f.name}</div>
                        <div style={{ fontSize: 12, color: "var(--za-fg-secondary)" }}>{f.role}</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleFeaturedFaculty(f.id)}
                      />
                    </label>
                  );
                })}
              </div>
            </PanelBody>
          </Panel>
        </div>
      )}

      {activeTab === "cta_contact" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Panel>
            <PanelHeader
              title="Call To Action Banner"
              actions={
                <Switch
                  checked={visibility.cta !== false}
                  onChange={(val) =>
                    setDraft((p) => ({
                      ...p,
                      section_visibility: { ...(p.section_visibility || {}), cta: val },
                    }))
                  }
                  label="Visible"
                />
              }
            />
            <PanelBody className="za-form-stack">
              <div className="za-form-row">
                <Input
                  label="Overline"
                  value={cta.overline || ""}
                  onChange={(e) => updateSection("cta", { overline: e.target.value })}
                />
                <Input
                  label="Heading"
                  value={cta.heading || ""}
                  onChange={(e) => updateSection("cta", { heading: e.target.value })}
                />
              </div>
              <Textarea
                label="Description"
                rows={2}
                value={cta.description || ""}
                onChange={(e) => updateSection("cta", { description: e.target.value })}
              />
              <div className="za-form-row">
                <Input
                  label="Primary Button Label"
                  value={cta.primary_button?.label || ""}
                  onChange={(e) =>
                    updateSection("cta", {
                      primary_button: { ...(cta.primary_button || {}), label: e.target.value },
                    })
                  }
                />
                <Input
                  label="Primary Button URL"
                  value={cta.primary_button?.url || ""}
                  onChange={(e) =>
                    updateSection("cta", {
                      primary_button: { ...(cta.primary_button || {}), url: e.target.value },
                    })
                  }
                />
              </div>
              <div className="za-form-row">
                <Input
                  label="Secondary Button Label"
                  value={cta.secondary_button?.label || ""}
                  onChange={(e) =>
                    updateSection("cta", {
                      secondary_button: { ...(cta.secondary_button || {}), label: e.target.value },
                    })
                  }
                />
                <Input
                  label="Secondary Button URL"
                  value={cta.secondary_button?.url || ""}
                  onChange={(e) =>
                    updateSection("cta", {
                      secondary_button: { ...(cta.secondary_button || {}), url: e.target.value },
                    })
                  }
                />
              </div>
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader
              title="Contact Strip & Footer Summary"
              actions={
                <Switch
                  checked={visibility.contact_strip !== false}
                  onChange={(val) =>
                    setDraft((p) => ({
                      ...p,
                      section_visibility: { ...(p.section_visibility || {}), contact_strip: val },
                    }))
                  }
                  label="Contact Strip Visible"
                />
              }
            />
            <PanelBody className="za-form-stack">
              <div className="za-form-row">
                <Input
                  label="Phone Display"
                  value={contactStrip.phone || ""}
                  onChange={(e) => updateSection("contact_strip", { phone: e.target.value })}
                />
                <Input
                  label="WhatsApp URL"
                  value={contactStrip.whatsapp_url || ""}
                  onChange={(e) => updateSection("contact_strip", { whatsapp_url: e.target.value })}
                />
              </div>
              <div className="za-form-row">
                <Input
                  label="Location Label"
                  value={contactStrip.location_label || ""}
                  onChange={(e) => updateSection("contact_strip", { location_label: e.target.value })}
                />
                <Input
                  label="Location Maps URL"
                  value={contactStrip.location_url || ""}
                  onChange={(e) => updateSection("contact_strip", { location_url: e.target.value })}
                />
              </div>
              <Textarea
                label="Footer Highlight Description"
                rows={2}
                value={footer.description || ""}
                onChange={(e) => updateSection("footer", { description: e.target.value })}
                hint="Global footer contact details, links, and social profiles can also be configured in Website Settings & Navigation."
              />
            </PanelBody>
          </Panel>
        </div>
      )}

      {activeTab === "layout" && (
        <Panel>
          <PanelHeader
            title="Section Ordering & Visibility"
            subtitle="Control the order and visibility of homepage sections"
          />
          <PanelBody className="za-form-stack">
            {sectionOrder.map((key, idx) => (
              <div
                key={key}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px 14px",
                  border: "1px solid var(--za-border)",
                  borderRadius: 10,
                  backgroundColor: "var(--za-surface-secondary)",
                  gap: 12,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <CheckCircle2
                    size={16}
                    style={{ color: visibility[key] !== false ? "var(--za-success)" : "var(--za-fg-muted)" }}
                  />
                  <span style={{ fontWeight: 600, fontSize: 14 }}>
                    {SECTION_LABELS[key] || key}
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Switch
                    checked={visibility[key] !== false}
                    onChange={(val) =>
                      setDraft((p) => ({
                        ...p,
                        section_visibility: { ...(p.section_visibility || {}), [key]: val },
                      }))
                    }
                  />
                  <Button
                    variant="secondary"
                    size="sm"
                    iconOnly
                    disabled={idx === 0}
                    onClick={() => moveSectionOrder(idx, -1)}
                    icon={<ArrowUp size={14} />}
                    aria-label="Move up"
                  />
                  <Button
                    variant="secondary"
                    size="sm"
                    iconOnly
                    disabled={idx === sectionOrder.length - 1}
                    onClick={() => moveSectionOrder(idx, 1)}
                    icon={<ArrowDown size={14} />}
                    aria-label="Move down"
                  />
                </div>
              </div>
            ))}
          </PanelBody>
        </Panel>
      )}
        </div>
      </div>

      <ConfirmDialog
        open={discardOpen}
        onClose={() => setDiscardOpen(false)}
        onConfirm={handleDiscard}
        title="Discard unpublished homepage changes?"
        description="This will revert your draft back to the currently published homepage version."
        confirmLabel="Discard Draft"
        destructive
      />

      <Dialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Homepage Draft Preview"
        description="Summary preview of your draft section order, visibility, and copy"
        size="lg"
        footer={
          <Button variant="primary" onClick={() => setPreviewOpen(false)}>
            Close Preview
          </Button>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {visibility.hero !== false && (
            <div style={{ padding: 24, borderRadius: 12, backgroundColor: "#0B132B", color: "#FFFFFF" }}>
              <div style={{ fontSize: 11, textTransform: "uppercase", color: "#D4AF37", letterSpacing: "0.1em" }}>
                {hero.overline}
              </div>
              <h2 style={{ color: "#FFFFFF", fontSize: 24, marginTop: 6 }}>
                {hero.heading} <span style={{ color: "#D4AF37" }}>{hero.heading_highlight}</span>
              </h2>
              <p style={{ color: "rgba(255,255,255,0.8)", marginTop: 8, fontSize: 14 }}>
                {hero.subtitle}
              </p>
              <div style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap" }}>
                {hero.primary_button?.label && (
                  <span style={{ padding: "8px 14px", borderRadius: 8, backgroundColor: "#D4AF37", color: "#0B132B", fontWeight: 700, fontSize: 13 }}>
                    {hero.primary_button.label}
                  </span>
                )}
                {hero.secondary_button?.label && (
                  <span style={{ padding: "8px 14px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.3)", color: "#FFFFFF", fontSize: 13 }}>
                    {hero.secondary_button.label}
                  </span>
                )}
              </div>
            </div>
          )}

          {visibility.stats !== false && stats.length > 0 && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 10 }}>
              {stats.map((s, i) => (
                <div key={i} style={{ padding: 14, borderRadius: 10, border: "1px solid var(--za-border)", backgroundColor: "var(--za-surface-secondary)", textAlign: "center" }}>
                  <div style={{ fontSize: 20, fontWeight: 700, color: "#0B132B" }}>{s.value}{s.suffix}</div>
                  <div style={{ fontSize: 12, color: "var(--za-fg-secondary)" }}>{s.label}</div>
                </div>
              ))}
            </div>
          )}

          {visibility.about !== false && (
            <div style={{ padding: 18, borderRadius: 10, border: "1px solid var(--za-border)", backgroundColor: "var(--za-surface)" }}>
              <div style={{ fontSize: 11, color: "#A68A2D", fontWeight: 700 }}>{about.overline}</div>
              <h3 style={{ fontSize: 18, marginTop: 4 }}>{about.heading}</h3>
              <p style={{ fontSize: 13, color: "var(--za-fg-secondary)", marginTop: 6 }}>{about.description}</p>
            </div>
          )}

          {visibility.cta !== false && (
            <div style={{ padding: 18, borderRadius: 10, border: "1px solid var(--za-border)", backgroundColor: "var(--za-surface-secondary)" }}>
              <div style={{ fontSize: 11, color: "#A68A2D", fontWeight: 700 }}>{cta.overline}</div>
              <h3 style={{ fontSize: 18, marginTop: 4 }}>{cta.heading}</h3>
              <p style={{ fontSize: 13, color: "var(--za-fg-secondary)", marginTop: 6 }}>{cta.description}</p>
            </div>
          )}
        </div>
      </Dialog>
    </div>
  );
};

export default AdminHomepagePage;
