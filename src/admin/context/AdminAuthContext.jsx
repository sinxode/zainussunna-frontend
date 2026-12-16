import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { cmsApi } from "../services/cmsApi";

const AdminAuthContext = createContext(null);

export const AdminAuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const restoreSession = useCallback(async () => {
    setLoading(true);
    try {
      const data = await cmsApi.getSession();
      if (data?.authenticated && data?.user) {
        setUser({
          ...data.user,
          roleLabel: data.user.role_label || "Super Admin",
        });
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Clean up any legacy token keys from Prompt 2 foundation
    try {
      localStorage.removeItem("za_admin_user");
    } catch {
      // ignore
    }
    restoreSession();
  }, [restoreSession]);

  const login = async (username, password) => {
    const data = await cmsApi.login(username.trim(), password);
    const nextUser = {
      ...(data.user || {}),
      roleLabel: data.user?.role_label || "Super Admin",
    };
    setUser(nextUser);
    return nextUser;
  };

  const logout = async () => {
    try {
      await cmsApi.logout();
    } catch {
      // Clear local auth state even if session already expired
    } finally {
      setUser(null);
    }
  };

  return (
    <AdminAuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        loading,
        login,
        logout,
        refreshSession: restoreSession,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used within AdminAuthProvider");
  }
  return ctx;
};
