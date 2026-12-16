import React from "react";
import { Link } from "react-router-dom";
import { Facebook, Instagram, Youtube, Send, MapPin, Phone, Mail } from "lucide-react";
import "../styles/Footer.scss";
import { useCMS } from "../context/CMSContext";
import { api } from "../services/api";

const DEFAULT_EXPLORE = [
  { label: "About Academy", url: "/about" },
  { label: "Academic Programs", url: "/programs" },
  { label: "Our Faculty", url: "/faculty" },
  { label: "Admissions", url: "/admissions" },
];

const DEFAULT_LEGAL = [
  { label: "Privacy Policy", url: "/privacy-policy" },
  { label: "Terms of Service", url: "/terms-conditions" },
];

function Footer() {
  const { navigation, settings } = useCMS();

  const siteName = settings?.site_name || "Zainussunna Academy";
  const tagline = settings?.tagline || "Academy Of Integrated Studies";
  const description =
    settings?.footer_description ||
    "Nurturing authentic Islamic scholarship through structured learning and scholarly mentorship. Shaping the scholars of tomorrow.";
  const logoSrc = settings?.logo
    ? api.getImageUrl(settings.logo)
    : require("../assets/logos/logo.png");
  const phone = settings?.contact_phone || "+91 90376 01403";
  const email = settings?.contact_email || "info@zainussunna.com";
  const address = settings?.address_line || "Vadakkekkad, Thrissur, Kerala";
  const socials = settings?.social_links || {};
  const fbUrl = socials.facebook || "https://facebook.com/zainussunna_academy";
  const igUrl = socials.instagram || "https://instagram.com/zainussunna_academy";
  const ytUrl = socials.youtube || "https://youtube.com/@zainussunnamedia";
  const copyrightText =
    settings?.copyright_text || "Zainussunna Academy. All rights reserved.";

  const exploreLinks =
    Array.isArray(navigation?.footer_explore) && navigation.footer_explore.length > 0
      ? navigation.footer_explore
      : DEFAULT_EXPLORE;

  const legalLinks =
    Array.isArray(navigation?.footer_legal) && navigation.footer_legal.length > 0
      ? navigation.footer_legal
      : DEFAULT_LEGAL;

  return (
    <footer className="footer">
      <div className="container">
        {/* Top Section - Brand and Info */}
        <div className="footer-top">
          {/* 1. Brand Section */}
          <div className="footer-brand">
            <div className="brand-header">
              <Link to="/">
                <img src={logoSrc} alt={siteName} className="brand-logo" />
                <div className="brand-text">
                  <h2>{siteName}</h2>
                  <h3>{tagline}</h3>
                </div>
              </Link>
            </div>
            <p className="brand-description">{description}</p>
            <div className="social-links">
              {fbUrl && (
                <a href={fbUrl} target="_blank" rel="noreferrer" aria-label="Facebook">
                  <Facebook size={20} strokeWidth={1.5} />
                </a>
              )}
              {igUrl && (
                <a href={igUrl} target="_blank" rel="noreferrer" aria-label="Instagram">
                  <Instagram size={20} strokeWidth={1.5} />
                </a>
              )}
              {ytUrl && (
                <a href={ytUrl} target="_blank" rel="noreferrer" aria-label="YouTube">
                  <Youtube size={20} strokeWidth={1.5} />
                </a>
              )}
            </div>
          </div>

          {/* 2. Links Section */}
          <div className="footer-links">
            <h4>Explore</h4>
            <ul>
              {exploreLinks.map((item, idx) => (
                <li key={`${item.url}-${idx}`}>
                  {/^https?:\/\//i.test(item.url || "") ? (
                    <a href={item.url} target="_blank" rel="noopener noreferrer">
                      {item.label}
                    </a>
                  ) : (
                    <Link to={item.url}>{item.label}</Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* 3. Contact Section */}
          <div className="footer-contact">
            <h4>Get in Touch</h4>
            <ul className="contact-list">
              <li>
                <MapPin size={18} className="contact-icon" />
                <span>{address}</span>
              </li>
              <li>
                <Phone size={18} className="contact-icon" />
                <a href={`tel:${phone.replace(/\s+/g, "")}`}>{phone}</a>
              </li>
              <li>
                <Mail size={18} className="contact-icon" />
                <a href={`mailto:${email}`}>{email}</a>
              </li>
            </ul>
          </div>

          {/* 4. Newsletter Section */}
          <div className="footer-newsletter">
            <h4>Stay Updated</h4>
            <p>Subscribe for the latest news and academic updates.</p>
            <form className="newsletter-form" onSubmit={(e) => e.preventDefault()}>
              <div className="input-wrapper">
                <input type="email" placeholder="Enter your email" required />
                <button type="submit" aria-label="Subscribe">
                  <Send size={18} />
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Bottom Section - Legal */}
        <div className="footer-bottom">
          <p className="copyright">
            &copy; {new Date().getFullYear()} {copyrightText}
          </p>
          <div className="legal-links">
            {legalLinks.map((item, idx) => (
              <React.Fragment key={`${item.url}-${idx}`}>
                {idx > 0 && <span className="separator"></span>}
                <Link to={item.url}>{item.label}</Link>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
