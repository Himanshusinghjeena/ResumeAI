import { useEffect } from "react";

interface SeoOptions {
  title?: string;
  description?: string;
  /** Override the full OG title (falls back to title) */
  ogTitle?: string;
  /** Override the full OG description (falls back to description) */
  ogDescription?: string;
  /** Path appended to the canonical URL (e.g. "/dashboard") */
  canonicalPath?: string;
}

const SITE_NAME = "ResumeAI";
const SITE_URL = "https://resumeai.app";

/**
 * Dynamically updates <title>, meta description, and Open Graph tags for the current page.
 * Call once at the top of each page component.
 *
 * @example
 * useSeo({ title: "Dashboard", description: "View your resume analyses." });
 */
export function useSeo({
  title,
  description,
  ogTitle,
  ogDescription,
  canonicalPath,
}: SeoOptions = {}) {
  useEffect(() => {
    // ── Title ──────────────────────────────────────────────
    const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} – ATS Score & Resume Optimizer`;
    document.title = fullTitle;

    // ── Helpers ────────────────────────────────────────────
    const setMeta = (attr: "name" | "property", key: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    // ── Description ────────────────────────────────────────
    if (description) {
      setMeta("name", "description", description);
      setMeta("property", "og:description", ogDescription || description);
    }

    // ── OG title ───────────────────────────────────────────
    setMeta("property", "og:title", ogTitle || fullTitle);

    // ── Twitter ────────────────────────────────────────────
    setMeta("name", "twitter:title", ogTitle || fullTitle);
    if (description) {
      setMeta("name", "twitter:description", ogDescription || description);
    }

    // ── Canonical ──────────────────────────────────────────
    if (canonicalPath) {
      const canonicalUrl = `${SITE_URL}${canonicalPath}`;
      let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!link) {
        link = document.createElement("link");
        link.setAttribute("rel", "canonical");
        document.head.appendChild(link);
      }
      link.setAttribute("href", canonicalUrl);
      setMeta("property", "og:url", canonicalUrl);
    }

    // ── Cleanup: reset to defaults when unmounting ─────────
    return () => {
      document.title = `${SITE_NAME} – ATS Score & Resume Optimizer`;
    };
  }, [title, description, ogTitle, ogDescription, canonicalPath]);
}
