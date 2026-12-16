import { useState, useEffect } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { api } from "../services/api";
import { useSEO } from "../hooks/useSEO";
import "../styles/Legal.scss";
import NotFound from "../components/NotFound";
import Loading from "../components/Loading";

function Legal({ slug: propSlug }) {
  const { slug: paramSlug } = useParams();
  const [searchParams] = useSearchParams();
  const previewToken = searchParams.get("preview_token");
  const slug = propSlug || paramSlug;

  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isPreview, setIsPreview] = useState(false);

  useSEO(slug || "global", {
    title: content?.seo?.meta_title || content?.meta_title || content?.title,
    description: content?.seo?.meta_description || content?.meta_description,
    ogTitle: content?.seo?.og_title,
    ogDescription: content?.seo?.og_description,
    ogImage: content?.seo?.og_image,
    canonical: content?.seo?.canonical_url,
  });

  useEffect(() => {
    let mounted = true;
    const fetchContent = async () => {
      try {
        setLoading(true);
        if (previewToken) {
          const prevRes = await api.getPublicPreview(previewToken);
          if (mounted && prevRes?.data) {
            setContent(prevRes.data);
            setIsPreview(true);
            setError(null);
            return;
          }
        }
        let data = null;
        try {
          data = await api.getPublicPage(slug);
        } catch {
          data = await api.getContentPage(slug);
        }
        if (mounted) {
          setContent(data);
          setIsPreview(false);
          setError(null);
        }
      } catch (err) {
        if (mounted) {
          setError(err?.message || "Content not found");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    if (slug || previewToken) {
      fetchContent();
    } else {
      setLoading(false);
      setError("Content not found");
    }

    return () => {
      mounted = false;
    };
  }, [slug, previewToken]);

  if (loading) {
    return <Loading message="Loading Page..." />;
  }

  if (error || !content) {
    return <NotFound />;
  }

  const renderSections = () => {
    if (Array.isArray(content.sections) && content.sections.length > 0) {
      return content.sections.map((sec, idx) => {
        const c = sec.content || {};
        if (sec.section_type === "rich_text") {
          return (
            <div key={sec.id || idx} className="content-block" style={{ marginBottom: 28 }}>
              {sec.title && <h2 style={{ marginBottom: 12 }}>{sec.title}</h2>}
              <div dangerouslySetInnerHTML={{ __html: c.html || "" }} />
            </div>
          );
        }
        if (sec.section_type === "image" && c.image) {
          return (
            <figure key={sec.id || idx} style={{ margin: "0 0 28px" }}>
              <img
                src={api.getImageUrl(c.image)}
                alt={c.alt || sec.title || content.title}
                style={{ width: "100%", maxHeight: 460, objectFit: "cover", borderRadius: 16 }}
              />
              {c.caption && (
                <figcaption style={{ marginTop: 8, fontSize: 14, color: "#4B5563" }}>
                  {c.caption}
                </figcaption>
              )}
            </figure>
          );
        }
        if (sec.section_type === "image_text") {
          return (
            <div
              key={sec.id || idx}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                gap: 28,
                alignItems: "center",
                marginBottom: 32,
              }}
            >
              {c.align !== "right" && c.image && (
                <img
                  src={api.getImageUrl(c.image)}
                  alt={c.heading || sec.title}
                  style={{ width: "100%", borderRadius: 16, objectFit: "cover" }}
                />
              )}
              <div>
                <h3 style={{ marginBottom: 10 }}>{c.heading || sec.title}</h3>
                <p style={{ whiteSpace: "pre-line" }}>{c.body}</p>
              </div>
              {c.align === "right" && c.image && (
                <img
                  src={api.getImageUrl(c.image)}
                  alt={c.heading || sec.title}
                  style={{ width: "100%", borderRadius: 16, objectFit: "cover" }}
                />
              )}
            </div>
          );
        }
        if (sec.section_type === "stats") {
          return (
            <div
              key={sec.id || idx}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                gap: 16,
                marginBottom: 32,
              }}
            >
              {(c.items || []).map((st, sIdx) => (
                <div
                  key={sIdx}
                  style={{
                    background: "#FFFFFF",
                    borderRadius: 16,
                    padding: 20,
                    textAlign: "center",
                    border: "1px solid rgba(11,19,43,0.08)",
                  }}
                >
                  <div style={{ fontSize: 28, fontWeight: 700, color: "#0B132B" }}>{st.value}</div>
                  <div style={{ fontSize: 14, color: "#4B5563" }}>{st.label}</div>
                </div>
              ))}
            </div>
          );
        }
        if (sec.section_type === "cards") {
          return (
            <div key={sec.id || idx} style={{ marginBottom: 32 }}>
              {sec.title && <h3 style={{ marginBottom: 14 }}>{sec.title}</h3>}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: 18,
                }}
              >
                {(c.items || []).map((card, cIdx) => (
                  <div
                    key={cIdx}
                    style={{
                      background: "#FFFFFF",
                      borderRadius: 16,
                      padding: 22,
                      border: "1px solid rgba(11,19,43,0.08)",
                    }}
                  >
                    <h4 style={{ fontSize: 18, marginBottom: 8 }}>{card.title}</h4>
                    <p style={{ fontSize: 15 }}>{card.description}</p>
                  </div>
                ))}
              </div>
            </div>
          );
        }
        if (sec.section_type === "faq") {
          return (
            <div key={sec.id || idx} style={{ marginBottom: 32 }}>
              {sec.title && <h3 style={{ marginBottom: 14 }}>{sec.title}</h3>}
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {(c.items || []).map((faq, fIdx) => (
                  <div
                    key={fIdx}
                    style={{
                      background: "#FFFFFF",
                      borderRadius: 12,
                      padding: 16,
                      border: "1px solid rgba(11,19,43,0.08)",
                    }}
                  >
                    <div style={{ fontWeight: 700, color: "#0B132B", marginBottom: 6 }}>{faq.q}</div>
                    <p style={{ fontSize: 15 }}>{faq.a}</p>
                  </div>
                ))}
              </div>
            </div>
          );
        }
        if (sec.section_type === "cta") {
          return (
            <div
              key={sec.id || idx}
              style={{
                background: "#FFFFFF",
                borderRadius: 20,
                padding: 32,
                border: "1px solid rgba(11,19,43,0.08)",
                marginBottom: 32,
              }}
            >
              <h3 style={{ marginBottom: 8 }}>{c.heading || sec.title}</h3>
              <p style={{ marginBottom: 18 }}>{c.description}</p>
              {c.button_label && (
                <Link to={c.button_url || "/admissions"} className="btn btn-primary">
                  <span>{c.button_label}</span>
                </Link>
              )}
            </div>
          );
        }
        if (sec.section_type === "gallery") {
          return (
            <div
              key={sec.id || idx}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: 14,
                marginBottom: 32,
              }}
            >
              {(c.images || []).map((img, iIdx) =>
                img.url ? (
                  <img
                    key={iIdx}
                    src={api.getImageUrl(img.url)}
                    alt={img.caption || ""}
                    style={{ width: "100%", height: 200, objectFit: "cover", borderRadius: 12 }}
                  />
                ) : null
              )}
            </div>
          );
        }
        return null;
      });
    }

    if (!content.content_blocks || content.content_blocks.length === 0) {
      return <p>No content available.</p>;
    }

    return [...content.content_blocks]
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .map((block, index) => {
        if (block.type === "text") {
          return (
            <div
              key={index}
              className="content-block"
              dangerouslySetInnerHTML={{ __html: block.data?.content || "" }}
            />
          );
        }
        return null;
      });
  };

  return (
    <>
      {isPreview && (
        <div
          style={{
            backgroundColor: "#171717",
            color: "#FFFFFF",
            padding: "8px 16px",
            fontSize: 13,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 14,
            position: "relative",
            zIndex: 1000,
          }}
        >
          <span>Previewing unpublished draft: {content.title}</span>
          <a href={`/${slug}`} style={{ color: "#D4AF37", textDecoration: "underline" }}>
            Exit Preview
          </a>
        </div>
      )}

      <Navbar />

      <section className="legal-page">
        <div className="container">
          <div className="breadcrumbs">
            <Link to="/">Home</Link>
            <span> / {content.title}</span>
          </div>

          <div className="legal-header">
            <h1>{content.title}</h1>
            {content.subtitle && (
              <p style={{ marginTop: 8, fontSize: "1.15rem", color: "#4B5563" }}>
                {content.subtitle}
              </p>
            )}
          </div>

          {content.featured_image && (
            <div style={{ marginBottom: 28 }}>
              <img
                src={api.getImageUrl(content.featured_image)}
                alt={content.title}
                style={{ width: "100%", maxHeight: 380, objectFit: "cover", borderRadius: 20 }}
              />
            </div>
          )}

          {content.introduction && (
            <div className="legal-content" style={{ marginBottom: 24 }}>
              <p>{content.introduction}</p>
            </div>
          )}

          <div className="legal-content">{renderSections()}</div>

          <div className="legal-back">
            <Link to="/" className="btn btn-secondary">
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}

export default Legal;
