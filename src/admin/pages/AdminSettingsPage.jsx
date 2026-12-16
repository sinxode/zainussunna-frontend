import React, { useEffect, useState, useCallback } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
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

export const AdminSettingsPage = () => {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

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
        subtitle="Manage global branding, contact numbers, working hours, social links, and footer text."
        actions={
          <Button type="submit" variant="primary" size="sm" icon={<Save size={14} />} loading={saving}>
            Save Settings
          </Button>
        }
      />

      <div className="za-grid za-grid-2">
        <Panel>
          <PanelHeader title="Academy Identity & Branding" />
          <PanelBody className="za-form-stack">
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
            <Switch
              checked={form.admissions_open}
              onChange={(val) => setForm({ ...form, admissions_open: val })}
              label="Admissions Open"
            />
          </PanelBody>
        </Panel>

        <Panel>
          <PanelHeader title="Contact & Location" />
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
      </div>

      <div className="za-grid za-grid-2">
        <Panel>
          <PanelHeader
            title="Opening / Working Hours"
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
            {form.working_hours.map((row, idx) => (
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
                />
              </div>
            ))}
          </PanelBody>
        </Panel>

        <Panel>
          <PanelHeader title="Social Media & Footer" />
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
      </div>
    </form>
  );
};

export default AdminSettingsPage;
