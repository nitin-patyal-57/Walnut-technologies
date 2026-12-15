import { useRef, useState, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  FiMapPin, FiMail, FiPhone, FiSend, FiCheck,
  FiArrowRight, FiHome, FiServer, FiHeadphones,
  FiShield, FiUsers, FiMessageCircle, FiAlertCircle
} from 'react-icons/fi';
import { brand } from '../data/content';
import SEO from '../components/SEO';
import { useLanguage } from '../context/LanguageContext';
import { sendContactEmail } from '../utils/sendEmail';
import Picture from '../components/Picture';
import { trackEvent } from '../lib/analytics';
import { isSectionVisible } from '../lib/sections';

export default function ContactPage() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const { t } = useLanguage();
  const [form, setForm] = useState({ name: '', company: '', email: '', phone: '', subject: '', message: '', privacy: false, website: '' });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const timeoutRef = useRef(null);
  const formTimeRef = useRef(Date.now());

  useEffect(() => {
    formTimeRef.current = Date.now();
    return () => { if (timeoutRef.current) clearTimeout(timeoutRef.current); };
  }, []);

  // Contact details come from the admin panel (Company Details > brand):
  // name/location/phone/email. Edit there and Publish — nothing here needs
  // changing. The map embed uses the same address via a plain ?q= URL.
  const mapsLink = `https://www.google.com/maps?q=${encodeURIComponent(brand.location)}`;
  const telHref = `tel:${(brand.phone || '').replace(/[^+\d]/g, '')}`;
  const contactCards = [
    {
      icon: FiHome,
      title: t('contact.headOffice'),
      lines: [brand.fullName || brand.name, brand.location],
      link: mapsLink,
      linkText: t('contact.getDirections'),
    },
    {
      icon: FiServer,
      title: t('contact.manufacturing'),
      lines: ['150,000+ Sq. Ft. Facility', brand.location],
      link: mapsLink,
      linkText: t('contact.getDirections'),
    },
    {
      icon: FiMail,
      title: t('contact.emailUs'),
      link: `mailto:${brand.email}`,
      linkText: brand.email,
    },
    {
      icon: FiPhone,
      title: t('contact.callUs'),
      link: telHref,
      linkText: brand.phone,
    },
  ];

  const whyConnect = [
    { icon: FiMessageCircle, title: t('contact.productInquiries'), desc: t('contact.productInquiriesDesc') },
    { icon: FiUsers, title: t('contact.partnerships'), desc: t('contact.partnershipsDesc') },
    { icon: FiHeadphones, title: t('contact.careersTitle'), desc: t('contact.careersDesc') },
    { icon: FiShield, title: t('contact.techSupport'), desc: t('contact.techSupportDesc') },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError('');
    try {
      await sendContactEmail({ ...form, formTime: formTimeRef.current.toString() });
      setSubmitted(true);
      trackEvent('contact_form_submit', { form_location: 'contact_page' });
      timeoutRef.current = setTimeout(() => {
        setSubmitted(false);
        setForm({ name: '', company: '', email: '', phone: '', subject: '', message: '', privacy: false, website: '' });
        formTimeRef.current = Date.now();
      }, 4000);
    } catch (error) {
      setSubmitError(error.message || 'Failed to send message. Please try again or contact us directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const show = (name) => isSectionVisible('contact', name);
  const showHero = show('hero');
  const showInfo = show('info');
  const showForm = show('form');

  return (
    <div className="min-h-screen bg-white">
      <SEO
        title="Contact Us"
        description="Get in touch with Walnut Technologies in Mohali, Punjab, India for OEM/ODM manufacturing, medical devices, payment systems and custom electronics."
        path="/contact"
        keywords="contact Walnut Technologies, electronics manufacturer contact, OEM inquiry, medical device manufacturer India"
      />
      {/* Hero Section */}
      {showHero && (
      <section className="relative overflow-hidden bg-slate-50">
        <div ref={ref} className="mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-12 lg:pt-24 lg:pb-16">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Left - Content */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-block text-sm font-semibold text-blue-600 tracking-wider uppercase mb-4">
                {t('nav.contact')}
              </span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold font-display text-slate-900 leading-tight mb-6">
                {t('contact.title')}
              </h1>
              <p className="text-base text-slate-500 leading-relaxed mb-8 max-w-lg">
                {t('contact.subtitle')}
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href={telHref}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
                >
                  <FiPhone className="w-4 h-4" />
                  {t('contact.callUs')}
                </a>
                <a
                  href={`mailto:${brand.email}`}
                  className="inline-flex items-center gap-2 px-5 py-3 border border-slate-300 text-slate-700 text-sm font-semibold rounded-xl hover:border-slate-400 hover:bg-white transition-all"
                >
                  <FiMail className="w-4 h-4" />
                  {t('contact.emailUs')}
                </a>
              </div>
            </motion.div>

            {/* Right - Building Image + Expert Card */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-slate-50">
                <Picture sizes="100vw" loading="lazy" decoding="async"
                  src="/images/backgrounds/contactbackground.webp"
                  alt="Walnut Technologies Manufacturing Facility"
                  className="w-full h-[300px] lg:h-[380px] object-cover object-center"
                />
              </div>
              {/* Expert Card */}
              <div className="absolute -bottom-6 right-4 lg:right-8 bg-white rounded-xl shadow-xl p-4 flex items-center gap-3 border border-slate-100">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <FiHeadphones className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{t('contact.talkExpert')}</p>
                  <p className="text-blue-600 font-bold">+91 77194 63719</p>
                  <p className="text-xs text-slate-500">{t('contact.monSat')}</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
      )}

      {/* Contact Info Cards */}
      {showInfo && (
      <section className={`bg-white ${showHero ? 'py-12' : 'pt-24 pb-12'}`}>
        <div className="mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {contactCards.map((card, index) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.1 + index * 0.1 }}
                  className="text-center p-6 rounded-xl border border-slate-200 hover:border-blue-200 hover:shadow-lg transition-all duration-300"
                >
                  <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mb-2">{card.title}</h3>
                  {card.lines && (
                    <div className="space-y-0.5 mb-3">
                      {card.lines.map((line, i) => (
                        <p key={i} className="text-xs text-slate-500">{line}</p>
                      ))}
                    </div>
                  )}
                  {card.link && (
                    <a
                      href={card.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                    >
                      {card.linkText || card.lines[0]}
                      <FiArrowRight className="w-3 h-3" />
                    </a>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
      )}

      {/* Form + Map Section */}
      {showForm && (
      <section className={`bg-slate-50 ${showHero || showInfo ? 'py-12' : 'pt-24 pb-12'}`}>
        <div className="mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-2"
            >
              <h2 className="text-2xl font-bold font-display text-slate-900 mb-2">{t('contact.sendMessage')}</h2>
              <p className="text-sm text-slate-500 mb-6">{t('contact.formSubtitle')}</p>

              {!submitted ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-medium text-slate-600 mb-1.5">{t('contact.fullName')} *</label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({...form, name: e.target.value})}
                        className="w-full px-4 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                        placeholder={t('contact.fullName')}
                        maxLength={100}
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-company" className="block text-xs font-medium text-slate-600 mb-1.5">{t('contact.companyName')}</label>
                      <input
                        id="contact-company"
                        type="text"
                        value={form.company}
                        onChange={(e) => setForm({...form, company: e.target.value})}
                        className="w-full px-4 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                        placeholder={t('contact.companyName')}
                        maxLength={100}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-medium text-slate-600 mb-1.5">{t('contact.emailAddress')} *</label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({...form, email: e.target.value})}
                        className="w-full px-4 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                        placeholder="you@company.com"
                        maxLength={254}
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-phone" className="block text-xs font-medium text-slate-600 mb-1.5">{t('contact.phoneNumber')}</label>
                      <input
                        id="contact-phone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({...form, phone: e.target.value})}
                        className="w-full px-4 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                        placeholder="+91 98765 43210"
                        maxLength={20}
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="contact-subject" className="block text-xs font-medium text-slate-600 mb-1.5">{t('contact.subject')} *</label>
                    <select
                      id="contact-subject"
                      required
                      value={form.subject}
                      onChange={(e) => setForm({...form, subject: e.target.value})}
                      className="w-full px-4 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                    >
                      <option value="">{t('contact.selectSubject')}</option>
                      <option value="product">{t('contact.productInquiry')}</option>
                      <option value="partnership">{t('contact.partnership')}</option>
                      <option value="support">{t('contact.technicalSupport')}</option>
                      <option value="careers">{t('contact.careers')}</option>
                      <option value="other">{t('contact.other')}</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-medium text-slate-600 mb-1.5">{t('contact.message')} *</label>
                    <textarea
                      id="contact-message"
                      required
                      rows={5}
                      value={form.message}
                      onChange={(e) => setForm({...form, message: e.target.value})}
                      className="w-full px-4 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all resize-none"
                      placeholder={t('contact.messagePlaceholder')}
                      maxLength={1000}
                    />
                  </div>
                  <div className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      required
                      id="contact-privacy"
                      checked={form.privacy}
                      onChange={(e) => setForm({...form, privacy: e.target.checked})}
                      className="mt-1 w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                    />
                    <label htmlFor="contact-privacy" className="text-xs text-slate-500">
                      {t('contact.agreeTo')}{' '}
                      <Link to="/privacy" className="text-blue-600 hover:underline">{t('contact.privacyPolicy')}</Link>
                      {' '}{t('contact.and')}{' '}
                      <Link to="/terms" className="text-blue-600 hover:underline">{t('contact.terms')}</Link>.
                    </label>
                  </div>
                  {/* Honeypot - hidden from humans, bots will fill this */}
                  <div className="absolute opacity-0 pointer-events-none h-0 overflow-hidden" aria-hidden="true">
                    <label htmlFor="contact-website">Leave this empty</label>
                    <input
                      id="contact-website"
                      type="text"
                      name="website"
                      tabIndex="-1"
                      autoComplete="off"
                      value={form.website}
                      onChange={(e) => setForm({...form, website: e.target.value})}
                    />
                  </div>
                  {submitError && (
                    <div role="alert" className="flex items-start gap-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5">
                      <FiAlertCircle className="w-4 h-4 shrink-0 mt-px" />
                      <span>{submitError}</span>
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        {t('contact.send')}
                        <FiArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  role="status"
                  className="text-center py-16 bg-white rounded-2xl border border-slate-200"
                >
                  <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mx-auto mb-4">
                    <FiCheck className="w-8 h-8" />
                  </div>
                  <h4 className="text-lg font-bold text-slate-900 mb-2">{t('contact.sent')}</h4>
                  <p className="text-sm text-slate-500">{t('contact.sentDesc')}</p>
                </motion.div>
              )}
            </motion.div>

            {/* Right Sidebar */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="space-y-6"
            >
              {/* Map */}
              <div className="rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                <iframe
                  title="Walnut Technologies Location"
                  src={`https://www.google.com/maps?q=${encodeURIComponent(brand.location)}&output=embed`}
                  width="100%"
                  height="250"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full"
                />
              </div>

              {/* Why Connect */}
              <div className="bg-white rounded-xl border border-slate-200 p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-4">{t('contact.whyConnect')}</h3>
                <div className="space-y-4">
                  {whyConnect.map((item, index) => {
                    const Icon = item.icon;
                    return (
                      <div key={index} className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                          <p className="text-xs text-slate-500">{item.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
      )}

    </div>
  );
}
