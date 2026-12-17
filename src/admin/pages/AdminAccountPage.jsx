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
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div className="za-avatar" style={{ width: 48, height: 48, fontSize: 15 }}>
                <ShieldCheck size={22} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 16, color: "var(--za-fg)", fontFamily: '"DMSans", sans-serif' }}>
                  {user?.name || user?.username}
                </div>
                <div style={{ fontSize: 13, color: "var(--za-fg-secondary)" }}>
                  @{user?.username} · {user?.email || "No email set"}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <Badge variant="accent">{user?.role_label || user?.roleLabel || "Super Admin"}</Badge>
              <Badge variant="success" dot>Active Session</Badge>
            </div>
            <p style={{ fontSize: 13, color: "var(--za-fg-secondary)" }}>
              Your CMS workspace session is protected with HTTP-only server session cookies and CSRF verification.
            </p>
          </PanelBody>
        </Panel>

        <Panel>
          <PanelHeader title="Change Password" subtitle="Requires your current password to verify identity" />
          <PanelBody>
            <form className="za-form-stack" onSubmit={handlePasswordChange}>
              {error && (
                <div className="za-login-alert" role="alert" style={{ marginBottom: 0 }}>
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
