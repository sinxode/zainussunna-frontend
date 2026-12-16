import React, { useState } from "react";
import { Lock, ShieldCheck } from "lucide-react";
import { cmsApi } from "../services/cmsApi";
import { useAdminAuth } from "../context/AdminAuthContext";
import {
  Badge,
  Button,
  Input,
  PageHeader,
  Panel,
  PanelBody,
  PanelHeader,
  useToast,
} from "../components/ui";

export const AdminAccountPage = () => {
  const { user } = useAdminAuth();
  const { addToast } = useToast();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setError("");

    if (!currentPassword || !newPassword) {
      setError("Please enter your current and new password.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setSaving(true);
    try {
      await cmsApi.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      addToast({ type: "success", title: "Password updated successfully" });
    } catch (err) {
      setError(err?.message || "Failed to update password.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <PageHeader
        title="Account & Security"
        subtitle="Manage your CMS administrator credentials and session security."
      />

      <div className="za-grid za-grid-2">
        <Panel>
          <PanelHeader title="Administrator Profile" />
          <PanelBody className="za-form-stack">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: "50%",
                  backgroundColor: "#171717",
                  color: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ShieldCheck size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 15 }}>
                  {user?.name || user?.username}
                </div>
                <div style={{ fontSize: 13, color: "#6E655A" }}>
                  @{user?.username} · {user?.email || "No email set"}
                </div>
              </div>
            </div>
            <div>
              <Badge variant="dark">{user?.roleLabel || "Super Admin"}</Badge>
            </div>
            <p style={{ fontSize: 13, color: "#6E655A" }}>
              Your CMS session uses HTTP-only server cookies and CSRF protection.
            </p>
          </PanelBody>
        </Panel>

        <Panel>
          <PanelHeader title="Change Password" subtitle="Requires your current password to verify identity" />
          <PanelBody>
            <form className="za-form-stack" onSubmit={handlePasswordChange}>
              {error && (
                <div
                  role="alert"
                  style={{
                    padding: "10px 12px",
                    borderRadius: 8,
                    backgroundColor: "#FEF1F0",
                    border: "1px solid #F7CECA",
                    color: "#B42318",
                    fontSize: 13,
                  }}
                >
                  {error}
                </div>
              )}
              <Input
                label="Current Password"
                type="password"
                autoComplete="current-password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                leftIcon={<Lock size={14} />}
              />
              <Input
                label="New Password"
                type="password"
                autoComplete="new-password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                hint="Minimum 8 characters; avoid common or username-similar passwords."
              />
              <Input
                label="Confirm New Password"
                type="password"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              <div>
                <Button type="submit" variant="primary" loading={saving}>
                  Update Password
                </Button>
              </div>
            </form>
          </PanelBody>
        </Panel>
      </div>
    </div>
  );
};

export default AdminAccountPage;
