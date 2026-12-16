import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { api } from "../services/api";
import { useCMS } from "../context/CMSContext";
import { useSEO } from "../hooks/useSEO";
import "../styles/Contact.scss";
import { useScrollAnimation } from "../hooks/useScrollAnimation";
import { 
  Phone, 
  MessageCircle, 
  MapPin, 
  Clock, 
  ChevronRight,
  Facebook,
  Instagram,
  Youtube,
  AlertCircle,
  CheckCircle2,
  GraduationCap
  } from "lucide-react";


const WHATSAPP_NUMBER = "919037601403";

function Contact() {
  useSEO("contact");
  const { settings } = useCMS();
  const navigate = useNavigate();
  const [programs, setPrograms] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    program: "",
    message: "",
  });
  const [activeFaq, setActiveFaq] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    api
      .getPrograms()
      .then((res) => {
        const list = res?.results || res || [];
        if (Array.isArray(list)) setPrograms(list);
      })
      .catch(() => {});
  }, []);

  const contactPhone = settings?.contact_phone || "+91 90376 01403";
  const whatsappRaw = (settings?.whatsapp_number || WHATSAPP_NUMBER).replace(/\D/g, "");
  const addressLine = settings?.address_line || "Vadakkekkad";
  const cityState = settings?.city_state || "Thrissur, Kerala, India";
  const mapEmbedUrl =
    settings?.map_embed_url ||
    "https://www.google.com/maps?q=Nhamanghat%2C%20Vadakkekkad%2C%20Thrissur&output=embed";
  const mapLinkUrl =
    settings?.map_link_url || "https://maps.app.goo.gl/tcLKkQi1e9d59TS7A";

  // Scroll Reveal Refs
  const [heroRef, heroVisible] = useScrollAnimation({ threshold: 0.1 });
  const [methodsRef, methodsVisible] = useScrollAnimation({ threshold: 0.15 });
  const [mainRef, mainVisible] = useScrollAnimation({ threshold: 0.15 });
  const [mapRef, mapVisible] = useScrollAnimation({ threshold: 0.15 });
  const [faqRef, faqVisible] = useScrollAnimation({ threshold: 0.15 });
  const [ctaRef, ctaVisible] = useScrollAnimation({ threshold: 0.15 });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      const selectedProg = programs.find((p) => p.id === formData.program);
      const isUuid = Boolean(selectedProg);
      await api.createEnquiry({
        name: formData.name,
        phone: formData.phone,
        email: formData.email || "",
        program_interest: isUuid ? formData.program : null,
        tagged_programs: isUuid
          ? [selectedProg.slug]
          : formData.program
          ? [formData.program]
          : [],
        message: formData.message,
      });

      setSubmitSuccess(true);
      setFormData({ name: "", phone: "", email: "", program: "", message: "" });

      const programLabel = selectedProg ? selectedProg.name : formData.program || "Not specified";
      const message = `*New Enquiry - Zainussunna Academy*\n\n*Name:* ${formData.name}\n*Phone:* ${formData.phone}\n*Email:* ${formData.email}\n*Program:* ${programLabel}\n*Message:* ${formData.message}\n\nPlease contact me regarding admission.`;
      window.open(`https://wa.me/${whatsappRaw}?text=${encodeURIComponent(message)}`, "_blank");
    } catch (err) {
      setSubmitError("Failed to submit enquiry. Please try again or contact us via WhatsApp.");
    } finally {
      setLoading(false);
    }
  };

  const contactMethods = [
    {
      icon: Phone,
      tag: "Phone",
      title: "Call Us",
      value: contactPhone,
      note: "Mon-Sat, 8:00 AM - 6:00 PM",
      href: `tel:${contactPhone.replace(/\s+/g, "")}`,
      highlight: false,
    },
    {
      icon: MessageCircle,
      tag: "WhatsApp",
      title: "WhatsApp",
      value: settings?.whatsapp_number || contactPhone,
      note: "Quick response guaranteed",
      href: `https://wa.me/${whatsappRaw}`,
      highlight: true,
    },
    {
      icon: MapPin,
      tag: "Visit",
      title: "Visit Campus",
      value: addressLine,
      note: cityState,
      href: mapLinkUrl,
      highlight: false,
    },
  ];

  const workingHours =
    Array.isArray(settings?.working_hours) && settings.working_hours.length > 0
      ? settings.working_hours
      : [
          { day: "Monday - Friday", time: "8:00 AM - 6:00 PM" },
          { day: "Saturday", time: "8:00 AM - 1:00 PM" },
          { day: "Sunday", time: "Closed" },
        ];

  const faqs = [
    {
      question: "What is the admission process?",
      answer: "Our admission process is designed to be seamless and transparent. It begins with submitting an online application via our Admissions portal. Once reviewed, eligible candidates will be invited for a brief personal interview and a basic competency assessment. Final admission is granted based on the interview performance, previous academic background, and seat availability.",
    },
    {
      question: "What are the fees for the programs?",
      answer: "Zainussunna Academy is committed to making quality Islamic education accessible to all sincere seekers of knowledge. We operate on a subsidized model, and in many cases, education is provided through a donation-based system depending on the student's financial background. For a detailed and up-to-date breakdown of contributions, please contact our administrative office via WhatsApp.",
    },
    {
      question: "Do you provide hostel facilities?",
      answer: "Currently, Zainussunna Academy operates primarily as a day-academy and residential dars. For outstation students, we facilitate secure and comfortable boarding facilities nearby through a network of trusted providers. Our administration team ensures that all external accommodations meet our safety and discipline standards.",
    },
    {
      question: "Can parents visit the academy?",
      answer: "Absolutely. We encourage parents to be active participants in their child's educational journey. You are welcome to visit the campus during our designated working hours. To ensure the availability of the Director or specific faculty members, we recommend scheduling an appointment at least 24 hours in advance.",
    }
  ];

  const socialLinks = [
    { icon: Facebook, label: "Facebook", href: settings?.social_links?.facebook || "https://www.facebook.com/zainussunna_academy" },
    { icon: Instagram, label: "Instagram", href: settings?.social_links?.instagram || "https://www.instagram.com/zainussunna_academy" },
    { icon: Youtube, label: "YouTube", href: settings?.social_links?.youtube || "https://youtube.com/@zainussunnamedia" },
  ];

  return (
    <>
      <Navbar />

      <main className="contact-page">
        {/* Hero Section */}
        <section className={`contact-hero ${heroVisible ? "animate-in" : ""}`} ref={heroRef}>
          <div className="hero-bg">
            <div className="hero-grid-pattern"></div>
            <div className="hero-glow-orb-1"></div>
            <div className="hero-glow-orb-2"></div>
          </div>
          <div className="container">
            <div className="breadcrumbs animate-item delay-1">
              <a href="/">Home</a> <span>/</span> <span className="active">Contact</span>
            </div>
            <h1 className="animate-item delay-2">Get in Touch</h1>
            <p className="animate-item delay-3">We'd love to hear from you. Reach out to us for admissions, inquiries, or just to learn more.</p>
          </div>
        </section>

        {/* Contact Methods */}
        <section className={`contact-methods-section ${methodsVisible ? "animate-in" : ""}`} ref={methodsRef}>
          <div className="container">
            <div className="methods-grid">
              {contactMethods.map((method, index) => (
                <a
                  key={index}
                  href={method.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`method-card animate-item delay-${index + 1} ${method.highlight ? "highlight" : ""}`}
                >
                  <div className="card-icon">
                    <method.icon size={28} />
                  </div>
                  <div className="card-content-mobile">
                    <span className="card-tag">{method.tag}</span>
                    <h3>{method.title}</h3>
                    <p className="card-value">{method.value}</p>
                    <span className="card-note">{method.note}</span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Main Content Grid */}
        <section className={`contact-main ${mainVisible ? "animate-in" : ""}`} ref={mainRef}>
          <div className="container">
            <div className="main-grid">
              {/* Left Column - Form */}
              <div className="form-column animate-item delay-1">
                <div className="form-wrapper">
                  <div className="form-header">
                    <h2>Send us a Message</h2>
                    <p>Fill out the form below and we'll get back to you shortly.</p>
                  </div>

                  {submitSuccess && (
                    <div className="success-message">
                      <CheckCircle2 size={20} />
                      Enquiry submitted successfully! We'll get back to you shortly.
                    </div>
                  )}
                  {submitError && (
                    <div className="error-message">
                      <AlertCircle size={20} />
                      {submitError}
                    </div>
                  )}

                  <form className="contact-form" onSubmit={handleSubmit}>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Full Name *</label>
                        <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Enter your name" required />
                      </div>
                      <div className="form-group">
                        <label>Phone Number *</label>
                        <input type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="+91 98765 43210" required />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label>Email Address</label>
                        <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="your@email.com" />
                      </div>
                      <div className="form-group">
                        <label>Program Interest</label>
                        <select name="program" value={formData.program} onChange={handleChange}>
                          <option value="">Select a program</option>
                          {programs.length > 0 ? (
                            programs.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name}
                              </option>
                            ))
                          ) : (
                            <>
                              <option value="shareea">Integrated Sharee'a</option>
                              <option value="thahfeez">Thahfeel-ul-Qur'an</option>
                            </>
                          )}
                          <option value="both">Both Programs</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Message</label>
                      <textarea name="message" rows="5" value={formData.message} onChange={handleChange} placeholder="Tell us about your inquiry..."></textarea>
                    </div>

                    <button type="submit" className="whatsapp-btn submit-btn" disabled={loading}>
                      <MessageCircle size={20} />
                      <span>{loading ? "Submitting..." : "Send via WhatsApp"}</span>
                    </button>
                  </form>
                </div>
              </div>

              {/* Right Column - Info */}
              <div className="info-column animate-item delay-2">
                <div className="info-card">
                  <h3><Clock size={20} style={{ marginRight: '10px' }} /> Working Hours</h3>
                  <ul className="hours-list">
                    {workingHours.map((item, index) => (
                      <li key={index}>
                        <span className="day">{item.day}</span>
                        <span className={`time ${item.time === "Closed" ? "closed" : ""}`}>{item.time}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="info-card">
                  <h3>Connect With Us</h3>
                  <div className="social-links">
                    {socialLinks.map((social, index) => (
                      <a key={index} href={social.href} className="social-btn" target="_blank" rel="noopener noreferrer">
                        <social.icon size={20} />
                      </a>
                    ))}
                  </div>
                </div>

                <div className="info-card emergency-card">
                  <div className="emergency-content">
                    <h4><AlertCircle size={20} style={{ marginRight: '10px' }} /> Urgent Inquiries?</h4>
                    <p>Call us directly for immediate assistance</p>
                    <a href={`tel:${contactPhone.replace(/\s+/g, "")}`} className="emergency-link">{contactPhone}</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Map Section */}
        <section className={`map-section ${mapVisible ? "animate-in" : ""}`} ref={mapRef}>
          <div className="container">
            <div className="map-wrapper animate-item delay-1">
              <iframe
                title="Zainussunna Academy Location"
                src={mapEmbedUrl}
                loading="lazy"
              ></iframe>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className={`faq-section ${faqVisible ? "animate-in" : ""}`} ref={faqRef}>
          <div className="container">
            <div className="section-header animate-item delay-1">
              <h2>Common Questions</h2>
            </div>

            <div className="faq-list animate-item delay-2">
              {faqs.map((faq, index) => (
                <div
                  key={index}
                  className={`faq-item ${activeFaq === index ? "active" : ""}`}
                  onClick={() => setActiveFaq(activeFaq === index ? null : index)}
                >
                  <div className="faq-question">
                    <h4>{faq.question}</h4>
                    <span className="faq-toggle">{activeFaq === index ? "−" : "+"}</span>
                  </div>
                  <div className="faq-answer">
                    <p>{faq.answer}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className={`section-cta ${ctaVisible ? "animate-in" : ""}`} ref={ctaRef}>
          <div className="container">
            <div className="cta-modern-box">
              <div className="cta-glow-orb"></div>
              <div className="cta-content">
                <span className="overline">Begin Your Journey</span>
                <h2>Ready to Start Your Journey?</h2>
                <p>Take the first step towards quality Islamic education.</p>
                <div className="cta-actions">
                  <button className="btn btn-primary" onClick={() => navigate("/admissions")}>
                    <span>Apply Now</span>
                    <ChevronRight size={20} />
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
      </main>

      <Footer />
    </>
  );
}

export default Contact;
