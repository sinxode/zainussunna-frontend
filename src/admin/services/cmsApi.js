// Zainussunna Academy CMS API Client
// Uses HTTP-only Django session cookies (credentials: 'include') and CSRF protection.

const API_BASE =
  process.env.REACT_APP_API_BASE ||
  "https://api.zainussunnaacademy.com/api/core";

function getCookie(name) {
  if (typeof document === "undefined") return "";
  const match = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : "";
}

function buildQuery(params = {}) {
  const clean = {};
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "" && v !== "all") {
      clean[k] = v;
    }
  });
  const qs = new URLSearchParams(clean).toString();
  return qs ? `?${qs}` : "";
}

export function buildFormData(payload) {
  const fd = new FormData();
  Object.entries(payload).forEach(([key, val]) => {
    if (val === undefined) return;
    if (val === null) {
      fd.append(key, "");
      return;
    }
    if (val instanceof File) {
      fd.append(key, val);
    } else if (typeof val === "boolean") {
      fd.append(key, val ? "true" : "false");
    } else if (Array.isArray(val) || typeof val === "object") {
      fd.append(key, JSON.stringify(val));
    } else {
      fd.append(key, String(val));
    }
  });
  return fd;
}

class CMSApiService {
  constructor() {
    this.baseUrl = API_BASE;
    this.csrfToken = "";
  }

  getMediaUrl(path) {
    if (!path) return "";
    if (path.startsWith("http") || path.startsWith("data:") || path.startsWith("blob:")) {
      return path;
    }
    const origin = this.baseUrl.split("/api/")[0];
    return `${origin}${path.startsWith("/") ? "" : "/"}${path}`;
  }

  getPublicSiteUrl(path = "/") {
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    if (typeof window !== "undefined" && /^admin\./i.test(window.location.hostname)) {
      const publicHost = window.location.hostname.replace(/^admin\./i, "");
      return `${window.location.protocol}//${publicHost}${cleanPath}`;
    }
    return cleanPath;
  }

  async ensureCsrf(force = false) {
    const cookieToken = getCookie("csrftoken");
    if (!force && cookieToken) {
      this.csrfToken = cookieToken;
      return cookieToken;
    }
    if (!force && this.csrfToken) {
      return this.csrfToken;
    }
    const res = await fetch(`${this.baseUrl}/cms/auth/csrf/`, {
      method: "GET",
      credentials: "include",
    });
    if (res.ok) {
      const data = await res.json().catch(() => ({}));
      if (data.csrfToken) {
        this.csrfToken = data.csrfToken;
        return data.csrfToken;
      }
    }
    return getCookie("csrftoken") || this.csrfToken;
  }

  async request(endpoint, options = {}) {
    const method = (options.method || "GET").toUpperCase();
    const isUnsafe = !["GET", "HEAD", "OPTIONS", "TRACE"].includes(method);
    const isFormData = options.body instanceof FormData;

    const headers = { ...(options.headers || {}) };
    if (!isFormData && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }

    if (isUnsafe) {
      const csrf = await this.ensureCsrf();
      if (csrf) {
        headers["X-CSRFToken"] = csrf;
      }
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      method,
      headers,
      credentials: "include",
    });

    if (response.status === 204) {
      return null;
    }

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const csrfDetail = String(data.detail || "").toLowerCase();
      if (
        response.status === 403 &&
        isUnsafe &&
        !options._csrfRetried &&
        csrfDetail.includes("csrf")
      ) {
        this.csrfToken = "";
        await this.ensureCsrf(true);
        return this.request(endpoint, { ...options, _csrfRetried: true });
      }
      const message =
        data.error ||
        data.detail ||
        (typeof data === "object" && Object.values(data).flat()[0]) ||
        `Request failed (${response.status})`;
      const err = new Error(message);
      err.status = response.status;
      err.data = data;
      throw err;
    }

    if (data && data.csrfToken) {
      this.csrfToken = data.csrfToken;
    }
    return data;
  }

  async uploadWithProgress(endpoint, formData, onProgress, method = "POST") {
    const csrf = getCookie("csrftoken") || (await this.ensureCsrf());
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open(method, `${this.baseUrl}${endpoint}`);
      xhr.withCredentials = true;
      if (csrf) {
        xhr.setRequestHeader("X-CSRFToken", csrf);
      }
      if (xhr.upload && typeof onProgress === "function") {
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) {
            onProgress(Math.round((e.loaded / e.total) * 100));
          }
        };
      }
      xhr.onload = () => {
        let data = {};
        try {
          data = xhr.responseText ? JSON.parse(xhr.responseText) : {};
        } catch {
          data = {};
        }
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(data);
        } else {
          const msg =
            data.error ||
            data.detail ||
            (typeof data === "object" && Object.values(data).flat()[0]) ||
            `Upload failed (${xhr.status})`;
          const err = new Error(msg);
          err.status = xhr.status;
          reject(err);
        }
      };
      xhr.onerror = () => reject(new Error("Network error during upload."));
      xhr.send(formData);
    });
  }

  // Auth
  getSession() {
    return this.request("/cms/auth/session/");
  }

  async login(username, password) {
    return this.request("/cms/auth/login/", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
  }

  async logout() {
    const res = await this.request("/cms/auth/logout/", { method: "POST" });
    this.csrfToken = "";
    return res;
  }

  changePassword(payload) {
    return this.request("/cms/auth/change-password/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  // Overview
  getOverview() {
    return this.request("/cms/admin/overview/");
  }

  createPreviewToken(resource_type = "homepage", resource_id = "") {
    return this.request("/cms/admin/preview-token/", {
      method: "POST",
      body: JSON.stringify({ resource_type, resource_id }),
    });
  }

  // Homepage
  getHomepage() {
    return this.request("/cms/admin/homepage/");
  }

  saveHomepageDraft(draft_data) {
    return this.request("/cms/admin/homepage/", {
      method: "PATCH",
      body: JSON.stringify({ draft_data }),
    });
  }

  publishHomepage() {
    return this.request("/cms/admin/homepage/publish/", { method: "POST" });
  }

  discardHomepageDraft() {
    return this.request("/cms/admin/homepage/discard/", { method: "POST" });
  }

  // Pages & Revisions
  getPages(params = {}) {
    return this.request(`/cms/admin/pages/${buildQuery(params)}`);
  }

  getPage(id) {
    return this.request(`/cms/admin/pages/${id}/`);
  }

  createPage(payload) {
    const isFile = payload.featured_image instanceof File;
    return this.request("/cms/admin/pages/", {
      method: "POST",
      body: isFile ? buildFormData(payload) : JSON.stringify(payload),
    });
  }

  updatePage(id, payload) {
    const isFile = payload.featured_image instanceof File;
    return this.request(`/cms/admin/pages/${id}/`, {
      method: "PATCH",
      body: isFile ? buildFormData(payload) : JSON.stringify(payload),
    });
  }

  deletePage(id) {
    return this.request(`/cms/admin/pages/${id}/`, { method: "DELETE" });
  }

  savePageSections(id, sections) {
    return this.request(`/cms/admin/pages/${id}/sections/`, {
      method: "PUT",
      body: JSON.stringify({ sections }),
    });
  }

  publishPage(id, change_note = "") {
    return this.request(`/cms/admin/pages/${id}/publish/`, {
      method: "POST",
      body: JSON.stringify({ change_note }),
    });
  }

  unpublishPage(id) {
    return this.request(`/cms/admin/pages/${id}/unpublish/`, { method: "POST" });
  }

  discardPageDraft(id) {
    return this.request(`/cms/admin/pages/${id}/discard-draft/`, { method: "POST" });
  }

  getPageRevisions(id) {
    return this.request(`/cms/admin/pages/${id}/revisions/`);
  }

  restorePageRevision(id, revision_id, publish_immediately = false) {
    return this.request(`/cms/admin/pages/${id}/restore-revision/`, {
      method: "POST",
      body: JSON.stringify({ revision_id, publish_immediately }),
    });
  }

  // Programs
  getPrograms(params = {}) {
    return this.request(`/cms/admin/programs/${buildQuery(params)}`);
  }

  createProgram(payload) {
    const isFile = payload.image instanceof File;
    return this.request("/cms/admin/programs/", {
      method: "POST",
      body: isFile ? buildFormData(payload) : JSON.stringify(payload),
    });
  }

  updateProgram(id, payload) {
    const isFile = payload.image instanceof File;
    return this.request(`/cms/admin/programs/${id}/`, {
      method: "PATCH",
      body: isFile ? buildFormData(payload) : JSON.stringify(payload),
    });
  }

  deleteProgram(id) {
    return this.request(`/cms/admin/programs/${id}/`, { method: "DELETE" });
  }

  reorderPrograms(items) {
    return this.request("/cms/admin/programs/reorder/", {
      method: "POST",
      body: JSON.stringify({ items }),
    });
  }

  // Faculty
  getFaculty(params = {}) {
    return this.request(`/cms/admin/faculty/${buildQuery(params)}`);
  }

  createFaculty(payload) {
    const isFile = payload.photo instanceof File;
    return this.request("/cms/admin/faculty/", {
      method: "POST",
      body: isFile ? buildFormData(payload) : JSON.stringify(payload),
    });
  }

  updateFaculty(id, payload) {
    const isFile = payload.photo instanceof File;
    return this.request(`/cms/admin/faculty/${id}/`, {
      method: "PATCH",
      body: isFile ? buildFormData(payload) : JSON.stringify(payload),
    });
  }

  deleteFaculty(id) {
    return this.request(`/cms/admin/faculty/${id}/`, { method: "DELETE" });
  }

  // Achievements
  getAchievements(params = {}) {
    return this.request(`/cms/admin/achievements/${buildQuery(params)}`);
  }

  createAchievement(payload) {
    const isFile = payload.image instanceof File;
    return this.request("/cms/admin/achievements/", {
      method: "POST",
      body: isFile ? buildFormData(payload) : JSON.stringify(payload),
    });
  }

  updateAchievement(id, payload) {
    const isFile = payload.image instanceof File;
    return this.request(`/cms/admin/achievements/${id}/`, {
      method: "PATCH",
      body: isFile ? buildFormData(payload) : JSON.stringify(payload),
    });
  }

  deleteAchievement(id) {
    return this.request(`/cms/admin/achievements/${id}/`, { method: "DELETE" });
  }

  // Gallery
  getGallery(params = {}) {
    return this.request(`/cms/admin/gallery/${buildQuery(params)}`);
  }

  createGalleryItem(payload) {
    return this.request("/cms/admin/gallery/", {
      method: "POST",
      body: buildFormData(payload),
    });
  }

  updateGalleryItem(id, payload) {
    const isFile = payload.image instanceof File;
    return this.request(`/cms/admin/gallery/${id}/`, {
      method: "PATCH",
      body: isFile ? buildFormData(payload) : JSON.stringify(payload),
    });
  }

  deleteGalleryItem(id) {
    return this.request(`/cms/admin/gallery/${id}/`, { method: "DELETE" });
  }

  bulkUploadGallery(files, { category = "campus", status = "published", is_visible = true } = {}) {
    const fd = new FormData();
    files.forEach((f) => fd.append("images", f));
    fd.append("category", category);
    fd.append("status", status);
    fd.append("is_visible", is_visible ? "true" : "false");
    return this.request("/cms/admin/gallery/bulk-upload/", {
      method: "POST",
      body: fd,
    });
  }

  reorderGallery(items) {
    return this.request("/cms/admin/gallery/reorder/", {
      method: "POST",
      body: JSON.stringify({ items }),
    });
  }

  // Events
  getEvents(params = {}) {
    return this.request(`/cms/admin/events/${buildQuery(params)}`);
  }

  createEvent(payload) {
    const isFile = payload.image instanceof File;
    return this.request("/cms/admin/events/", {
      method: "POST",
      body: isFile ? buildFormData(payload) : JSON.stringify(payload),
    });
  }

  updateEvent(id, payload) {
    const isFile = payload.image instanceof File;
    return this.request(`/cms/admin/events/${id}/`, {
      method: "PATCH",
      body: isFile ? buildFormData(payload) : JSON.stringify(payload),
    });
  }

  deleteEvent(id) {
    return this.request(`/cms/admin/events/${id}/`, { method: "DELETE" });
  }

  publishEvent(id) {
    return this.request(`/cms/admin/events/${id}/publish/`, { method: "POST" });
  }

  archiveEvent(id) {
    return this.request(`/cms/admin/events/${id}/archive/`, { method: "POST" });
  }

  // Navigation
  getNavigation(params = {}) {
    return this.request(`/cms/admin/navigation/${buildQuery(params)}`);
  }

  createNavigationItem(payload) {
    return this.request("/cms/admin/navigation/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  updateNavigationItem(id, payload) {
    return this.request(`/cms/admin/navigation/${id}/`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  }

  deleteNavigationItem(id) {
    return this.request(`/cms/admin/navigation/${id}/`, { method: "DELETE" });
  }

  reorderNavigation(items) {
    return this.request("/cms/admin/navigation/reorder/", {
      method: "POST",
      body: JSON.stringify({ items }),
    });
  }

  // Media Library
  getMedia(params = {}) {
    return this.request(`/cms/admin/media/${buildQuery(params)}`);
  }

  uploadMedia(payload, onProgress) {
    const fd = buildFormData(payload);
    if (onProgress) {
      return this.uploadWithProgress("/cms/admin/media/", fd, onProgress, "POST");
    }
    return this.request("/cms/admin/media/", {
      method: "POST",
      body: fd,
    });
  }

  bulkUploadMedia(files, folder = "general") {
    const fd = new FormData();
    files.forEach((f) => fd.append("files", f));
    fd.append("folder", folder);
    return this.request("/cms/admin/media/bulk-upload/", {
      method: "POST",
      body: fd,
    });
  }

  updateMedia(id, payload) {
    const isFile = payload.file instanceof File;
    return this.request(`/cms/admin/media/${id}/`, {
      method: "PATCH",
      body: isFile ? buildFormData(payload) : JSON.stringify(payload),
    });
  }

  getMediaUsage(id) {
    return this.request(`/cms/admin/media/${id}/usage/`);
  }

  deleteMedia(id, force = false) {
    return this.request(`/cms/admin/media/${id}/${force ? "?force=true" : ""}`, {
      method: "DELETE",
    });
  }

  // SEO Settings
  getSeoList(params = {}) {
    return this.request(`/cms/admin/seo/${buildQuery(params)}`);
  }

  createSeo(payload) {
    const isFile = payload.og_image instanceof File;
    return this.request("/cms/admin/seo/", {
      method: "POST",
      body: isFile ? buildFormData(payload) : JSON.stringify(payload),
    });
  }

  updateSeo(id, payload) {
    const isFile = payload.og_image instanceof File;
    return this.request(`/cms/admin/seo/${id}/`, {
      method: "PATCH",
      body: isFile ? buildFormData(payload) : JSON.stringify(payload),
    });
  }

  deleteSeo(id) {
    return this.request(`/cms/admin/seo/${id}/`, { method: "DELETE" });
  }

  getSitemap() {
    return this.request("/cms/public/sitemap/");
  }

  // Website Settings
  getSettings() {
    return this.request("/cms/admin/settings/");
  }

  updateSettings(payload) {
    const hasFile = payload.logo instanceof File || payload.favicon instanceof File;
    return this.request("/cms/admin/settings/", {
      method: "PATCH",
      body: hasFile ? buildFormData(payload) : JSON.stringify(payload),
    });
  }

  // Activity History
  getActivity(params = {}) {
    return this.request(`/cms/admin/activity/${buildQuery(params)}`);
  }

  getActivityFilters() {
    return this.request("/cms/admin/activity/filters/");
  }
}

export const cmsApi = new CMSApiService();
export default cmsApi;
