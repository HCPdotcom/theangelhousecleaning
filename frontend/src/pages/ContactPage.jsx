import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Clock,
  Send,
  Building2,
  Home,
  CheckCircle,
  Handshake,
  ArrowRight,
  Star
} from 'lucide-react';
import { companyInfo } from '../data/mock';
import { useSeo } from '../seo/useSeo';
import { toast } from 'sonner';

const API_BASE = `${process.env.REACT_APP_BACKEND_URL}/api`;

const emptyForm = {
  name: '',
  businessName: '',
  email: '',
  phone: '',
  city: '',
  preferredContact: '',
  serviceType: 'commercial',
  propertyType: '',
  squareFootage: '',
  frequency: '',
  message: '',
  isPartnerInquiry: false
};

const CONTACT_OPTIONS = [['call', 'Call'], ['text', 'Text'], ['email', 'Email']];

const ContactPreference = ({ value, onChange }) => (
  <div>
    <label className="block text-white font-medium mb-2">
      How would you like us to reach you? <span className="text-[#a0a0b0] font-normal text-sm">(optional)</span>
    </label>
    <div className="grid grid-cols-3 gap-3" role="radiogroup" data-testid="contact-preference-group">
      {CONTACT_OPTIONS.map(([val, label]) => (
        <button
          key={val}
          type="button"
          role="radio"
          aria-checked={value === val}
          onClick={() => onChange(value === val ? '' : val)}
          className={`p-3 rounded-lg border transition-colors ${
            value === val
              ? 'bg-[#66CC33] border-[#66CC33] text-[#0a0a1a]'
              : 'bg-transparent border-[#66CC33]/30 text-white hover:border-[#66CC33]'
          }`}
          data-testid={`contact-preference-${val}-btn`}
        >
          {label}
        </button>
      ))}
    </div>
  </div>
);

const ContactPage = () => {
  useSeo('/contact');
  const location = useLocation();
  const isPartner = new URLSearchParams(location.search).get('partner') === 'true';
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const pref = formData.preferredContact;
  const phoneRequired = isPartner || pref === 'call' || pref === 'text';
  const emailRequired = isPartner || pref === 'email';

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setFormData(prev => ({ ...prev, isPartnerInquiry: params.get('partner') === 'true' }));
    if (params.get('intent') === 'walkthrough') {
      setFormData(prev => ({
        ...prev,
        message: prev.message || 'I would like to schedule a walk-through of my facility.'
      }));
    }
  }, [location]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!isPartner && !formData.preferredContact && !formData.phone.trim() && !formData.email.trim()) {
      toast.error('Please provide a phone number or an email address so we can reach you.');
      return;
    }
    setIsSubmitting(true);

    try {
      const { data } = await axios.post(`${API_BASE}/contact`, formData, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 15000,
      });

      toast.success(data?.message || 'Thank you! We will contact you shortly.');
      setFormData({ ...emptyForm, isPartnerInquiry: isPartner });
    } catch (err) {
      const detail = err?.response?.data?.detail;
      const msg = Array.isArray(detail)
        ? detail.map((d) => String(d.msg).replace(/^Value error, /, '')).join(', ')
        : typeof detail === 'string'
          ? detail
          : 'Something went wrong sending your request. Please try again or call us directly.';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[50vh] flex items-center bg-[#0a0a1a]">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#191970] rounded-full opacity-20 blur-3xl" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 py-32 pt-40">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-[#66CC33]/20 border border-[#66CC33]/30 rounded-full px-4 py-2 mb-6">
              <Send size={16} className="text-[#66CC33]" />
              <span className="text-[#66CC33] text-sm font-medium">
                {isPartner ? 'Partner With Us' : 'Get in Touch'}
              </span>
            </div>
            
            <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-tight mb-6">
              {isPartner ? (
                <>Partner <span className="text-[#66CC33]">With Us</span></>
              ) : (
                <>Contact <span className="text-[#66CC33]">Us</span></>
              )}
            </h1>
            
            <p className="text-xl text-white/80 leading-relaxed">
              {isPartner 
                ? "Interested in partnering with The Angel House Cleaning? We're always looking for trusted cleaning companies to grow with."
                : "Ready to experience professional cleaning? Request a free quote or schedule a walk-through today."
              }
            </p>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-24 bg-[#12122a]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Contact Info */}
            <div className="lg:col-span-1">
              <h2 className="font-display text-2xl font-bold text-white mb-8">Get in Touch</h2>
              
              <div className="space-y-6">
                <a
                  href={`tel:${companyInfo.phone}`}
                  className="flex items-start gap-4 p-4 rounded-xl bg-[#0a0a1a] border border-[#66CC33]/20 hover:border-[#66CC33]/50 transition-colors group"
                >
                  <div className="w-12 h-12 rounded-lg bg-[#66CC33]/20 flex items-center justify-center flex-shrink-0">
                    <Phone className="text-[#66CC33]" size={24} />
                  </div>
                  <div>
                    <div className="text-white font-semibold mb-1">Phone</div>
                    <div className="text-[#66CC33] group-hover:underline">{companyInfo.phone}</div>
                  </div>
                </a>

                <a
                  href={`mailto:${companyInfo.email}`}
                  className="flex items-start gap-4 p-4 rounded-xl bg-[#0a0a1a] border border-[#66CC33]/20 hover:border-[#66CC33]/50 transition-colors group"
                >
                  <div className="w-12 h-12 rounded-lg bg-[#66CC33]/20 flex items-center justify-center flex-shrink-0">
                    <Mail className="text-[#66CC33]" size={24} />
                  </div>
                  <div>
                    <div className="text-white font-semibold mb-1">Email</div>
                    <div className="text-[#66CC33] group-hover:underline">{companyInfo.email}</div>
                  </div>
                </a>

                <div className="flex items-start gap-4 p-4 rounded-xl bg-[#0a0a1a] border border-[#66CC33]/20">
                  <div className="w-12 h-12 rounded-lg bg-[#66CC33]/20 flex items-center justify-center flex-shrink-0">
                    <MapPin className="text-[#66CC33]" size={24} />
                  </div>
                  <div>
                    <div className="text-white font-semibold mb-1">Corporate Office</div>
                    <div className="text-[#a0a0b0]">
                      {companyInfo.address.street}<br />
                      {companyInfo.address.city}, {companyInfo.address.state} {companyInfo.address.zip}
                    </div>
                    <div className="text-[#a0a0b0] text-xs mt-2" data-testid="contact-office-note">
                      Not a walk-in location — we clean at your home or business.
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 rounded-xl bg-[#0a0a1a] border border-[#66CC33]/20">
                  <div className="w-12 h-12 rounded-lg bg-[#66CC33]/20 flex items-center justify-center flex-shrink-0">
                    <Clock className="text-[#66CC33]" size={24} />
                  </div>
                  <div>
                    <div className="text-white font-semibold mb-1">Service Area</div>
                    <div className="text-[#a0a0b0]">{companyInfo.serviceArea}</div>
                  </div>
                </div>
              </div>

              {/* Partner Toggle */}
              {!isPartner && (
                <div className="mt-8 p-6 rounded-xl bg-[#191970] border border-[#66CC33]/30">
                  <div className="flex items-center gap-3 mb-3">
                    <Handshake className="text-[#66CC33]" size={24} />
                    <span className="text-white font-semibold">Cleaning Company?</span>
                  </div>
                  <p className="text-white/70 text-sm mb-4">
                    Interested in partnering with us? We're expanding our network.
                  </p>
                  <Link
                    to="/contact?partner=true"
                    className="text-[#66CC33] font-medium flex items-center gap-2 hover:gap-3 transition-all text-sm"
                    data-testid="contact-become-partner-link"
                  >
                    Become a Partner <ArrowRight size={16} />
                  </Link>
                </div>
              )}
              {isPartner && (
                <Link
                  to="/contact"
                  className="mt-8 inline-flex items-center gap-2 text-[#66CC33] font-medium text-sm hover:underline"
                  data-testid="contact-back-to-quote-link"
                >
                  Looking for cleaning service? Request a quote instead <ArrowRight size={16} />
                </Link>
              )}
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              <div className="card-dark p-8 md:p-10">
                <h2 className="font-display text-2xl font-bold text-white mb-2" data-testid="contact-form-heading">
                  {isPartner ? 'Partnership Inquiry' : 'Request a Quote'}
                </h2>
                <p className="text-[#a0a0b0] mb-8">
                  {isPartner 
                    ? "Tell us about your cleaning company and how we can work together."
                    : "Fill out the form below and we'll get back to you within 24 hours."
                  }
                </p>

                <form onSubmit={handleSubmit} className="space-y-6" data-testid="contact-form" data-form-mode={isPartner ? 'partner' : 'quote'}>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-white font-medium mb-2">Your Name *</label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        className="input-dark w-full"
                        placeholder="John Smith"
                        data-testid="contact-name-input"
                      />
                    </div>
                    <div>
                      <label className="block text-white font-medium mb-2">Service Type *</label>
                      <div className="grid grid-cols-2 gap-3">
                        {[['commercial', 'Commercial', Building2], ['residential', 'Residential', Home]].map(([val, label, Icon]) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, serviceType: val }))}
                            className={`flex items-center justify-center gap-2 p-3 rounded-lg border transition-all ${
                              formData.serviceType === val
                                ? 'bg-[#66CC33] border-[#66CC33] text-[#0a0a1a]'
                                : 'bg-transparent border-[#66CC33]/30 text-white hover:border-[#66CC33]'
                            }`}
                            data-testid={`contact-service-${val}-btn`}
                          >
                            <Icon size={18} className="flex-shrink-0" />
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {!isPartner && (
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-white font-medium mb-2">City where cleaning is needed *</label>
                        <input
                          type="text"
                          name="city"
                          value={formData.city}
                          onChange={handleChange}
                          required
                          maxLength={80}
                          className="input-dark w-full"
                          placeholder="e.g. Frisco"
                          data-testid="contact-city-input"
                        />
                      </div>
                      <ContactPreference
                        value={formData.preferredContact}
                        onChange={(v) => setFormData(prev => ({ ...prev, preferredContact: v }))}
                      />
                    </div>
                  )}

                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-white font-medium mb-2">
                        Phone {phoneRequired ? '*' : <span className="text-[#a0a0b0] font-normal text-sm">(phone or email required)</span>}
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        required={phoneRequired}
                        className="input-dark w-full"
                        placeholder="(972) 555-1234"
                        data-testid="contact-phone-input"
                      />
                    </div>
                    <div>
                      <label className="block text-white font-medium mb-2">
                        Email {emailRequired ? '*' : <span className="text-[#a0a0b0] font-normal text-sm">(phone or email required)</span>}
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required={emailRequired}
                        className="input-dark w-full"
                        placeholder="john@example.com"
                        data-testid="contact-email-input"
                      />
                    </div>
                  </div>

                  {formData.serviceType === 'commercial' && (
                    <div>
                      <label className="block text-white font-medium mb-2">
                        Business Name {isPartner ? '*' : <span className="text-[#a0a0b0] font-normal text-sm">(optional)</span>}
                      </label>
                      <input
                        type="text"
                        name="businessName"
                        value={formData.businessName}
                        onChange={handleChange}
                        required={isPartner}
                        className="input-dark w-full"
                        placeholder="Acme Professional Group"
                        data-testid="contact-business-name-input"
                      />
                    </div>
                  )}

                  {!isPartner && (
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-white font-medium mb-2">Property Type</label>
                        <select
                          name="propertyType"
                          value={formData.propertyType}
                          onChange={handleChange}
                          className="input-dark w-full"
                          data-testid="contact-property-type-select"
                        >
                          <option value="">Select property type</option>
                          {formData.serviceType === 'commercial' ? (
                            <>
                              <option value="office">Office Building</option>
                              <option value="medical">Medical / Dental Office</option>
                              <option value="retail">Retail Space</option>
                              <option value="educational">Educational Facility</option>
                              <option value="government">Government / Municipal</option>
                              <option value="warehouse">Small Warehouse</option>
                              <option value="professional">Professional Building</option>
                              <option value="other">Other Commercial</option>
                            </>
                          ) : (
                            <>
                              <option value="house">Single Family Home</option>
                              <option value="apartment">Apartment</option>
                              <option value="condo">Condo</option>
                              <option value="townhouse">Townhouse</option>
                            </>
                          )}
                        </select>
                      </div>
                      <div>
                        <label className="block text-white font-medium mb-2">Cleaning Frequency</label>
                        <select
                          name="frequency"
                          value={formData.frequency}
                          onChange={handleChange}
                          className="input-dark w-full"
                          data-testid="contact-frequency-select"
                        >
                          <option value="">Select frequency</option>
                          <option value="one-time">One-Time Cleaning</option>
                          <option value="weekly">Weekly</option>
                          <option value="bi-weekly">Bi-Weekly</option>
                          <option value="monthly">Monthly</option>
                          <option value="custom">Custom Schedule</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {!isPartner && formData.serviceType === 'commercial' && (
                    <div>
                      <label className="block text-white font-medium mb-2">
                        Approx. Square Footage <span className="text-[#a0a0b0] font-normal text-sm">(optional)</span>
                      </label>
                      <select
                        name="squareFootage"
                        value={formData.squareFootage}
                        onChange={handleChange}
                        className="input-dark w-full"
                        data-testid="contact-square-footage-select"
                      >
                        <option value="">Select a range</option>
                        <option value="under-2500">Under 2,500 sq ft</option>
                        <option value="2500-5000">2,500 – 5,000 sq ft</option>
                        <option value="5000-10000">5,000 – 10,000 sq ft</option>
                        <option value="10000-25000">10,000 – 25,000 sq ft</option>
                        <option value="25000-plus">25,000+ sq ft</option>
                        <option value="not-sure">Not sure yet</option>
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-white font-medium mb-2">
                      {isPartner ? 'Tell us about your company *' : 'Additional Details'}
                    </label>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required={isPartner}
                      rows={5}
                      className="input-dark w-full resize-none"
                      placeholder={isPartner 
                        ? "Tell us about your cleaning company, services, service area, and how you'd like to partner..."
                        : "Tell us more about your cleaning needs, special requirements, or any questions..."
                      }
                      data-testid="contact-message-input"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-primary w-full py-4 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    data-testid="contact-submit-btn"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Sending...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        {isPartner ? 'Submit Partnership Inquiry' : 'Request Quote'}
                        <Send size={20} />
                      </span>
                    )}
                  </button>

                  <p className="text-[#a0a0b0] text-sm text-center">
                    <CheckCircle className="inline mr-2 text-[#66CC33]" size={16} />
                    We typically respond within 24 hours
                  </p>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Share Your Experience CTA — for existing clients */}
      <section className="py-16 bg-[#12122a] border-t border-[#66CC33]/10" data-testid="contact-feedback-cta">
        <div className="max-w-5xl mx-auto px-6 lg:px-8">
          <div className="card-dark p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#66CC33]/15 flex items-center justify-center flex-shrink-0">
                <Star className="text-[#66CC33] fill-[#66CC33]" size={24} />
              </div>
              <div>
                <h3 className="text-white font-display text-2xl font-bold mb-2">Already a client?</h3>
                <p className="text-[#a0a0b0] leading-relaxed">
                  We'd love to hear how we're doing. Your feedback helps us serve you better.
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link to="/feedback?type=commercial" className="btn-secondary text-sm py-3 px-5" data-testid="contact-feedback-commercial-btn">
                <Building2 size={16} /> Commercial Feedback
              </Link>
              <Link to="/feedback?type=residential" className="btn-secondary text-sm py-3 px-5" data-testid="contact-feedback-residential-btn">
                <Home size={16} /> Residential Feedback
              </Link>
              <Link to="/feedback" className="btn-primary text-sm py-3 px-5" data-testid="contact-share-experience-btn">
                Share Your Experience
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Service Area */}
      <section className="py-16 bg-[#0a0a1a]" data-testid="contact-service-area">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 text-center">
          <h2 className="font-display text-3xl font-bold text-white mb-4">Serving Dallas, North Dallas &amp; Surrounding Communities</h2>
          <p className="text-[#a0a0b0] max-w-2xl mx-auto">
            Headquartered in Plano with dedicated North Dallas coverage across Celina, Prosper, Frisco, and McKinney. Contact us to confirm service for your location.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            {['Celina', 'Prosper', 'Frisco', 'McKinney', 'Plano', 'Allen', 'Richardson', 'Carrollton', 'Dallas'].map((city) => (
              <span
                key={city}
                className="bg-[#191970] text-white px-4 py-2 rounded-full text-sm border border-[#66CC33]/20"
                data-testid={`contact-city-${city.toLowerCase()}`}
              >
                {city}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
