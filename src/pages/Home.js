import React, { useEffect, useState } from "react";
import "../styles/Home.scss";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useScrollAnimation } from "../hooks/useScrollAnimation";
import { useCountUp } from "../hooks/useCountUp";
import { useSEO } from "../hooks/useSEO";
import { useCMS } from "../context/CMSContext";
import { api } from "../services/api";
import {
  BookOpen,
  Search,
  Sparkles,
  School,
  ArrowRight,
  Phone,
  MessageCircle,
  MapPin,
  ChevronRight,
  GraduationCap,
  Award,
  Users,
  Calendar,
} from "lucide-react";

const FEATURE_ICON_MAP = {
  "book-open": BookOpen,
  search: Search,
  sparkles: Sparkles,
  school: School,
  award: Award,
  users: Users,
};

const FALLBACK_FEATURES = [
  {
    title: "Structured Mukhtasar based curriculum",
    icon: "book-open",
    description:
      "A systematic approach to learning core Islamic sciences through traditional texts.",
  },
  {
    title: "Research-oriented teaching approach",
    icon: "search",
    description:
      "Encouraging critical thinking and deep analysis in every subject of study.",
  },
  {
    title: "Holistic student development",
    icon: "sparkles",
    description:
      "Focusing on both academic brilliance and the spiritual growth of every learner.",
  },
  {
    title: "Student-friendly learning environment",
    icon: "school",
    description:
      "Modern campus facilities designed to provide comfort and focus during study.",
  },
];

const FALLBACK_PROGRAMS = [
  {
    slug: "shareea",
    name: "Integrated Sharee'a",
    description:
      "A well-rounded program covering Fiqh, Aqeedah, Seerah, and more, designed for comprehensive Islamic knowledge.",
    fallbackImage: require("../assets/images/dars.jpg"),
  },
  {
    slug: "thahfeez",
    name: "Thahfeelul Qur'an",
    description:
      "A focused Hifz program with emphasis on accuracy, discipline, and consistent revision.",
    fallbackImage: require("../assets/images/hifl.jpg"),
  },
];

const FALLBACK_TUTORS = [
  {
    name: "Zabair Sa-adi Al-Arshadi",
    role: "Director - Zainussunna Academy",
    fallbackImage: require("../assets/images/zubair.png"),
  },
  {
    name: "Shihab Rahmani",
    role: "Asst. Instructor - Integrated Sharee'a",
    fallbackImage: require("../assets/images/shihab.png"),
  },
  {
    name: "Hafiz Abdul Nasar Latheefi",
    role: "Lead Instructor - Qur'anic Studies",
    fallbackImage: require("../assets/images/nasar.png"),
  },
];

function AnimatedStatValue({ target, suffix = "+", active }) {
  const val = useCountUp(Number(target) || 0, { duration: 2200, startWhen: active });
  return (
    <div className="m-val">
      {val}
      {suffix}
    </div>
  );
}

function Home() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const previewToken = searchParams.get("preview_token");
  const { settings } = useCMS();

  useSEO("global");

  const [cmsHome, setCmsHome] = useState(null);
  const [programs, setPrograms] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [events, setEvents] = useState([]);
  const [isPreview, setIsPreview] = useState(false);
  const [previewError, setPreviewError] = useState("");

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        if (previewToken) {
          const prevRes = await api.getPublicPreview(previewToken);
          if (mounted && prevRes?.data) {
            setCmsHome(prevRes.data);
            setIsPreview(true);
            setPreviewError("");
          }
        } else {
          const homeRes = await api.getPublicHomepage();
          if (mounted && homeRes?.data) {
            setCmsHome(homeRes.data);
          }
        }
      } catch (err) {
        if (mounted && previewToken) {
          setPreviewError(err?.message || "Preview link is invalid or expired.");
        }
      }

      const [progRes, facRes, evRes] = await Promise.all([
        api.getPrograms().catch(() => null),
        api.getFaculty().catch(() => null),
        api.getPublicEvents().catch(() => null),
      ]);

      if (!mounted) return;
      const pList = progRes?.results || progRes || [];
      if (Array.isArray(pList) && pList.length > 0) setPrograms(pList);

      const fList = facRes?.results || facRes || [];
      if (Array.isArray(fList) && fList.length > 0) setFaculty(fList);

      const eList = evRes?.results || evRes || [];
      if (Array.isArray(eList) && eList.length > 0) setEvents(eList);
    };

    load();
    return () => {
      mounted = false;
    };
  }, [previewToken]);

  // Animation refs
  const [heroRef, heroVisible] = useScrollAnimation({ threshold: 0.1 });
  const [metricsRef, metricsVisible] = useScrollAnimation({ threshold: 0.2 });
  const [aboutRef, aboutVisible] = useScrollAnimation({ threshold: 0.2 });
  const [featuresRef, featuresVisible] = useScrollAnimation({ threshold: 0.2 });
  const [programsRef, programsVisible] = useScrollAnimation({ threshold: 0.2 });
  const [ctaRef, ctaVisible] = useScrollAnimation({ threshold: 0.2 });
  const [tutorsRef, tutorsVisible] = useScrollAnimation({ threshold: 0.2 });
  const [contactRef, contactVisible] = useScrollAnimation({ threshold: 0.2 });

  const hero = cmsHome?.hero || {};
  const stats =
    Array.isArray(cmsHome?.stats) && cmsHome.stats.length > 0
      ? cmsHome.stats
      : [
          { value: 50, suffix: "+", label: "Successful Alumni" },
          { value: 20, suffix: "+", label: "Huffaz" },
          { value: 8, suffix: "+", label: "Expert Tutors" },
          { value: 15, suffix: "+", label: "Years of Legacy" },
        ];
  const about = cmsHome?.about || {};
  const featuresCfg = cmsHome?.features || {};
  const featureItems =
    Array.isArray(featuresCfg.items) && featuresCfg.items.length > 0
      ? featuresCfg.items
      : FALLBACK_FEATURES;
  const programsCfg = cmsHome?.programs_section || {};
  const cta = cmsHome?.cta || {};
  const facultyCfg = cmsHome?.faculty_section || {};
  const contactStrip = cmsHome?.contact_strip || {};
  const visibility = cmsHome?.section_visibility || {};

  // Resolve featured programs with fallback
  const selectedSlugs = programsCfg.featured_program_slugs || [];
  const resolvedPrograms = (() => {
    if (programs.length === 0) return FALLBACK_PROGRAMS;
    const filtered =
      selectedSlugs.length > 0
        ? programs.filter((p) => selectedSlugs.includes(p.slug))
        : programs;
    return (filtered.length > 0 ? filtered : programs).slice(0, 4);
  })();

  // Resolve featured faculty with fallback
  const selectedFacultyIds = facultyCfg.featured_faculty_ids || [];
  const resolvedFaculty = (() => {
    if (faculty.length === 0) return FALLBACK_TUTORS;
    const filtered =
      selectedFacultyIds.length > 0
        ? faculty.filter((f) => selectedFacultyIds.includes(f.id))
        : faculty.filter((f) => f.is_featured);
    const list = filtered.length > 0 ? filtered : faculty;
    return list.slice(0, facultyCfg.featured_limit || 3);
  })();

  const phoneDisplay = contactStrip.phone || settings?.contact_phone || "+91 90376 01403";
  const whatsappUrl =
    contactStrip.whatsapp_url ||
    `https://wa.me/${(settings?.whatsapp_number || "919037601403").replace(/\D/g, "")}`;
  const locationLabel = contactStrip.location_label || "Vadakkekkad";
  const locationUrl =
    contactStrip.location_url || settings?.map_link_url || "https://maps.app.goo.gl/tcLKkQi1e9d59TS7A";

  const heroBgStyle = hero.image
    ? {
        backgroundImage: `url(${api.getImageUrl(hero.image)})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : undefined;

  const sectionOrder = Array.isArray(cmsHome?.section_order)
    ? cmsHome.section_order
    : [
        "hero",
        "stats",
        "about",
        "features",
        "programs",
        "events",
        "cta",
        "faculty",
        "contact_strip",
      ];

  const renderSection = (key) => {
    if (visibility[key] === false) return null;

    switch (key) {
      case "hero":
        return (
          <section
            key="hero"
            className={`hero-wrapper ${heroVisible ? "animate-in" : ""}`}
            ref={heroRef}
          >
            <div className="hero-bg" style={heroBgStyle}>
              <div className="hero-image-overlay"></div>
            </div>
            <div className="container">
              <div className="hero-content">
                <span className="overline animate-item delay-1">
                  {hero.overline || "Empowering Future Scholars"}
                </span>
                <h1 className="animate-item delay-2">
                  {hero.heading || "Shaping Minds through"}{" "}
                  <span>{hero.heading_highlight || "Structured Islamic Education"}</span>
                </h1>
                <p className="animate-item delay-3">
                  {hero.subtitle ||
                    "Zainussunna Academy is committed to delivering a structured, research-oriented Islamic curriculum designed for holistic student excellence and spiritual growth."}
                </p>
                <div className="cta-group animate-item delay-4">
                  <button
                    onClick={() => navigate(hero.primary_button?.url || "/admissions")}
                    className="btn btn-primary-invert"
                  >
                    <span>{hero.primary_button?.label || "Start Your Journey"}</span>{" "}
                    <ChevronRight size={20} />
                  </button>
                  <button
                    onClick={() => navigate(hero.secondary_button?.url || "/about")}
                    className="btn btn-secondary-invert"
                  >
                    <span>{hero.secondary_button?.label || "Our Mission"}</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        );

      case "stats":
        return (
          <section
            key="stats"
            className={`metrics-section ${metricsVisible ? "animate-in" : ""}`}
            ref={metricsRef}
          >
            <div className="container">
              <div className="metrics-grid">
                {stats.map((st, idx) => (
                  <div key={idx} className={`metric animate-item delay-${(idx % 4) + 1}`}>
                    <AnimatedStatValue
                      target={st.value}
                      suffix={st.suffix ?? "+"}
                      active={metricsVisible}
                    />
                    <p>{st.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case "about":
        return (
          <section
            key="about"
            className={`section-about ${aboutVisible ? "animate-in" : ""}`}
            ref={aboutRef}
          >
            <div className="container">
              <div className="about-grid">
                <div className="about-image animate-item delay-1">
                  <img
                    src={
                      about.image
                        ? api.getImageUrl(about.image)
                        : require("../assets/images/IMG_0072.jpeg")
                    }
                    alt={about.image_alt || "Academy"}
                  />
                  <div className="image-accent"></div>
                </div>
                <div className="about-text animate-item delay-2">
                  <span className="overline">{about.overline || "Legacy of Learning"}</span>
                  <h2>{about.heading || "Authentic Scholarship for the Modern Age"}</h2>
                  <p>
                    {about.description ||
                      "At Zainussunna Academy, we bridge the gap between traditional wisdom and contemporary needs. Our curriculum is designed to create well-rounded individuals who understand their heritage and are prepared for the future."}
                  </p>
                  <ul className="points">
                    {(Array.isArray(about.points) && about.points.length > 0
                      ? about.points
                      : [
                          "Deep Rooted Spiritual Mentorship",
                          "Research Based Academic Excellence",
                        ]
                    ).map((pt, i) => (
                      <li key={i}>
                        <Sparkles size={18} /> {pt}
                      </li>
                    ))}
                  </ul>
                  <button
                    className="btn btn-primary"
                    onClick={() => navigate(about.button_url || "/about")}
                  >
                    <span>{about.button_label || "Discover Our Story"}</span>{" "}
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            </div>
          </section>
        );

      case "features":
        return (
          <section
            key="features"
            className={`section-features ${featuresVisible ? "animate-in" : ""}`}
            ref={featuresRef}
          >
            <div className="container">
              <div className="section-header text-center">
                <span className="overline">{featuresCfg.overline || "Excellence"}</span>
                <h2>{featuresCfg.heading || "Why Choose Zainussunna"}</h2>
                <p>
                  {featuresCfg.subtitle ||
                    "Our commitment to quality education is reflected in every aspect of our academy."}
                </p>
              </div>
              <div className="features-grid">
                {featureItems.map((item, index) => {
                  const IconComp = FEATURE_ICON_MAP[item.icon] || BookOpen;
                  return (
                    <div
                      key={index}
                      className={`feature-card animate-item delay-${(index % 4) + 1}`}
                    >
                      <div className="icon-box">
                        <IconComp size={32} />
                      </div>
                      <h3>{item.title}</h3>
                      <p>{item.description || item.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        );

      case "programs":
        return (
          <section
            key="programs"
            className={`section-programs ${programsVisible ? "animate-in" : ""}`}
            ref={programsRef}
          >
            <div className="container">
              <div className="section-header">
                <span className="overline">{programsCfg.overline || "Curriculum"}</span>
                <h2>{programsCfg.heading || "Our Academic Paths"}</h2>
              </div>
              <div className="programs-grid">
                {resolvedPrograms.map((prog, index) => {
                  const fallbackImg =
                    prog.slug === "thahfeez"
                      ? require("../assets/images/hifl.jpg")
                      : require("../assets/images/dars.jpg");
                  const imgSrc = prog.image
                    ? api.getImageUrl(prog.image)
                    : prog.fallbackImage || fallbackImg;
                  return (
                    <div
                      key={prog.id || prog.slug || index}
                      className={`program-card animate-item delay-${(index % 4) + 1}`}
                    >
                      <div className="image-box">
                        <img src={imgSrc} alt={prog.name || prog.title} />
                      </div>
                      <div className="card-body">
                        <h3>{prog.name || prog.title}</h3>
                        <p>{prog.short_description || prog.description || prog.desc}</p>
                        <button
                          className="btn-text"
                          onClick={() =>
                            navigate(
                              prog.slug ? `/programs?program=${prog.slug}` : "/programs"
                            )
                          }
                        >
                          Program Details <ArrowRight size={18} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        );

      case "events":
        if (events.length === 0) return null;
        return (
          <section key="events" className="section-features animate-in">
            <div className="container">
              <div className="section-header text-center">
                <span className="overline">Updates</span>
                <h2>Events & Announcements</h2>
                <p>Upcoming academic dates, gatherings, and institutional notices.</p>
              </div>
              <div className="features-grid">
                {events.slice(0, 4).map((ev, idx) => (
                  <div key={ev.id || idx} className="feature-card">
                    <div className="icon-box">
                      <Calendar size={28} />
                    </div>
                    <h3>{ev.title}</h3>
                    <p style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: 8 }}>
                      {new Date(ev.start_date).toLocaleDateString()}
                      {ev.location ? ` · ${ev.location}` : ""}
                    </p>
                    <p>{ev.summary || ev.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case "cta":
        return (
          <section
            key="cta"
            className={`section-cta ${ctaVisible ? "animate-in" : ""}`}
            ref={ctaRef}
          >
            <div className="container">
              <div className="cta-modern-box">
                <div className="cta-glow-orb"></div>
                <div className="cta-content">
                  <span className="overline">{cta.overline || "Begin Your Journey"}</span>
                  <h2>{cta.heading || "Join Our Scholarly Tradition"}</h2>
                  <p>
                    {cta.description ||
                      "Admissions are now open for the upcoming academic session. Take the first step towards excellence."}
                  </p>
                  <div className="cta-actions">
                    <button
                      onClick={() => navigate(cta.primary_button?.url || "/admissions")}
                      className="btn btn-primary"
                    >
                      <span>{cta.primary_button?.label || "Apply for Admission"}</span>{" "}
                      <ChevronRight size={20} />
                    </button>
                    <button
                      onClick={() => navigate(cta.secondary_button?.url || "/programs")}
                      className="btn btn-secondary"
                    >
                      <span>{cta.secondary_button?.label || "Explore Curriculum"}</span>
                    </button>
                  </div>
                </div>
                <div className="cta-visual">
                  <div className="visual-graphic">
                    <div className="circle-1"></div>
                    <div className="circle-2"></div>
                    <GraduationCap size={80} className="cta-icon" />
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      case "faculty":
        return (
          <section
            key="faculty"
            className={`section-tutors ${tutorsVisible ? "animate-in" : ""}`}
            ref={tutorsRef}
          >
            <div className="container">
              <div className="tutors-modern-layout">
                <div className="tutors-text">
                  <span className="overline">{facultyCfg.overline || "Mentorship"}</span>
                  <h2>{facultyCfg.heading || "Our Distinguished Faculty"}</h2>
                  <p>
                    {facultyCfg.description ||
                      "Learn from highly qualified and responsible educators committed to disciplined teaching and scholarly mentorship."}
                  </p>
                  <button
                    className="btn btn-secondary"
                    onClick={() => navigate(facultyCfg.button_url || "/faculty")}
                  >
                    <span>{facultyCfg.button_label || "Meet Entire Faculty"}</span>{" "}
                    <ArrowRight size={18} style={{ marginLeft: "8px" }} />
                  </button>
                </div>

                <div className="tutors-grid">
                  {resolvedFaculty.map((tutor, index) => {
                    const photoSrc = tutor.photo
                      ? api.getImageUrl(tutor.photo)
                      : tutor.fallbackImage || require("../assets/images/profile image.png");
                    return (
                      <div
                        key={tutor.id || index}
                        className={`tutor-card animate-item delay-${(index % 4) + 1}`}
                      >
                        <div className="photo-circle">
                          <img src={photoSrc} alt={tutor.name} />
                        </div>
                        <h3>{tutor.name}</h3>
                        <p className="role">{tutor.role}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        );

      case "contact_strip":
        return (
          <section
            key="contact_strip"
            className={`contact-bar ${contactVisible ? "animate-in" : ""}`}
            ref={contactRef}
          >
            <div className="container">
              <div className="bar-grid">
                <a href={`tel:${phoneDisplay.replace(/\s+/g, "")}`} className="bar-item">
                  <div className="icon-wrap">
                    <Phone size={24} />
                  </div>
                  <div>
                    <span>Call Us</span>
                    <p>{phoneDisplay}</p>
                  </div>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="bar-item highlight"
                >
                  <div className="icon-wrap">
                    <MessageCircle size={24} />
                  </div>
                  <div>
                    <span>WhatsApp</span>
                    <p>Message Now</p>
                  </div>
                </a>
                <a href={locationUrl} target="_blank" rel="noreferrer" className="bar-item">
                  <div className="icon-wrap">
                    <MapPin size={24} />
                  </div>
                  <div>
                    <span>Location</span>
                    <p>{locationLabel}</p>
                  </div>
                </a>
              </div>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <main className="home-root">
      {(isPreview || previewError) && (
        <div
          style={{
            backgroundColor: previewError ? "#B42318" : "#171717",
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
          <span>
            {previewError || "Previewing unpublished Homepage draft"}
          </span>
          <a href="/" style={{ color: "#D4AF37", textDecoration: "underline" }}>
            Exit Preview
          </a>
        </div>
      )}

      <Navbar />

      {sectionOrder.map((key) => renderSection(key))}

      <Footer />
    </main>
  );
}

export default Home;
