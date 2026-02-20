import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  Loader2,
  Instagram,
  Facebook,
  Twitter,
} from 'lucide-react';
import { toast } from 'sonner';
import { useSettings } from '../contexts/SettingsContext';
import { sendContactEmail } from '../lib/emailService';
import { Navigation } from '../components/Navigation';
import { Footer } from '../components/Footer';
import SEO from '../components/SEO';
import { sanitizeText, sanitizeEmail } from '../lib/sanitize';
import { fadeInUp } from '../lib/animations';
import PageHero from '../components/PageHero';

interface FormData {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export default function ContactPage() {
  const { t, settings, dir } = useSettings();

  const [form, setForm] = useState<FormData>({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  function validate(): FormErrors {
    const errs: FormErrors = {};
    if (!form.name.trim()) {
      errs.name = t('Name is required', 'الاسم مطلوب', 'Le nom est requis');
    }
    if (!form.email.trim()) {
      errs.email = t('Email is required', 'البريد الإلكتروني مطلوب', 'L\'email est requis');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errs.email = t('Please enter a valid email', 'يرجى إدخال بريد إلكتروني صالح', 'Veuillez entrer un email valide');
    }
    if (!form.subject.trim()) {
      errs.subject = t('Subject is required', 'الموضوع مطلوب', 'Le sujet est requis');
    }
    if (!form.message.trim()) {
      errs.message = t('Message is required', 'الرسالة مطلوبة', 'Le message est requis');
    } else if (form.message.trim().length < 10) {
      errs.message = t('Message must be at least 10 characters', 'يجب أن تكون الرسالة 10 أحرف على الأقل', 'Le message doit contenir au moins 10 caractères');
    }
    return errs;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      const result = await sendContactEmail({
        name: sanitizeText(form.name),
        email: sanitizeEmail(form.email),
        phone: sanitizeText(form.phone),
        subject: sanitizeText(form.subject),
        message: sanitizeText(form.message),
      });

      if (result.success) {
        toast.success(t('Message sent successfully!', 'تم إرسال الرسالة بنجاح!', 'Message envoyé avec succès !'));
        setForm({ name: '', email: '', phone: '', subject: '', message: '' });
      } else {
        toast.error(t('Failed to send message. Please try again.', 'فشل إرسال الرسالة. حاول مرة أخرى.', 'Échec de l\'envoi du message. Veuillez réessayer.'));
      }
    } catch {
      toast.error(t('An error occurred. Please try again.', 'حدث خطأ. حاول مرة أخرى.', 'Une erreur est survenue. Veuillez réessayer.'));
    } finally {
      setSubmitting(false);
    }
  }

  function handleChange(field: keyof FormData, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  const contactCards = [
    {
      icon: Phone,
      label: t('Phone', 'الهاتف', 'Téléphone'),
      value: String(settings.contact_phone || '+212 5XX-XXXXXX'),
      href: `tel:${settings.contact_phone || ''}`,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      icon: Mail,
      label: t('Email', 'البريد الإلكتروني', 'Email'),
      value: String(settings.contact_email || 'contact@tamazirtino.com'),
      href: `mailto:${settings.contact_email || 'contact@tamazirtino.com'}`,
      color: 'bg-orange-50 text-[#FF5533]',
    },
    {
      icon: MapPin,
      label: t('Address', 'العنوان', 'Adresse'),
      value: String(settings.address || 'Marrakech, Morocco'),
      href: undefined,
      color: 'bg-green-50 text-green-600',
    },
  ];

  const socialLinks = [
    {
      icon: Instagram,
      label: 'Instagram',
      url: String(settings.instagram_url || '#'),
      color: 'hover:bg-pink-50 hover:text-pink-600',
    },
    {
      icon: Facebook,
      label: 'Facebook',
      url: String(settings.facebook_url || '#'),
      color: 'hover:bg-blue-50 hover:text-blue-600',
    },
    {
      icon: Twitter,
      label: 'Twitter',
      url: String(settings.twitter_url || '#'),
      color: 'hover:bg-sky-50 hover:text-sky-500',
    },
  ];

  return (
    <div className="min-h-screen bg-white flex flex-col" dir={dir}>
      <Navigation />
      <SEO title="Contact Us | Tamazirtino" description="Get in touch with Tamazirtino for tour bookings, questions, or support." />
      <main className="flex-1 w-full">
        {/* ═══════════ Professional Hero Header ═══════════ */}
        <PageHero
          title={t('Contact Us', 'اتصل بنا', 'Contactez-nous')}
          subtitle={t('Have questions or ready to plan your Moroccan adventure? We\'d love to hear from you.', 'هل لديك أسئلة أو مستعد لتخطيط مغامرتك المغربية؟ يسعدنا التواصل معك.', 'Vous avez des questions ou êtes prêt à planifier votre aventure marocaine ? Nous serions ravis de vous entendre.')}
          breadcrumbs={[{ label: t('Contact', 'اتصل بنا', 'Contact') }]}
          waveFill="#ffffff"
          floatingIcons={[
            {
              icon: <Mail className="w-16 h-16 sm:w-20 sm:h-20" />,
              className: 'absolute top-8 end-[12%] text-white/10',
              animate: { y: [0, -12, 0], rotate: [0, 8, 0] },
              transition: { duration: 4, repeat: Infinity, ease: 'easeInOut' },
            },
            {
              icon: <Phone className="w-14 h-14 sm:w-16 sm:h-16" />,
              className: 'absolute bottom-12 start-[8%] text-white/10',
              animate: { y: [0, 10, 0], rotate: [0, -6, 0] },
              transition: { duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 },
            },
          ]}
        />

        {/* Contact Info Cards */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-20 mb-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {contactCards.map((card, i) => (
              <motion.div
                key={card.label}
                custom={i}
                variants={fadeInUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                {card.href ? (
                  <a href={card.href} className="block">
                    <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-center">
                      <div className={`w-14 h-14 rounded-xl ${card.color} flex items-center justify-center mx-auto mb-4`}>
                        <card.icon className="w-6 h-6" />
                      </div>
                      <h3 className="font-semibold text-gray-900 mb-1">{card.label}</h3>
                      <p className="text-gray-600 text-sm">{card.value}</p>
                    </div>
                  </a>
                ) : (
                  <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-center">
                    <div className={`w-14 h-14 rounded-xl ${card.color} flex items-center justify-center mx-auto mb-4`}>
                      <card.icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-1">{card.label}</h3>
                    <p className="text-gray-600 text-sm">{card.value}</p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </section>

        {/* Contact Form + Map */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Form */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                {t('Send us a message', 'أرسل لنا رسالة', 'Envoyez-nous un message')}
              </h2>
              <p className="text-gray-500 mb-8">
                {t('Fill out the form below and we\'ll get back to you within 24 hours.', 'املأ النموذج أدناه وسنرد عليك خلال 24 ساعة.', 'Remplissez le formulaire ci-dessous et nous vous répondrons dans les 24 heures.')}
              </p>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      {t('Full Name', 'الاسم الكامل', 'Nom complet')} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      className={`w-full px-4 py-3 rounded-xl border ${errors.name ? 'border-red-400 focus:ring-red-300' : 'border-gray-200 focus:ring-[#FF5533]/20'} focus:outline-none focus:ring-2 focus:border-transparent transition-all bg-gray-50 focus:bg-white`}
                      placeholder={t('Your name', 'اسمك', 'Votre nom')}
                    />
                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      {t('Email', 'البريد الإلكتروني', 'Email')} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      className={`w-full px-4 py-3 rounded-xl border ${errors.email ? 'border-red-400 focus:ring-red-300' : 'border-gray-200 focus:ring-[#FF5533]/20'} focus:outline-none focus:ring-2 focus:border-transparent transition-all bg-gray-50 focus:bg-white`}
                      placeholder={t('your@email.com', 'بريدك@الإلكتروني.com', 'votre@email.com')}
                    />
                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Phone */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      {t('Phone (optional)', 'الهاتف (اختياري)', 'Téléphone (facultatif)')}
                    </label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#FF5533]/20 focus:border-transparent transition-all bg-gray-50 focus:bg-white"
                      placeholder={t('+212 XXXXXXXXX', '+212 XXXXXXXXX')}
                    />
                  </div>

                  {/* Subject */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      {t('Subject', 'الموضوع', 'Sujet')} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={form.subject}
                      onChange={(e) => handleChange('subject', e.target.value)}
                      className={`w-full px-4 py-3 rounded-xl border ${errors.subject ? 'border-red-400 focus:ring-red-300' : 'border-gray-200 focus:ring-[#FF5533]/20'} focus:outline-none focus:ring-2 focus:border-transparent transition-all bg-gray-50 focus:bg-white`}
                      placeholder={t('How can we help?', 'كيف يمكننا المساعدة؟', 'Comment pouvons-nous vous aider ?')}
                    />
                    {errors.subject && <p className="text-red-500 text-xs mt-1">{errors.subject}</p>}
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    {t('Message', 'الرسالة', 'Message')} <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={5}
                    value={form.message}
                    onChange={(e) => handleChange('message', e.target.value)}
                    className={`w-full px-4 py-3 rounded-xl border ${errors.message ? 'border-red-400 focus:ring-red-300' : 'border-gray-200 focus:ring-[#FF5533]/20'} focus:outline-none focus:ring-2 focus:border-transparent transition-all bg-gray-50 focus:bg-white resize-none`}
                    placeholder={t('Tell us about your travel plans or questions...', 'أخبرنا عن خطط سفرك أو أسئلتك...', 'Parlez-nous de vos projets de voyage ou de vos questions...')}
                  />
                  {errors.message && <p className="text-red-500 text-xs mt-1">{errors.message}</p>}
                </div>

                {/* Submit */}
                <motion.button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-8 py-3.5 bg-[#FF5533] hover:bg-[#E6442A] text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                  whileHover={{ scale: submitting ? 1 : 1.02 }}
                  whileTap={{ scale: submitting ? 1 : 0.98 }}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      {t('Sending...', 'جاري الإرسال...', 'Envoi en cours...')}
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      {t('Send Message', 'إرسال الرسالة', 'Envoyer le message')}
                    </>
                  )}
                </motion.button>
              </form>
            </motion.div>

            {/* Map Placeholder */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="flex flex-col gap-6"
            >
              <div className="flex-1 min-h-[300px] rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                <iframe
                  title="Tamazirtino Location"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d108703.09846188!2d-8.0773!3d31.6295!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xdafee8d96179e51%3A0x5950b6534f87aee8!2sMarrakech%2C%20Morocco!5e0!3m2!1sen!2sma!4v1700000000000!5m2!1sen!2sma"
                  className="w-full h-full min-h-[300px]"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              {/* Working Hours */}
              <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#FF5533]/10 flex items-center justify-center">
                    <Clock className="w-5 h-5 text-[#FF5533]" />
                  </div>
                  <h3 className="font-semibold text-gray-900">
                    {t('Working Hours', 'ساعات العمل', 'Heures d\'ouverture')}
                  </h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>{t('Monday - Sunday', 'الإثنين - الأحد', 'Lundi - Dimanche')}</span>
                    <span className="font-medium text-gray-900">
                      {(settings.open_time as string) || '8:00'} - {(settings.close_time as string) || '20:00'}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Social Media Links */}
        <section className="bg-gray-50 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.h2
              className="text-2xl font-bold text-gray-900 mb-2"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              {t('Follow Us', 'تابعنا', 'Suivez-nous')}
            </motion.h2>
            <motion.p
              className="text-gray-500 mb-8"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              {t('Stay connected for the latest updates and travel inspiration.', 'ابق على تواصل لآخر التحديثات وإلهام السفر.', 'Restez connecté pour les dernières mises à jour et l\'inspiration voyage.')}
            </motion.p>
            <div className="flex items-center justify-center gap-4">
              {socialLinks.map((social, i) => (
                <motion.a
                  key={social.label}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className={`w-14 h-14 rounded-2xl bg-white border border-gray-200 flex items-center justify-center text-gray-500 transition-all duration-300 shadow-sm ${social.color}`}
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ scale: 1.1, y: -4 }}
                >
                  <social.icon className="w-6 h-6" />
                </motion.a>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
