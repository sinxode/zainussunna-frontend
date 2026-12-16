import { useEffect } from "react";
import { api } from "../services/api";
import { useCMS } from "../context/CMSContext";

function upsertMeta(attrName, attrValue, content) {
  if (content === undefined || content === null || content === "") return;
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", String(content));
}

function upsertCanonical(href) {
  if (!href) return;
  let el = document.querySelector("link[rel='canonical']");
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

export function useSEO(pageKey = "global", overrides = {}) {
  const { seoGlobal } = useCMS();

  useEffect(() => {
    let active = true;

    const applySEO = (pageSeo, globalSeo) => {
      if (!active) return;
      const title =
        overrides.title ||
        pageSeo?.meta_title ||
        globalSeo?.meta_title ||
        "Zainussunna Academy • Structured Islamic Education";
      const description =
        overrides.description ||
        pageSeo?.meta_description ||
        globalSeo?.meta_description ||
        "";
      const ogTitle = overrides.ogTitle || pageSeo?.og_title || title;
      const ogDesc = overrides.ogDescription || pageSeo?.og_description || description;
      const ogImg = overrides.ogImage || pageSeo?.og_image || globalSeo?.og_image;
      const canonical = overrides.canonical || pageSeo?.canonical_url || "";

      const indexFlag = pageSeo?.robots_index ?? globalSeo?.robots_index ?? true;
      const followFlag = pageSeo?.robots_follow ?? globalSeo?.robots_follow ?? true;
      const robots = `${indexFlag ? "index" : "noindex"},${followFlag ? "follow" : "nofollow"}`;

      document.title = title;
      upsertMeta("name", "description", description);
      upsertMeta("name", "robots", robots);
      upsertMeta("property", "og:title", ogTitle);
      upsertMeta("property", "og:description", ogDesc);
      if (ogImg) {
        upsertMeta("property", "og:image", api.getImageUrl(ogImg));
      }
      if (canonical) {
        upsertCanonical(canonical);
      }
    };

    applySEO(null, seoGlobal);

    if (pageKey && pageKey !== "global") {
      api
        .getPublicSEO(pageKey)
        .then((res) => {
          applySEO(res?.page || null, res?.global || seoGlobal);
        })
        .catch(() => {
          // keep fallback SEO
        });
    }

    return () => {
      active = false;
    };
  }, [
    pageKey,
    seoGlobal,
    overrides.title,
    overrides.description,
    overrides.ogTitle,
    overrides.ogDescription,
    overrides.ogImage,
    overrides.canonical,
  ]);
}
