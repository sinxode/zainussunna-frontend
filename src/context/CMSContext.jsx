import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { api } from "../services/api";

const CMSContext = createContext(null);

const CACHE_TTL_MS = 30_000;
let memoryCache = {
  fetchedAt: 0,
  navigation: null,
  settings: null,
  seoGlobal: null,
};

export const CMSProvider = ({ children }) => {
  const [navigation, setNavigation] = useState(memoryCache.navigation);
  const [settings, setSettings] = useState(memoryCache.settings);
  const [seoGlobal, setSeoGlobal] = useState(memoryCache.seoGlobal);
  const [loaded, setLoaded] = useState(Boolean(memoryCache.fetchedAt));

  const fetchPublicGlobals = useCallback(async (force = false) => {
    const now = Date.now();
    if (!force && memoryCache.fetchedAt && now - memoryCache.fetchedAt < CACHE_TTL_MS) {
      return;
    }
    try {
      const [navRes, settingsRes, seoRes] = await Promise.all([
        api.getPublicNavigation().catch(() => null),
        api.getPublicSiteSettings().catch(() => null),
        api.getPublicSEO("global").catch(() => null),
      ]);

      if (navRes) {
        memoryCache.navigation = navRes;
        setNavigation(navRes);
      }
      if (settingsRes) {
        memoryCache.settings = settingsRes;
        setSettings(settingsRes);
      }
      if (seoRes?.global) {
        memoryCache.seoGlobal = seoRes.global;
        setSeoGlobal(seoRes.global);
      }
      memoryCache.fetchedAt = Date.now();
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    fetchPublicGlobals(false);
    const onFocus = () => fetchPublicGlobals(false);
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [fetchPublicGlobals]);

  // Update document favicon dynamically when configured in Website Settings
  useEffect(() => {
    if (settings?.favicon) {
      const iconUrl = api.getImageUrl(settings.favicon);
      if (iconUrl) {
        const link = document.querySelector("link[rel~='icon']");
        if (link) link.href = iconUrl;
      }
    }
  }, [settings]);

  return (
    <CMSContext.Provider
      value={{
        navigation,
        settings,
        seoGlobal,
        loaded,
        refreshCMS: () => fetchPublicGlobals(true),
      }}
    >
      {children}
    </CMSContext.Provider>
  );
};

export const useCMS = () => {
  const ctx = useContext(CMSContext);
  return ctx || { navigation: null, settings: null, seoGlobal: null, loaded: false, refreshCMS: () => {} };
};
