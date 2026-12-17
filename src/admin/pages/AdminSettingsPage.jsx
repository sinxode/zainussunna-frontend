import React, { useEffect, useState, useCallback } from "react";
import { Building2, Clock, Globe2, Phone, Plus, Save, Share2, Trash2 } from "lucide-react";
import { cmsApi } from "../services/cmsApi";
import {
  Button,
  ErrorState,
  ImageField,
  Input,
  PageHeader,
  PageSkeleton,
  Panel,
  PanelBody,
  PanelHeader,
  Switch,
  Textarea,
  useToast,
} from "../components/ui";

const SETTINGS_CATEGORIES = [
  { id: "branding", label: "Identity & Branding", icon: Building2 },
  { id: "contact", label: "Contact & Location", icon: Phone },
  { id: "hours", label: "Opening Hours", icon: Clock },
  { id: "social", label: "Social & Footer", icon: Share2 },
];

export const AdminSettingsPage = () => {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [activeCategory, setActiveCategory] = useState("branding");

  const [form, setForm] = useState({
    site_name: "",
    tagline: "",
    contact_phone: "",
    whatsapp_number: "",
    contact_email: "",
    address_line: "",
    city_state: "",
    map_embed_url: "",
    map_link_url: "",
    footer_description: "",
    copyright_text: "",
    admissions_open: true,
    working_hours: [],
    social_links: { facebook: "", instagram: "", youtube: "" },
    logoUrl: "",
    logoFile: null,
    faviconUrl: "",
    faviconFile: null,
  });

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await cmsApi.getSettings();
      setForm({
        site_name: res.site_name || "",
        tagline: res.tagline || "",
        contact_phone: res.contact_phone || "",
        whatsapp_number: res.whatsapp_number || "",
        contact_email: res.contact_email || "",
        address_line: res.address_line || "",
        city_state: res.city_state || "",
        map_embed_url: res.map_embed_url || "",
        map_link_url: res.map_link_url || "",
        footer_description: res.footer_description || "",
        copyright_text: res.copyright_text || "",
        admissions_open: res.admissions_open !== false,
        working_hours: Array.isArray(res.working_hours) ? res.working_hours : [],
        social_links: res.social_links || { facebook: "", instagram: "", youtube: "" },
        logoUrl: res.logo || "",
        logoFile: null,
        faviconUrl: res.favicon || "",
        faviconFile: null,
      });
    } catch (err) {
      setError(err?.message || "Failed to load website settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        site_name: form.site_name.trim(),
        tagline: form.tagline.trim(),
        contact_phone: form.contact_phone.trim(),
        whatsapp_number: form.whatsapp_number.trim(),
        contact_email: form.contact_email.trim(),
        address_line: form.address_line.trim(),
        city_state: form.city_state.trim(),
        map_embed_url: form.map_embed_url.trim(),
        map_link_url: form.map_link_url.trim(),
        footer_description: form.footer_description.trim(),
        copyright_text: form.copyright_text.trim(),
        admissions_open: Boolean(form.admissions_open),
        working_hours: form.working_hours,
        social_links: form.social_links,
      };
      if (form.logoFile instanceof File) payload.logo = form.logoFile;
      if (form.faviconFile instanceof File) payload.favicon = form.faviconFile;

      await cmsApi.updateSettings(payload);
      addToast({ type: "success", title: "Website settings saved" });
      loadSettings();
    } catch (err) {
      addToast({ type: "error", title: "Save failed", description: err.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageSkeleton rows={5} />;
  if (error) {
    return (
      <>
        <PageHeader title="Website Settings" subtitle="Global academy identity and contact settings" />
        <Panel>
          <ErrorState description={error} onRetry={loadSettings} />
        </Panel>
      </>
    );
  }

  return (
    <form style={{ display: "flex", flexDirection: "column", gap: 20 }} onSubmit={handleSave}>
      <PageHeader
        title="Website Settings"
        subtitle="Manage global Academy branding, contact channels, opening hours, social links, and footer text."
        actions={
          <Button type="submit" variant="primary" size="sm" icon={<Save size={14} />} loading={saving}>
            Save Settings
          </Button>
        }
      />

      <div className="za-settings-shell">
        <nav className="za-settings-rail" aria-label="Settings Categories">
          {SETTINGS_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                type="button"
                className={`za-rail-btn ${activeCategory === cat.id ? "is-active" : ""}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 9 }}>
                  <Icon size={15} />
                  <span>{cat.label}</span>
                </span>
              </button>
            );
          })}
        </nav>

        <div>
          {activeCategory === "branding" && (
            <Panel>
              <PanelHeader
                title="Academy Identity & Branding"
                subtitle="Controls the brand name, logo, favicon, and global admissions toggle"
              />
              <PanelBody className="za-form-stack">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 14,
                    padding: "14px 16px",
                    borderRadius: 14,
                    border: "1px solid var(--za-accent-soft-border)",
                    background: "linear-gradient(125deg, #FFFFFF 0%, #F2F7EA 100%)",
                    flexWrap: "wrap",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    {(form.logoFile || form.logoUrl) && (
                      <img
                        src={
                          form.logoFile
                            ? URL.createObjectURL(form.logoFile)
                            : cmsApi.getMediaUrl(form.logoUrl)
                        }
                        alt={form.site_name || "Academy logo"}
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 10,
                          objectFit: "contain",
                          backgroundColor: "#FFFFFF",
                          border: "1px solid var(--za-border)",
                          padding: 4,
                        }}
                      />
                    )}
                    <div>
                      <div style={{ fontFamily: '"DMSans", sans-serif', fontWeight: 700, fontSize: 15, color: "var(--za-fg)" }}>
                        {form.site_name || "Zainussunna Academy"}
                      </div>
                      <div style={{ fontSize: 12.5, color: "var(--za-fg-secondary)" }}>
                        {form.tagline || "Structured Islamic Education"}
                      </div>
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      padding: "4px 10px",
                      borderRadius: 9999,
                      backgroundColor: form.admissions_open ? "#ECF7F1" : "#FDF1F1",
                      color: form.admissions_open ? "#27865B" : "#CE5555",
                    }}
                  >
                    {form.admissions_open ? "Admissions Open" : "Admissions Closed"}
                  </span>
                </div>
                <div className="za-form-row">
                  <Input
                    label="Academy Name"
                    required
                    value={form.site_name}
                    onChange={(e) => setForm({ ...form, site_name: e.target.value })}
                  />
                  <Input
                    label="Tagline"
                    value={form.tagline}
                    onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  />
                </div>
                <div className="za-form-row">
                  <ImageField
                    label="Website Logo"
                    value={form.logoUrl}
                    file={form.logoFile}
                    allowLibrary={false}
                    onFileChange={(f) => setForm({ ...form, logoFile: f })}
                  />
                  <ImageField
                    label="Favicon"
                    value={form.faviconUrl}
                    file={form.faviconFile}
                    allowLibrary={false}
                    onFileChange={(f) => setForm({ ...form, faviconFile: f })}
                  />
                </div>
                <Switch
                  checked={form.admissions_open}
                  onChange={(val) => setForm({ ...form, admissions_open: val })}
                  label="Admissions Open"
                  hint="Toggle website-wide admissions availability notice."
                />
              </PanelBody>
            </Panel>
          )}

          {activeCategory === "contact" && (
            <Panel>
              <PanelHeader
                title="Contact & Campus Location"
                subtitle="Displayed across header/footer contact strips and the Contact page"
              />
              <PanelBody className="za-form-stack">
                <div className="za-form-row">
                  <Input
                    label="Phone Number"
                    value={form.contact_phone}
                    onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
                  />
                  <Input
                    label="WhatsApp Number"
                    value={form.whatsapp_number}
                    onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
                  />
                </div>
                <Input
                  label="Email Address"
                  type="email"
                  value={form.contact_email}
                  onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
                />
                <div className="za-form-row">
                  <Input
                    label="Address Line"
                    value={form.address_line}
                    onChange={(e) => setForm({ ...form, address_line: e.target.value })}
                  />
                  <Input
                    label="City / State / Country"
                    value={form.city_state}
                    onChange={(e) => setForm({ ...form, city_state: e.target.value })}
                  />
                </div>
                <Input
                  label="Google Maps Link URL"
                  value={form.map_link_url}
                  onChange={(e) => setForm({ ...form, map_link_url: e.target.value })}
                />
                <Input
                  label="Google Maps Embed URL"
                  value={form.map_embed_url}
                  onChange={(e) => setForm({ ...form, map_embed_url: e.target.value })}
                />
              </PanelBody>
            </Panel>
          )}

          {activeCategory === "hours" && (
            <Panel>
              <PanelHeader
                title="Opening / Working Hours"
                subtitle="Schedule rows displayed on the Contact page and footer"
                actions={
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    icon={<Plus size={14} />}
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        working_hours: [...p.working_hours, { day: "", time: "" }],
                      }))
                    }
                  >
                    Add Row
                  </Button>
                }
              />
              <PanelBody className="za-form-stack">
                {form.working_hours.length === 0 ? (
                  <p style={{ fontSize: 13, color: "var(--za-fg-secondary)" }}>
                    No schedule rows added yet. Click &ldquo;Add Row&rdquo; above to add campus hours.
                  </p>
                ) : (
                  form.working_hours.map((row, idx) => (
                    <div key={idx} style={{ display: "flex", gap: 10, alignItems: "center" }}>
                      <Input
                        placeholder="Day (e.g. Mon - Fri)"
                        value={row.day || ""}
                        onChange={(e) => {
                          const next = [...form.working_hours];
                          next[idx] = { ...row, day: e.target.value };
                          setForm({ ...form, working_hours: next });
                        }}
                      />
                      <Input
                        placeholder="Hours (e.g. 8:00 AM - 6:00 PM)"
                        value={row.time || ""}
                        onChange={(e) => {
                          const next = [...form.working_hours];
                          next[idx] = { ...row, time: e.target.value };
                          setForm({ ...form, working_hours: next });
                        }}
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        iconOnly
                        icon={<Trash2 size={14} />}
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            working_hours: p.working_hours.filter((_, i) => i !== idx),
                          }))
                        }
                        aria-label="Remove working hour row"
                      />
                    </div>
                  ))
                )}
              </PanelBody>
            </Panel>
          )}

          {activeCategory === "social" && (
            <Panel>
              <PanelHeader
                title="Social Media & Footer"
                subtitle="Official social profile URLs and footer summary text"
                actions={<Globe2 size={15} style={{ color: "var(--za-fg-muted)" }} />}
              />
              <PanelBody className="za-form-stack">
                <Input
                  label="Facebook URL"
                  value={form.social_links?.facebook || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      social_links: { ...(form.social_links || {}), facebook: e.target.value },
                    })
                  }
                />
                <Input
                  label="Instagram URL"
                  value={form.social_links?.instagram || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      social_links: { ...(form.social_links || {}), instagram: e.target.value },
                    })
                  }
                />
                <Input
                  label="YouTube URL"
                  value={form.social_links?.youtube || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      social_links: { ...(form.social_links || {}), youtube: e.target.value },
                    })
                  }
                />
                <Textarea
                  label="Footer Description"
                  rows={2}
                  value={form.footer_description}
                  onChange={(e) => setForm({ ...form, footer_description: e.target.value })}
                />
                <Input
                  label="Copyright Text"
                  value={form.copyright_text}
                  onChange={(e) => setForm({ ...form, copyright_text: e.target.value })}
                />
              </PanelBody>
            </Panel>
          )}
        </div>
      </div>
    </form>
  );
};

export default AdminSettingsPage;
