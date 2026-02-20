import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAuth } from '../../lib/adminAuth';
import { Eye, EyeOff, Loader2, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useSettings } from '../../contexts/SettingsContext';

const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

/* ── Decorative SVG shapes for the left panel ── */
function DecorativeShapes() {
  return (
    <svg
      className="absolute inset-0 w-full h-full"
      viewBox="0 0 600 900"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
    >
      {/* Large circle top-left */}
      <circle cx="80" cy="100" r="160" fill="#FF5533" opacity="0.18" />
      {/* Medium circle bottom-right */}
      <circle cx="520" cy="780" r="120" fill="#FF5533" opacity="0.14" />
      {/* Small accent circles */}
      <circle cx="480" cy="140" r="8" fill="#FF5533" opacity="0.5" />
      <circle cx="510" cy="180" r="5" fill="#FF5533" opacity="0.35" />
      <circle cx="120" cy="700" r="6" fill="#FF5533" opacity="0.4" />
      <circle cx="90" cy="740" r="4" fill="#FF5533" opacity="0.3" />
      {/* Dot clusters top-right */}
      <circle cx="440" cy="80" r="3" fill="#FF5533" opacity="0.3" />
      <circle cx="455" cy="95" r="3" fill="#FF5533" opacity="0.25" />
      <circle cx="470" cy="80" r="3" fill="#FF5533" opacity="0.3" />
      <circle cx="455" cy="65" r="3" fill="#FF5533" opacity="0.2" />
      {/* Shooting star / meteor lines */}
      <line x1="350" y1="200" x2="420" y2="170" stroke="#FF5533" strokeWidth="2" opacity="0.2" strokeLinecap="round" />
      <circle cx="420" cy="170" r="3" fill="#FF5533" opacity="0.35" />
      <line x1="150" y1="600" x2="210" y2="570" stroke="#FF5533" strokeWidth="2" opacity="0.15" strokeLinecap="round" />
      <circle cx="210" cy="570" r="3" fill="#FF5533" opacity="0.3" />
      {/* Curved arc */}
      <path d="M 50 450 Q 300 380 550 450" stroke="#FF5533" strokeWidth="1.5" opacity="0.08" fill="none" />
      {/* Ring */}
      <circle cx="480" cy="500" r="30" stroke="#FF5533" strokeWidth="2" opacity="0.12" fill="none" />
      {/* Small filled dots scattered */}
      <circle cx="300" cy="150" r="4" fill="#FF5533" opacity="0.2" />
      <circle cx="200" cy="300" r="3" fill="#FF5533" opacity="0.15" />
      <circle cx="400" cy="650" r="4" fill="#FF5533" opacity="0.2" />
      <circle cx="100" cy="500" r="3" fill="#FF5533" opacity="0.18" />
      {/* Larger soft glow circle behind center content */}
      <circle cx="300" cy="420" r="180" fill="#FF5533" opacity="0.05" />
    </svg>
  );
}

export default function AdminLogin() {
  const navigate = useNavigate();
  const { t } = useSettings();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) { setError(t('Email is required', 'البريد الإلكتروني مطلوب', 'L\'e-mail est requis')); return; }
    if (!isValidEmail(email)) { setError(t('Please enter a valid email address', 'يرجى إدخال بريد إلكتروني صالح', 'Veuillez entrer une adresse e-mail valide')); return; }
    if (!password) { setError(t('Password is required', 'كلمة المرور مطلوبة', 'Le mot de passe est requis')); return; }
    if (password.length < 6) { setError(t('Password must be at least 6 characters', 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل', 'Le mot de passe doit contenir au moins 6 caract\u00e8res')); return; }

    setLoading(true);
    try {
      const result = await adminAuth.login(email, password);
      setLoading(false);

      if (result.success) {
        setSuccess(true);
        setTimeout(() => navigate('/admin', { replace: true }), 1200);
      } else {
        setError(result.message || t('Invalid credentials. Please try again.', 'بيانات غير صالحة. يرجى المحاولة مرة أخرى.', 'Identifiants invalides. Veuillez r\u00e9essayer.'));
      }
    } catch (err: unknown) {
      setLoading(false);
      console.error('Login submit error:', err);
      setError(t('Connection error. Please try again.', 'خطأ في الاتصال. يرجى المحاولة مرة أخرى.', 'Erreur de connexion. Veuillez r\u00e9essayer.'));
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">

      {/* ══════════ LEFT PANEL — Warm Peachy + Decorative Shapes ══════════ */}
      <div className="hidden lg:flex lg:w-[52%] relative items-center justify-center overflow-hidden min-h-screen"
        style={{ background: 'linear-gradient(160deg, #FFF0E6 0%, #FFE4D6 40%, #FFD8C4 100%)' }}
      >
        <DecorativeShapes />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="relative z-10 flex flex-col items-center text-center px-12 max-w-md"
        >
          {/* Moroccan arch illustration */}
          <div className="w-48 h-48 mb-10 relative">
            <svg viewBox="0 0 200 200" fill="none" className="w-full h-full">
              {/* Arch shape */}
              <path
                d="M 40 180 L 40 80 Q 40 20 100 20 Q 160 20 160 80 L 160 180"
                stroke="#FF5533"
                strokeWidth="3"
                fill="none"
                opacity="0.35"
              />
              <path
                d="M 55 180 L 55 85 Q 55 35 100 35 Q 145 35 145 85 L 145 180"
                stroke="#FF5533"
                strokeWidth="2"
                fill="none"
                opacity="0.2"
              />
              {/* Star inside arch */}
              <polygon
                points="100,55 106,75 127,75 110,87 117,107 100,95 83,107 90,87 73,75 94,75"
                fill="#FF5533"
                opacity="0.25"
              />
              {/* Small decorative elements */}
              <circle cx="70" cy="130" r="4" fill="#FF5533" opacity="0.2" />
              <circle cx="130" cy="130" r="4" fill="#FF5533" opacity="0.2" />
              <circle cx="100" cy="150" r="3" fill="#FF5533" opacity="0.15" />
              {/* Zellige pattern dots */}
              <circle cx="80" cy="110" r="2" fill="#FF5533" opacity="0.15" />
              <circle cx="120" cy="110" r="2" fill="#FF5533" opacity="0.15" />
              <circle cx="100" cy="120" r="2" fill="#FF5533" opacity="0.15" />
            </svg>
          </div>

          <h1 className="text-4xl font-bold text-gray-800 tracking-tight leading-tight">
            Discover Morocco's
            <br />
            <span style={{ color: '#FF5533' }}>Hidden Gems</span>
          </h1>

          <p className="text-base text-gray-500 mt-4 leading-relaxed max-w-xs">
            Manage your tours, bookings, and content from one powerful dashboard.
          </p>

          <div className="flex gap-3 mt-8">
            {['12+ Tours', '8 Cities', '500+ Reviews'].map((text) => (
              <span
                key={text}
                className="rounded-full px-4 py-1.5 text-sm font-medium"
                style={{
                  background: 'rgba(255, 85, 51, 0.1)',
                  color: '#FF5533',
                }}
              >
                {text}
              </span>
            ))}
          </div>
        </motion.div>
      </div>

      {/* ══════════ RIGHT PANEL — Login Form ══════════ */}
      <div className="flex-1 bg-white flex items-center justify-center px-6 py-12 lg:py-0 min-h-screen lg:min-h-0">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="w-full max-w-[380px]"
        >
          {/* ── Brand Icon ── */}
          <div className="flex justify-center mb-8">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center"
              style={{ background: '#FF5533' }}
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 2L4 7v10l8 5 8-5V7l-8-5z"
                  stroke="white"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                  fill="none"
                />
                <path
                  d="M12 7l-4 2.5v5L12 17l4-2.5v-5L12 7z"
                  fill="white"
                  opacity="0.9"
                />
              </svg>
            </div>
          </div>

          {/* ── Mobile brand ── */}
          <p className="lg:hidden text-center text-xs font-semibold tracking-[0.2em] uppercase text-gray-400 mb-2">
            Tamazirtino
          </p>

          {/* ── Heading ── */}
          <div className="text-center mb-8">
            <h2 className="text-[26px] font-bold text-gray-900 leading-tight">
              {t('Login to your Account', '\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0625\u0644\u0649 \u062D\u0633\u0627\u0628\u0643', 'Connexion \u00e0 votre compte')}
            </h2>
            <p className="text-sm text-gray-400 mt-2">
              {t('Welcome back! Select method to log in', '\u0645\u0631\u062D\u0628\u064B\u0627 \u0628\u0639\u0648\u062F\u062A\u0643! \u0627\u062E\u062A\u0631 \u0637\u0631\u064A\u0642\u0629 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644', 'Bon retour ! Choisissez votre m\u00e9thode de connexion')}
            </p>
          </div>

          {/* ── Divider ── */}
          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400 font-medium whitespace-nowrap">
              {t('Sign in with Email', '\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0628\u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A', 'Se connecter par e-mail')}
            </span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* ── Form ── */}
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Email */}
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-gray-600 mb-1.5">
                {t('Email', '\u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A', 'E-mail')}
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@tamazirtino.ma"
                disabled={loading || success}
                autoComplete="email"
                className="w-full h-12 px-4 border border-gray-200 rounded-xl text-sm text-gray-900 bg-gray-50/60 placeholder:text-gray-400 focus:bg-white focus:border-[#FF5533] focus:ring-2 focus:ring-[#FF5533]/10 outline-none transition-all disabled:opacity-50"
              />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-gray-600 mb-1.5">
                {t('Password', '\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631', 'Mot de passe')}
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('Enter your password', 'أدخل كلمة المرور', 'Entrez votre mot de passe')}
                  disabled={loading || success}
                  autoComplete="current-password"
                  className="w-full h-12 px-4 pr-12 border border-gray-200 rounded-xl text-sm text-gray-900 bg-gray-50/60 placeholder:text-gray-400 focus:bg-white focus:border-[#FF5533] focus:ring-2 focus:ring-[#FF5533]/10 outline-none transition-all disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  tabIndex={-1}
                  aria-label={showPassword ? t('Hide password', 'إخفاء كلمة المرور', 'Masquer le mot de passe') : t('Show password', 'إظهار كلمة المرور', 'Afficher le mot de passe')}
                >
                  {showPassword ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
                </button>
              </div>
            </div>

            {/* Remember me row */}
            <div className="flex items-center justify-between pt-0.5">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-gray-300 accent-[#FF5533]"
                  defaultChecked
                />
                <span className="text-sm text-gray-500">{t('Remember me', 'تذكرني', 'Se souvenir de moi')}</span>
              </label>
              <button type="button" className="text-sm font-medium hover:underline" style={{ color: '#FF5533' }}>
                {t('Forgot Password?', 'نسيت كلمة المرور؟', 'Mot de passe oubli\u00e9 ?')}
              </button>
            </div>

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Button */}
            {success ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full h-12 bg-emerald-500 text-white font-semibold rounded-xl flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-5 h-5" />
                <span>{t('Redirecting...', 'جارٍ التحويل...', 'Redirection...')}</span>
              </motion.div>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 text-white font-semibold rounded-xl transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
                style={{
                  background: loading ? '#d4432a' : '#FF5533',
                }}
                onMouseEnter={(e) => { if (!loading) (e.target as HTMLElement).style.background = '#e64a2e'; }}
                onMouseLeave={(e) => { if (!loading) (e.target as HTMLElement).style.background = '#FF5533'; }}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>{t('Signing in...', 'جارٍ تسجيل الدخول...', 'Connexion en cours...')}</span>
                  </>
                ) : (
                  t('Login', 'تسجيل الدخول', 'Connexion')
                )}
              </button>
            )}
          </form>

          {/* ── Footer ── */}
          <p className="text-center text-sm text-gray-400 mt-8">
            Tamazirtino &middot; Admin Panel
          </p>
        </motion.div>
      </div>
    </div>
  );
}
