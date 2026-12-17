import React, { useEffect, useState, useCallback } from "react";
import { RefreshCw } from "lucide-react";
import { cmsApi } from "../services/cmsApi";
import {
  Badge,
  Button,
  DataTable,
  Dialog,
  ErrorState,
  Input,
  PageHeader,
  PageSkeleton,
  Panel,
  SearchInput,
  Select,
} from "../components/ui";

const ACTION_VARIANT = {
  login: "success",
  login_failed: "danger",
  logout: "neutral",
  password_change: "warning",
  create: "success",
  update: "info",
  publish: "accent",
  restore: "warning",
  delete: "danger",
  upload: "accent",
  settings_update: "info",
};

export const AdminActivityPage = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [logs, setLogs] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);

  const [filtersMeta, setFiltersMeta] = useState({ actors: [], resources: [], actions: [] });
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [resourceFilter, setResourceFilter] = useState("all");
  const [actorFilter, setActorFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [detailLog, setDetailLog] = useState(null);

  const loadFilters = useCallback(async () => {
    try {
      const meta = await cmsApi.getActivityFilters();
      setFiltersMeta(meta || { actors: [], resources: [], actions: [] });
    } catch {
      // non-fatal
    }
  }, []);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await cmsApi.getActivity({
        page,
        search,
        action: actionFilter !== "all" ? actionFilter : "",
        resource_type: resourceFilter !== "all" ? resourceFilter : "",
        actor_username: actorFilter !== "all" ? actorFilter : "",
        date_from: dateFrom,
        date_to: dateTo,
      });
      setLogs(res?.results || res || []);
      setTotalCount(res?.count ?? (res?.results || res || []).length);
    } catch (err) {
      setError(err?.message || "Failed to load activity history.");
    } finally {
      setLoading(false);
    }
  }, [page, search, actionFilter, resourceFilter, actorFilter, dateFrom, dateTo]);

  useEffect(() => {
    loadFilters();
  }, [loadFilters]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <PageHeader
        title="Activity History"
        subtitle="Audit trail of administrator sign-ins, content updates, publishing, and configuration changes."
        actions={
          <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={loadLogs}>
            Refresh
          </Button>
        }
      />

      <Panel>
        <div className="za-toolbar">
          <div className="za-toolbar-group">
            <div style={{ minWidth: 200, flex: 1, maxWidth: 260 }}>
              <SearchInput
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search resource or user..."
              />
            </div>
            <div style={{ width: 150 }}>
              <Select
                value={actionFilter}
                onChange={(e) => {
                  setActionFilter(e.target.value);
                  setPage(1);
                }}
                options={[
                  { value: "all", label: "All actions" },
                  ...(filtersMeta.actions || []).map((a) => ({ value: a, label: a })),
                ]}
              />
            </div>
            <div style={{ width: 150 }}>
              <Select
                value={resourceFilter}
                onChange={(e) => {
                  setResourceFilter(e.target.value);
                  setPage(1);
                }}
                options={[
                  { value: "all", label: "All resources" },
                  ...(filtersMeta.resources || []).map((r) => ({ value: r, label: r })),
                ]}
              />
            </div>
            <div style={{ width: 145 }}>
              <Select
                value={actorFilter}
                onChange={(e) => {
                  setActorFilter(e.target.value);
                  setPage(1);
                }}
                options={[
                  { value: "all", label: "All admins" },
                  ...(filtersMeta.actors || []).map((u) => ({ value: u, label: u })),
                ]}
              />
            </div>
            <div style={{ width: 145 }}>
              <Input
                type="date"
                aria-label="From date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <div style={{ width: 145 }}>
              <Input
                type="date"
                aria-label="To date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>
        </div>

        {loading ? (
          <PageSkeleton rows={5} />
        ) : error ? (
          <ErrorState description={error} onRetry={loadLogs} />
        ) : (
          <DataTable
            columns={[
              {
                key: "created_at",
                label: "Timestamp",
                render: (r) => new Date(r.created_at).toLocaleString(),
              },
              {
                key: "actor_username",
                label: "Administrator",
                render: (r) => {
                  const actor = r.actor_username || "system";
                  return (
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                      <span
                        className="za-avatar"
                        style={{ width: 26, height: 26, fontSize: 10 }}
                        aria-hidden="true"
                      >
                        {actor.slice(0, 2)}
                      </span>
                      <strong>{actor}</strong>
                    </div>
                  );
                },
              },
              {
                key: "action",
                label: "Action",
                render: (r) => (
                  <Badge variant={ACTION_VARIANT[r.action] || "neutral"}>{r.action}</Badge>
                ),
              },
              {
                key: "resource",
                label: "Resource",
                render: (r) => (
                  <div>
                    <div style={{ fontWeight: 500, color: "var(--za-fg)" }}>
                      {r.resource_label || r.resource_type}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--za-fg-secondary)" }}>
                      {r.resource_type} {r.ip_address ? `· ${r.ip_address}` : ""}
                    </div>
                  </div>
                ),
              },
            ]}
            data={logs}
            onRowClick={setDetailLog}
            pagination={{
              page,
              totalPages: Math.max(1, Math.ceil(totalCount / 20)),
              totalItems: totalCount,
              onPageChange: setPage,
            }}
            emptyTitle="No activity entries match your filters"
            emptyDescription="Try clearing date or action filters to see earlier activity."
          />
        )}
      </Panel>

      <Dialog
        open={Boolean(detailLog)}
        onClose={() => setDetailLog(null)}
        title="Activity Entry Details"
      >
        {detailLog && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 13 }}>
            <div><strong>Timestamp:</strong> {new Date(detailLog.created_at).toLocaleString()}</div>
            <div><strong>Actor:</strong> {detailLog.actor_username || "system"}</div>
            <div><strong>Action:</strong> {detailLog.action}</div>
            <div><strong>Resource:</strong> {detailLog.resource_type} — {detailLog.resource_label || detailLog.resource_id}</div>
            <div><strong>IP Address:</strong> {detailLog.ip_address || "—"}</div>
            <div>
              <strong>Details:</strong>
              <pre
                style={{
                  marginTop: 6,
                  padding: 12,
                  borderRadius: 10,
                  backgroundColor: "var(--za-surface-secondary)",
                  border: "1px solid var(--za-border)",
                  overflowX: "auto",
                  fontSize: 12,
                }}
              >
                {JSON.stringify(detailLog.details || {}, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
};

export default AdminActivityPage;
