import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  CalendarPlus,
  ExternalLink,
  FileCheck,
  FileEdit,
  FilePlus,
  FolderOpen,
  Home,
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

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [overviewRes, pagesRes] = await Promise.all([
        cmsApi.getOverview(),
        cmsApi.getPages({ ordering: "-updated_at", page_size: 8 }),
      ]);
      setCounts(overviewRes?.counts || {});
      setRecentActivity(overviewRes?.recent_activity || []);
      setPages(pagesRes?.results || pagesRes || []);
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
    { label: "Edit Homepage", to: "/admin/homepage", icon: Home },
    { label: "Create Page", to: "/admin/pages?create=1", icon: FilePlus },
    { label: "Add Program", to: "/admin/programs?create=1", icon: Plus },
    { label: "Upload Media", to: "/admin/media", icon: Upload },
    { label: "Create Event", to: "/admin/events?create=1", icon: CalendarPlus },
  ];

  const contentBreakdown = [
    { label: "Published Pages", value: counts.pages_published ?? 0, to: "/admin/pages" },
    { label: "Draft Pages", value: counts.pages_drafts ?? 0, to: "/admin/pages" },
    { label: "Active Programs", value: counts.programs_active ?? 0, to: "/admin/programs" },
    { label: "Active Faculty", value: counts.faculty_active ?? 0, to: "/admin/faculty" },
    { label: "Achievements", value: counts.achievements_total ?? 0, to: "/admin/achievements" },
    { label: "Gallery Photos", value: counts.gallery_total ?? 0, to: "/admin/gallery" },
    { label: "Published Events", value: counts.events_published ?? 0, to: "/admin/events" },
    { label: "New Enquiries", value: counts.enquiries_new ?? 0, to: "/admin/settings" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Welcome Banner */}
      <Panel>
        <PanelBody
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4, flexWrap: "wrap" }}>
              <span style={{ fontSize: 12, color: "#6E655A", fontWeight: 500 }}>
                {todayFormatted}
              </span>
              <Badge variant="success" dot>
                Website Live
              </Badge>
            </div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: "#171717" }}>
              {getTimeGreeting()}, {user?.name || user?.username || "Administrator"}
            </h1>
            <p style={{ fontSize: 13, color: "#6E655A", marginTop: 4 }}>
              Manage Zainussunna Academy pages, programs, faculty, media, and settings from one workspace.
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
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="za-btn za-btn-primary za-btn-sm"
            >
              <span>Visit Website</span>
              <ExternalLink size={14} />
            </a>
          </div>
        </PanelBody>
      </Panel>

      {/* Primary KPIs */}
      <div className="za-grid za-grid-4">
        <StatCard
          label="Published Pages"
          value={counts.pages_published ?? 0}
          meta={`${counts.pages_total ?? 0} total pages`}
          icon={<FileCheck size={16} />}
        />
        <StatCard
          label="Draft Pages"
          value={counts.pages_drafts ?? 0}
          meta="Awaiting publication"
          icon={<FileEdit size={16} />}
        />
        <StatCard
          label="Active Programs"
          value={counts.programs_active ?? 0}
          meta={`${counts.programs_total ?? 0} total tracks`}
          icon={<BookOpen size={16} />}
        />
        <StatCard
          label="Media Assets"
          value={counts.media_total ?? 0}
          meta="Uploaded library files"
          icon={<FolderOpen size={16} />}
        />
      </div>

      {/* Quick Actions */}
      <Panel>
        <PanelHeader title="Quick Actions" subtitle="Jump straight into common CMS workflows" />
        <PanelBody style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {quickActions.map((act) => {
            const Icon = act.icon;
            return (
              <Link key={act.label} to={act.to} className="za-btn za-btn-secondary">
                <Icon size={15} />
                <span>{act.label}</span>
              </Link>
            );
          })}
        </PanelBody>
      </Panel>

      {/* Main Dashboard Grid */}
      <div className="za-grid za-grid-2-1">
        <Panel>
          <PanelHeader
            title="Recent Updates"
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
                    <div style={{ fontWeight: 600, color: "#171717" }}>
                      {row.draft_title || row.title}
                    </div>
                    <div style={{ fontSize: 12, color: "#6E655A" }}>/{row.slug}</div>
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
                    {row.has_unpublished_changes && <Badge variant="neutral">Edited</Badge>}
                  </div>
                ),
              },
              {
                key: "updated_at",
                label: "Updated",
                render: (row) => new Date(row.updated_at).toLocaleDateString(),
              },
            ]}
            data={pages.slice(0, 6)}
            emptyTitle="No pages yet"
            emptyDescription="Create your first CMS page to see recent updates here."
          />
        </Panel>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Panel>
            <PanelHeader title="Website Content Overview" />
            <PanelBody style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {contentBreakdown.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 8,
                    border: "1px solid #EFE9DF",
                    backgroundColor: "#FAF7F2",
                    display: "flex",
                    flexDirection: "column",
                    gap: 2,
                  }}
                >
                  <span style={{ fontSize: 12, color: "#6E655A" }}>{item.label}</span>
                  <span style={{ fontSize: 18, fontWeight: 700, color: "#171717", fontFamily: '"DMSans", sans-serif' }}>
                    {item.value}
                  </span>
                </Link>
              ))}
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader
              title="Recent Activity"
              actions={
                <Link to="/admin/activity" className="za-btn za-btn-ghost za-btn-sm">
                  View all
                </Link>
              }
            />
            <PanelBody style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {recentActivity.length === 0 ? (
                <p style={{ fontSize: 13, color: "#6E655A" }}>
                  No administrator activity recorded yet.
                </p>
              ) : (
                recentActivity.slice(0, 5).map((item) => (
                  <div
                    key={item.id}
                    style={{
                      padding: "9px 12px",
                      borderRadius: 8,
                      border: "1px solid #EFE9DF",
                      backgroundColor: "#FAF7F2",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: "#171717" }}>
                        {item.action} · {item.resource_type}
                      </span>
                      <span style={{ fontSize: 11, color: "#8C8275" }}>
                        {new Date(item.created_at).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: "#6E655A" }}>
                      {item.resource_label || item.actor_username || "Administrator"}
                    </div>
                  </div>
                ))
              )}
            </PanelBody>
          </Panel>
        </div>
      </div>
    </div>
  );
};

export default AdminOverviewPage;
