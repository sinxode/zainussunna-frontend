import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  CalendarPlus,
  ExternalLink,
  FileCheck,
  FileEdit,
  FilePlus,
  Globe,
  House,
  Image as ImageIcon,
  Plus,
  RefreshCw,
  Upload,
} from "lucide-react";
import { cmsApi } from "../services/cmsApi";
import { useAdminAuth } from "../context/AdminAuthContext";
import {
  Badge,
  Button,
  DataTable,
  ErrorState,
  PageSkeleton,
  Panel,
  PanelBody,
  PanelHeader,
  StatCard,
} from "../components/ui";

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export const AdminOverviewPage = () => {
  const { user } = useAdminAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [counts, setCounts] = useState({});
  const [pages, setPages] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [homepagePreview, setHomepagePreview] = useState(null);
  const [homepageMeta, setHomepageMeta] = useState(null);
  const [siteName, setSiteName] = useState("Zainussunna Academy");

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [overviewRes, pagesRes, homepageRes, settingsRes] = await Promise.all([
        cmsApi.getOverview(),
        cmsApi.getPages({ ordering: "-updated_at", page_size: 8 }),
        cmsApi.getHomepage().catch(() => null),
        cmsApi.getSettings().catch(() => null),
      ]);
      setCounts(overviewRes?.counts || {});
      setRecentActivity(overviewRes?.recent_activity || []);
      setPages(pagesRes?.results || pagesRes || []);
      if (homepageRes) {
        setHomepagePreview(homepageRes.published_data || homepageRes.draft_data || null);
        setHomepageMeta({
          version: homepageRes.version || 1,
          updated_at: homepageRes.updated_at || homepageRes.published_at || null,
          has_unpublished_changes: Boolean(homepageRes.has_unpublished_changes),
        });
      }
      if (settingsRes?.site_name || settingsRes?.academy_name) {
        setSiteName(settingsRes.site_name || settingsRes.academy_name);
      }
    } catch (err) {
      setError(err?.message || "Failed to load CMS overview.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  if (loading) {
    return <PageSkeleton rows={5} />;
  }

  if (error) {
    return (
      <Panel>
        <ErrorState description={error} onRetry={loadOverview} />
      </Panel>
    );
  }

  const todayFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const quickActions = [
    {
      label: "Edit Homepage",
      desc: "Hero, stats & sections",
      to: "/admin/homepage",
      icon: House,
    },
    {
      label: "Create Page",
      desc: "Open page studio",
      to: "/admin/pages?create=1",
      icon: FilePlus,
    },
    {
      label: "Add Program",
      desc: "Curriculum & tracks",
      to: "/admin/programs?create=1",
      icon: Plus,
    },
    {
      label: "Upload Media",
      desc: "Photos & assets",
      to: "/admin/media",
      icon: Upload,
    },
  ];

  const totalPages = counts.pages_total || 0;
  const publishedPages = counts.pages_published || 0;
  const draftPages = counts.pages_drafts || 0;
  const pagePublishPct = totalPages > 0 ? Math.round((publishedPages / totalPages) * 100) : 0;

  // Real SVG Ring math (radius 54, circumference = 2 * pi * 54 = 339.29)
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (pagePublishPct / 100) * circumference;

  const breakdownRows = [
    {
      label: "Published vs Total Pages",
      display: `${publishedPages} / ${totalPages}`,
      pct: pagePublishPct,
      to: "/admin/pages",
    },
    {
      label: "Active Programs",
      display: `${counts.programs_active ?? 0} / ${counts.programs_total ?? counts.programs_active ?? 0}`,
      pct:
        (counts.programs_total || 0) > 0
          ? Math.round(((counts.programs_active || 0) / counts.programs_total) * 100)
          : 0,
      to: "/admin/programs",
    },
    {
      label: "Faculty Profiles",
      display: String(counts.faculty_active ?? 0),
      pct: counts.faculty_active ? 100 : 0,
      to: "/admin/faculty",
    },
    {
      label: "Achievements & Gallery",
      display: `${counts.achievements_total ?? 0} · ${counts.gallery_total ?? 0}`,
      pct: counts.achievements_total || counts.gallery_total ? 100 : 0,
      to: "/admin/gallery",
    },
    {
      label: "Published Events",
      display: String(counts.events_published ?? 0),
      pct: counts.events_published ? 100 : 0,
      to: "/admin/events",
    },
  ];

  const heroTitle =
    [homepagePreview?.hero?.heading, homepagePreview?.hero?.heading_highlight]
      .filter(Boolean)
      .join(" ") || "Shaping Minds through Structured Islamic Education";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Welcome Header */}
      <section className="za-welcome-card">
        <div>
          <div className="za-welcome-meta">
            <span>{todayFormatted}</span>
            <Badge variant="success" dot>
              Website Live
            </Badge>
            {(counts.enquiries_new ?? 0) > 0 && (
              <Badge variant="accent">
                {counts.enquiries_new} New Enquir{counts.enquiries_new === 1 ? "y" : "ies"}
              </Badge>
            )}
          </div>
          <h1 className="za-welcome-title">
            {getTimeGreeting()}, {user?.name || user?.username || "Administrator"}
          </h1>
          <p style={{ fontSize: 13.5, color: "var(--za-fg-secondary)", marginTop: 4 }}>
            Manage your {siteName} pages, programs, faculty, and live publishing workspace.
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <Button
            variant="secondary"
            size="sm"
            icon={<RefreshCw size={14} />}
            onClick={loadOverview}
          >
            Refresh
          </Button>
          <Link to="/admin/pages?create=1" className="za-btn za-btn-secondary za-btn-sm">
            <FilePlus size={14} />
            <span>Create Page</span>
          </Link>
          <a
            href={cmsApi.getPublicSiteUrl("/")}
            target="_blank"
            rel="noopener noreferrer"
            className="za-btn za-btn-primary za-btn-sm"
          >
            <span>Visit Website</span>
            <ExternalLink size={14} />
          </a>
        </div>
      </section>

      {/* Primary Statistics Row (Donezo Style) */}
      <div className="za-grid za-grid-4">
        <StatCard
          featured
          label="Published Pages"
          value={publishedPages}
          meta={`${totalPages} total managed pages`}
          icon={<FileCheck size={16} />}
          to="/admin/pages"
        />
        <StatCard
          label="Draft Pages"
          value={draftPages}
          meta="Unpublished or edited drafts"
          icon={<FileEdit size={16} />}
          to="/admin/pages"
        />
        <StatCard
          label="Active Programs"
          value={counts.programs_active ?? 0}
          meta={`${counts.programs_total ?? 0} academic tracks`}
          icon={<BookOpen size={16} />}
          to="/admin/programs"
        />
        <StatCard
          label="Media Assets"
          value={counts.media_total ?? 0}
          meta="Files in media library"
          icon={<ImageIcon size={16} />}
          to="/admin/media"
        />
      </div>

      {/* Asymmetric Monetra + Agibankz Workspace Grid */}
      <div className="za-grid za-grid-monetra">
        {/* LEFT MAIN COLUMN: Content Distribution Gauge + Recently Updated Table */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18, minWidth: 0 }}>
          <Panel>
            <PanelHeader
              title="Content Distribution & Publishing Health"
              subtitle="Live publication breakdown across CMS modules"
              actions={
                <Badge variant="accent">
                  {publishedPages} Published · {draftPages} Draft
                </Badge>
              }
            />
            <PanelBody>
              <div className="za-gauge-box">
                <div className="za-gauge-svg-wrap" aria-label={`${pagePublishPct}% of pages published`}>
                  <svg width="138" height="138" viewBox="0 0 138 138">
                    <circle
                      cx="69"
                      cy="69"
                      r={radius}
                      fill="none"
                      stroke="var(--za-surface-tertiary)"
                      strokeWidth="12"
                    />
                    <circle
                      cx="69"
                      cy="69"
                      r={radius}
                      fill="none"
                      stroke="url(#zaPublishGradient)"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeOffset}
                      style={{ transition: "stroke-dashoffset 450ms ease-out" }}
                    />
                    <defs>
                      <linearGradient id="zaPublishGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#8DBB4D" />
                        <stop offset="100%" stopColor="#1E5030" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="za-gauge-center">
                    <strong>{pagePublishPct}%</strong>
                    <span>Pages Live</span>
                  </div>
                </div>

                <div className="za-breakdown-list" style={{ flex: 1, minWidth: 220 }}>
                  {breakdownRows.map((row) => (
                    <Link key={row.label} to={row.to} className="za-breakdown-row">
                      <div className="za-breakdown-top">
                        <span>{row.label}</span>
                        <strong>{row.display}</strong>
                      </div>
                      <div className="za-breakdown-track">
                        <div
                          className="za-breakdown-fill"
                          style={{ width: `${row.pct}%` }}
                        />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader
              title="Recently Updated Pages"
              subtitle="Most recently modified website pages"
              actions={
                <Link to="/admin/pages" className="za-btn za-btn-ghost za-btn-sm">
                  All Pages
                </Link>
              }
            />
            <DataTable
              columns={[
                {
                  key: "title",
                  label: "Page",
                  render: (row) => (
                    <div>
                      <div style={{ fontWeight: 600, color: "var(--za-fg)" }}>
                        {row.draft_title || row.title}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--za-fg-muted)" }}>
                        /{row.slug}
                      </div>
                    </div>
                  ),
                },
                {
                  key: "status",
                  label: "Status",
                  render: (row) => (
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <Badge variant={row.is_published ? "success" : "warning"} dot>
                        {row.is_published ? "Published" : "Draft"}
                      </Badge>
                      {row.has_unpublished_changes && (
                        <Badge variant="accent">Edited</Badge>
                      )}
                    </div>
                  ),
                },
                {
                  key: "updated_at",
                  label: "Updated",
                  render: (row) =>
                    new Date(row.updated_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    }),
                },
                {
                  key: "actions",
                  label: "",
                  align: "right",
                  render: () => (
                    <Link
                      to="/admin/pages"
                      className="za-btn za-btn-secondary za-btn-sm"
                      aria-label="Open Pages Manager"
                    >
                      <span>Edit</span>
                      <ArrowUpRight size={13} />
                    </Link>
                  ),
                },
              ]}
              data={pages.slice(0, 6)}
              emptyTitle="No pages yet"
              emptyDescription="Create your first CMS page to see recent updates here."
            />
          </Panel>
        </div>

        {/* RIGHT SECONDARY RAIL: Agibankz Highlight Card + Quick Actions + Activity Feed */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18, minWidth: 0 }}>
          <section className="za-highlight-lime">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 12 }}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "4px 10px",
                  borderRadius: 9999,
                  backgroundColor: "#171A17",
                  color: "#FFFFFF",
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                }}
              >
                <Globe size={11} /> Live Website
              </span>
              {homepageMeta && (
                <span style={{ fontSize: 12, fontWeight: 600, color: "#171A17" }}>
                  Homepage v{homepageMeta.version}
                </span>
              )}
            </div>

            <div style={{ fontSize: 12.5, fontWeight: 600, color: "rgba(23, 26, 23, 0.72)" }}>
              zainussunnaacademy.com
            </div>
            <h2
              style={{
                fontFamily: '"DMSans", sans-serif',
                fontSize: 18,
                fontWeight: 700,
                color: "#171A17",
                lineHeight: 1.28,
                marginTop: 4,
              }}
            >
              {heroTitle}
            </h2>
            {homepageMeta?.updated_at && (
              <div style={{ fontSize: 11.5, color: "rgba(23, 26, 23, 0.72)", marginTop: 8 }}>
                Last updated {new Date(homepageMeta.updated_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                {homepageMeta.has_unpublished_changes ? " · Draft pending" : ""}
              </div>
            )}

            <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
              <Link
                to="/admin/homepage"
                className="za-btn za-btn-sm"
                style={{
                  backgroundColor: "#171A17",
                  color: "#FFFFFF",
                  borderColor: "#171A17",
                  flex: 1,
                }}
              >
                Edit Homepage
              </Link>
              <a
                href={cmsApi.getPublicSiteUrl("/")}
                target="_blank"
                rel="noopener noreferrer"
                className="za-btn za-btn-sm"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.85)",
                  color: "#171A17",
                  borderColor: "rgba(23, 26, 23, 0.14)",
                  flex: 1,
                }}
              >
                <span>Open Site</span>
                <ArrowUpRight size={14} />
              </a>
            </div>
          </section>

          <Panel>
            <PanelHeader
              title="Quick Actions"
              subtitle="Direct CMS workflows"
              actions={
                <Link to="/admin/events?create=1" className="za-btn za-btn-ghost za-btn-sm">
                  <CalendarPlus size={14} />
                  <span>New Event</span>
                </Link>
              }
            />
            <PanelBody>
              <div className="za-quick-grid">
                {quickActions.map((act) => {
                  const Icon = act.icon;
                  return (
                    <Link key={act.label} to={act.to} className="za-quick-tile">
                      <span className="za-quick-icon">
                        <Icon size={16} />
                      </span>
                      <div className="za-quick-text">
                        <strong>{act.label}</strong>
                        <span>{act.desc}</span>
                      </div>
                      <ArrowUpRight size={15} className="za-quick-arrow" aria-hidden="true" />
                    </Link>
                  );
                })}
              </div>
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader
              title="Recent Activity"
              subtitle="Latest administrator events"
              actions={
                <Link to="/admin/activity" className="za-btn za-btn-ghost za-btn-sm">
                  View all
                </Link>
              }
            />
            <PanelBody>
              {recentActivity.length === 0 ? (
                <p style={{ fontSize: 13, color: "var(--za-fg-secondary)" }}>
                  No administrator activity recorded yet.
                </p>
              ) : (
                <div className="za-activity-feed">
                  {recentActivity.slice(0, 5).map((item) => {
                    const actor = item.actor_username || "AD";
                    return (
                      <div key={item.id} className="za-activity-item">
                        <span className="za-activity-avatar" aria-hidden="true">
                          {actor.slice(0, 2)}
                        </span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              gap: 8,
                              alignItems: "center",
                            }}
                          >
                            <span
                              style={{
                                fontSize: 13,
                                fontWeight: 600,
                                color: "var(--za-fg)",
                                textTransform: "capitalize",
                              }}
                            >
                              {String(item.action || "").replace(/_/g, " ")} ·{" "}
                              {item.resource_type}
                            </span>
                            <span style={{ fontSize: 11, color: "var(--za-fg-muted)", flexShrink: 0 }}>
                              {new Date(item.created_at).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                          <div
                            style={{
                              fontSize: 12,
                              color: "var(--za-fg-secondary)",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {item.resource_label || actor}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </PanelBody>
          </Panel>
        </div>
      </div>
    </div>
  );
};

export default AdminOverviewPage;
