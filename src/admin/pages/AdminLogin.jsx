import React, { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock, User } from "lucide-react";
import logoImg from "../../assets/logos/logo.png";
import { useAdminAuth } from "../context/AdminAuthContext";
import { Button, Input } from "../components/ui";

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
        <div className="za-login-card">
          <div className="za-login-brand">
            <img
              src={logoImg}
              alt="Zainussunna Academy"
              className="za-login-logo"
            />
            <div>
              <h1 className="za-login-title">Zainussunna Academy</h1>
              <p className="za-login-sub">CMS Administrator Sign In</p>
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
            <span>Protected Academy Portal</span>
            <a href="/">
              <ArrowLeft size={13} />
              <span>Back to Website</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
