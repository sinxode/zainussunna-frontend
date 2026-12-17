import React, { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  Globe,
  Layers,
  Lock,
  ShieldCheck,
  User,
} from "lucide-react";
import logoImg from "../../assets/logos/logo.png";
import { cmsApi } from "../services/cmsApi";
import { useAdminAuth } from "../context/AdminAuthContext";
import { Badge, Button, Input } from "../components/ui";

const WORKSPACE_HIGHLIGHTS = [
  {
    icon: Layers,
    title: "Draft-Safe Page Studio",
    detail: "Edit sections and restore revisions before publishing live.",
  },
  {
    icon: ShieldCheck,
    title: "Protected Admin Session",
    detail: "HTTP-only session cookies, CSRF checks, and audit trails.",
  },
  {
    icon: Globe,
    title: "Unified Academy Publishing",
    detail: "Manage programs, faculty, media, navigation, and SEO in one place.",
  },
];

export const AdminLogin = () => {
  const { isAuthenticated, loading, login } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!loading && isAuthenticated) {
    const dest = location.state?.from?.pathname || "/admin";
    return <Navigate to={dest} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError("Please enter both your username and password.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      await login(username, password);
      const dest = location.state?.from?.pathname || "/admin";
      navigate(dest, { replace: true });
    } catch (err) {
      setError(
        err?.message || "Invalid credentials. Please check your username and password."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="za-admin-root">
      <div className="za-login-page">
        <div className="za-login-shell">
          {/* Left Botanical Highlight Panel */}
          <aside className="za-login-showcase" aria-label="Academy CMS Workspace Overview">
            <div className="za-login-showcase-top">
              <div className="za-login-showcase-brand">
                <div className="za-login-showcase-logo">
                  <img src={logoImg} alt="Zainussunna Academy" />
                </div>
                <div>
                  <span className="za-login-showcase-eyebrow">Zainussunna Academy</span>
                  <span className="za-login-showcase-sub">Content Platform</span>
                </div>
              </div>

              <span className="za-login-live-chip">
                <span className="za-login-live-dot" aria-hidden="true" />
                <span>zainussunnaacademy.com</span>
              </span>
            </div>

            <div className="za-login-showcase-copy">
              <h2>Structured publishing for Zainussunna Academy.</h2>
              <p>
                Manage homepage sections, academic programs, faculty profiles,
                events, and search metadata from one calm workspace.
              </p>
            </div>

            <div className="za-login-highlights">
              {WORKSPACE_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="za-login-highlight-item">
                    <div className="za-login-highlight-icon">
                      <Icon size={16} />
                    </div>
                    <div>
                      <strong>{item.title}</strong>
                      <span>{item.detail}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="za-login-showcase-foot">
              <a
                href={cmsApi.getPublicSiteUrl("/")}
                target="_blank"
                rel="noopener noreferrer"
                className="za-login-site-link"
              >
                <span>Open Public Website</span>
                <ArrowUpRight size={14} />
              </a>
            </div>
          </aside>

          {/* Right Form Surface */}
          <main className="za-login-card">
            <div className="za-login-card-top">
              <Badge variant="accent">
                <ShieldCheck size={12} />
                <span>Protected Workspace</span>
              </Badge>
            </div>

            <div className="za-login-brand">
              <img
                src={logoImg}
                alt="Zainussunna Academy"
                className="za-login-logo"
              />
              <div>
                <h1 className="za-login-title">CMS Administrator Sign In</h1>
                <p className="za-login-sub">
                  Enter your credentials to access the publishing workspace.
                </p>
              </div>
            </div>

            {error && (
              <div className="za-login-alert" role="alert">
                <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{error}</span>
              </div>
            )}

            <form className="za-login-form" onSubmit={handleSubmit} noValidate>
              <Input
                label="Username"
                name="username"
                autoComplete="username"
                placeholder="Enter admin username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                leftIcon={<User size={15} />}
                size="lg"
                required
                autoFocus
              />

              <Input
                label="Password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                leftIcon={<Lock size={15} />}
                rightIcon={
                  <button
                    type="button"
                    className="za-btn za-btn-ghost za-btn-sm za-btn-icon"
                    style={{ width: 28, height: 28 }}
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                }
                size="lg"
                required
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={submitting}
                style={{ width: "100%", marginTop: 4 }}
              >
                Sign in to Dashboard
              </Button>
            </form>

            <div className="za-login-footer">
              <span>HTTP-only Session &amp; CSRF</span>
              <a href={cmsApi.getPublicSiteUrl("/")}>
                <ArrowLeft size={13} />
                <span>Back to Website</span>
              </a>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
