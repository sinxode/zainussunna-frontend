import React from "react";
import { ExternalLink, Layers } from "lucide-react";
import { PageHeader, Panel, EmptyState, Badge } from "../components/ui";

export const AdminModuleShellPage = ({
  title,
  description,
  previewPath = "/",
  moduleGroup = "CMS Module",
}) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <PageHeader
        title={title}
        subtitle={description}
        actions={
          <>
            <Badge variant="neutral">{moduleGroup}</Badge>
            <a
              href={previewPath}
              target="_blank"
              rel="noopener noreferrer"
              className="za-btn za-btn-secondary za-btn-sm"
            >
              <span>Preview Public Route</span>
              <ExternalLink size={14} />
            </a>
          </>
        }
      />

      <Panel>
        <EmptyState
          icon={<Layers size={20} />}
          title={`${title} workspace ready`}
          description="This section is connected to the CMS application shell and will be wired to its full backend endpoints and editor controls in the upcoming implementation steps."
        />
      </Panel>
    </div>
  );
};

export default AdminModuleShellPage;
