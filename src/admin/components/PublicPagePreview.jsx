import React from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import "../../styles/Legal.scss";
import { cmsApi } from "../services/cmsApi";

export const PublicPagePreview = ({ pageForm, sections = [] }) => {
  const visibleSections = sections.filter((s) => s.is_visible !== false);

  return (
    <div
      style={{
        border: "1px solid var(--za-border)",
        borderRadius: 12,
        overflow: "hidden",
        backgroundColor: "#F9F9F7",
      }}
    >
      <div style={{ pointerEvents: "none", position: "relative" }}>
        <Navbar />
      </div>

      <section className="legal-page" style={{ paddingTop: 120, paddingBottom: 60 }}>
        <div className="container">
          <div className="breadcrumbs">
            <span>Home</span>
            <span> / {pageForm.title}</span>
          </div>

          <div className="legal-header" style={{ marginBottom: 32 }}>
            <h1>{pageForm.title}</h1>
            {pageForm.subtitle && (
              <p style={{ marginTop: 10, fontSize: "1.15rem", color: "#4B5563" }}>
                {pageForm.subtitle}
              </p>
            )}
          </div>

          {(pageForm.featured_image_file || pageForm.featured_image_url) && (
            <div style={{ marginBottom: 32 }}>
              <img
                src={
                  pageForm.featured_image_file
                    ? URL.createObjectURL(pageForm.featured_image_file)
                    : cmsApi.getMediaUrl(pageForm.featured_image_url)
                }
                alt={pageForm.title}
                style={{
                  width: "100%",
                  maxHeight: 380,
                  objectFit: "cover",
                  borderRadius: 20,
                }}
              />
            </div>
          )}

          {pageForm.introduction && (
            <div className="legal-content" style={{ marginBottom: 28 }}>
              <p style={{ fontSize: "1.125rem", lineHeight: 1.75 }}>{pageForm.introduction}</p>
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
            {visibleSections.map((sec, idx) => {
              const c = sec.content || {};
              if (sec.section_type === "rich_text") {
                return (
                  <div key={idx} className="legal-content">
                    {sec.title && <h2 style={{ marginBottom: 12 }}>{sec.title}</h2>}
                    <div dangerouslySetInnerHTML={{ __html: c.html || "" }} />
                  </div>
                );
              }
              if (sec.section_type === "image") {
                return (
                  <figure key={idx} style={{ margin: 0 }}>
                    {c.image && (
                      <img
                        src={cmsApi.getMediaUrl(c.image)}
                        alt={c.alt || sec.title}
                        style={{ width: "100%", maxHeight: 420, objectFit: "cover", borderRadius: 16 }}
                      />
                    )}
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
                    key={idx}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                      gap: 28,
                      alignItems: "center",
                    }}
                  >
                    {c.align !== "right" && c.image && (
                      <img
                        src={cmsApi.getMediaUrl(c.image)}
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
                        src={cmsApi.getMediaUrl(c.image)}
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
                    key={idx}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                      gap: 16,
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
                        <div style={{ fontSize: 28, fontWeight: 700, color: "#0B132B" }}>
                          {st.value}
                        </div>
                        <div style={{ fontSize: 14, color: "#4B5563" }}>{st.label}</div>
                      </div>
                    ))}
                  </div>
                );
              }
              if (sec.section_type === "cards") {
                return (
                  <div key={idx}>
                    {sec.title && <h3 style={{ marginBottom: 16 }}>{sec.title}</h3>}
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
                  <div key={idx}>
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
                          <div style={{ fontWeight: 700, color: "#0B132B", marginBottom: 6 }}>
                            {faq.q}
                          </div>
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
                    key={idx}
                    style={{
                      background: "#FFFFFF",
                      borderRadius: 24,
                      padding: 36,
                      border: "1px solid rgba(11,19,43,0.08)",
                    }}
                  >
                    <h3 style={{ marginBottom: 8 }}>{c.heading || sec.title}</h3>
                    <p style={{ marginBottom: 18 }}>{c.description}</p>
                    {c.button_label && (
                      <span className="btn btn-primary">{c.button_label}</span>
                    )}
                  </div>
                );
              }
              if (sec.section_type === "gallery") {
                return (
                  <div
                    key={idx}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                      gap: 14,
                    }}
                  >
                    {(c.images || []).map((img, iIdx) =>
                      img.url ? (
                        <img
                          key={iIdx}
                          src={cmsApi.getMediaUrl(img.url)}
                          alt={img.caption || ""}
                          style={{ width: "100%", height: 180, objectFit: "cover", borderRadius: 12 }}
                        />
                      ) : null
                    )}
                  </div>
                );
              }
              if (sec.section_type === "video_embed") {
                return (
                  <div key={idx} style={{ background: "#FFFFFF", padding: 18, borderRadius: 16 }}>
                    <h4>{sec.title}</h4>
                    <p style={{ fontSize: 14 }}>{c.video_url || "No video URL set"}</p>
                    {c.caption && <p style={{ fontSize: 13 }}>{c.caption}</p>}
                  </div>
                );
              }
              return null;
            })}
          </div>
        </div>
      </section>

      <div style={{ pointerEvents: "none" }}>
        <Footer />
      </div>
    </div>
  );
};

export default PublicPagePreview;
