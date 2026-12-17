import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Button from "./Button";
import { EmptyState, LoadingSpinner } from "./States";

export const DataTable = ({
  columns = [],
  data = [],
  rowKey = "id",
  loading = false,
  emptyTitle = "No entries yet",
  emptyDescription = "Records added here will appear in this table.",
  emptyAction = null,
  onRowClick = null,
  pagination = null,
}) => {
  if (loading) {
    return <LoadingSpinner label="Loading records..." />;
  }

  if (!data || data.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  const primaryCol = columns[0];
  const actionCol = columns.find((c) => c.key === "actions");
  const metaCols = columns.slice(1).filter((c) => c.key !== "actions");

  return (
    <div>
      {/* Desktop Table */}
      <div className="za-table-wrap za-desktop-table">
        <table className="za-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={{ width: col.width, textAlign: col.align || "left" }}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, idx) => {
              const key = typeof rowKey === "function" ? rowKey(row) : row[rowKey] ?? idx;
              return (
                <tr
                  key={key}
                  className={onRowClick ? "is-clickable" : ""}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                >
                  {columns.map((col) => (
                    <td key={col.key} style={{ textAlign: col.align || "left" }}>
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Cards (zero horizontal overflow) */}
      <div className="za-mobile-table-list">
        {data.map((row, idx) => {
          const key = typeof rowKey === "function" ? rowKey(row) : row[rowKey] ?? idx;
          return (
            <div
              key={key}
              className={`za-mobile-table-card ${onRowClick ? "is-clickable" : ""}`}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
            >
              {primaryCol && (
                <div className="za-mobile-card-head">
                  {primaryCol.render ? primaryCol.render(row) : row[primaryCol.key]}
                </div>
              )}

              {metaCols.length > 0 && (
                <div className="za-mobile-card-meta">
                  {metaCols.map((col) => (
                    <div key={col.key} className="za-mobile-card-row">
                      {col.label && <span className="za-mobile-card-label">{col.label}</span>}
                      <span className="za-mobile-card-value">
                        {col.render ? col.render(row) : row[col.key]}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {actionCol && (
                <div
                  className="za-mobile-card-actions"
                  onClick={(e) => e.stopPropagation()}
                >
                  {actionCol.render ? actionCol.render(row) : null}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="za-table-pagination">
          <span>
            Page {pagination.page} of {pagination.totalPages}
            {typeof pagination.totalItems === "number" && ` · ${pagination.totalItems} total`}
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Button
              variant="secondary"
              size="sm"
              disabled={pagination.page <= 1}
              onClick={() => pagination.onPageChange(pagination.page - 1)}
              icon={<ChevronLeft size={14} />}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => pagination.onPageChange(pagination.page + 1)}
              iconRight={<ChevronRight size={14} />}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataTable;
