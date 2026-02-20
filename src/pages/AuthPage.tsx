// ============================================================================
// Tamazirtino — Auth Page (Login / Register)
// ============================================================================

import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, Loader2, Globe } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../contexts/SettingsContext';
import { supabase } from '../lib/client';
import { sanitizeText } from '../lib/sanitize';
import heroDesert from '@/assets/hero_desert.webp';
import tamazirtinoLogo from '@/assets/tamazirtino-logo.webp';

type AuthMode = 'login' | 'register';

export default function AuthPage() {
  const { user, loading: authLoading, signIn, signUp, signInWithGoogle } = useAuth();
  const { t, language, setLanguage } = useSettings();
  const navigate = useNavigate();

  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (!authLoading && user) {
      navigate('/account', { replace: true });
    }
  }, [authLoading, user, navigate]);

  const validateFields = (): boolean => {
    const errors: Record<string, string> = {};

    if (!email.trim()) {
      errors.email = t('Email is required', 'البريد الإلكتروني مطلوب', 'L\'e-mail est requis');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = t('Invalid email format', 'صيغة البريد الإلكتروني غير صالحة', 'Format d\'e-mail invalide');
    }

    if (!password) {
      errors.password = t('Password is required', 'كلمة المرور مطلوبة', 'Le mot de passe est requis');
    } else if (password.length < 6) {
      errors.password = t('Password must be at least 6 characters', 'كلمة المرور يجب أن تكون 6 أحرف على الأقل', 'Le mot de passe doit contenir au moins 6 caract\u00e8res');
    }

    if (mode === 'register') {
      if (!fullName.trim()) {
        errors.fullName = t('Full name is required', 'الاسم الكامل مطلوب', 'Le nom complet est requis');
      }
      if (!confirmPassword) {
        errors.confirmPassword = t('Please confirm your password', 'يرجى تأكيد كلمة المرور', 'Veuillez confirmer votre mot de passe');
      } else if (password !== confirmPassword) {
        errors.confirmPassword = t('Passwords do not match', 'كلمات المرور غير متطابقة', 'Les mots de passe ne correspondent pas');
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!validateFields()) return;

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await signIn(email, password);
        navigate('/account', { replace: true });
      } else {
        await signUp(email, password, sanitizeText(fullName));
        setSuccessMessage(
          t(
            'Account created! Please check your email to verify your account.',
            'تم إنشاء الحساب! يرجى التحقق من بريدك الإلكتروني لتأكيد حسابك.',
            'Compte cr\u00e9\u00e9 ! Veuillez v\u00e9rifier votre e-mail pour confirmer votre compte.',
          ),
        );
        setMode('login');
        setPassword('');
        setConfirmPassword('');
      }
    } catch (err: unknown) {
      console.error('Auth error details:', err);
      const message = err instanceof Error ? err.message : String(err);
      setError(message || t('An error occurred', 'حدث خطأ', 'Une erreur est survenue'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      setFieldErrors((p) => ({ ...p, email: t('Please enter your email first', 'يرجى إدخال بريدك الإلكتروني أولاً', 'Veuillez d\'abord entrer votre e-mail') }));
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFieldErrors((p) => ({ ...p, email: t('Invalid email format', 'صيغة البريد الإلكتروني غير صالحة', 'Format d\'e-mail invalide') }));
      return;
    }
    setResetLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
      if (error) throw error;
      toast.success(t('Password reset email sent! Check your inbox.', 'تم إرسال بريد إعادة تعيين كلمة المرور! تحقق من صندوق الوارد.', 'E-mail de r\u00e9initialisation envoy\u00e9 ! V\u00e9rifiez votre bo\u00eete de r\u00e9ception.'));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error(message || t('Failed to send reset email. Please try again.', 'فشل إرسال بريد إعادة التعيين. حاول مرة أخرى.', '\u00c9chec de l\'envoi. Veuillez r\u00e9essayer.'));
    } finally {
      setResetLoading(false);
    }
  };

  const switchMode = (newMode: AuthMode) => {
    setMode(newMode);
    setError('');
    setFieldErrors({});
    setSuccessMessage('');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FF5533]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen relative flex flex-col">
      {/* ═══════ Desert Background ═══════ */}
      <img
        src={heroDesert}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        draggable={false}
      />
      <div className="absolute inset-0 bg-black/50" />

      {/* ═══════ Top Bar ═══════ */}
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-8 pt-4">
        <Link to="/">
          <img
            src={tamazirtinoLogo}
            alt="Tamazirtino"
            className="h-28 sm:h-40 w-auto logo-soft-glow"
            style={{ isolation: 'isolate' }}
          />
        </Link>
        <button
          onClick={() => setLanguage(language === 'en' ? 'fr' : language === 'fr' ? 'ar' : 'en')}
          className="flex items-center gap-2 text-white/80 hover:text-white text-sm font-medium transition"
        >
          <Globe className="w-4 h-4" />
          <span>{language === 'en' ? 'Fran\u00e7ais' : language === 'fr' ? '\u0627\u0644\u0639\u0631\u0628\u064A\u0629' : 'English'}</span>
        </button>
      </div>

      {/* ═══════ Auth Form — Centered ═══════ */}
      <div className="flex-1 flex items-center justify-center relative z-10 px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          {/* Header */}
          <div className="text-center mb-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <h1 className="text-3xl font-bold text-white drop-shadow-lg">
                  {mode === 'login'
                    ? t('Welcome Back', 'مرحبا بعودتك', 'Bon retour')
                    : t('Create Account', 'إنشاء حساب', 'Cr\u00e9er un compte')}
                </h1>
                <p className="text-white/70 mt-2">
                  {mode === 'login'
                    ? t('Sign in to your account', 'سجل الدخول إلى حسابك', 'Connectez-vous \u00e0 votre compte')
                    : t('Join us for amazing experiences', 'انضم إلينا لتجارب مذهلة', 'Rejoignez-nous pour des exp\u00e9riences incroyables')}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Form Card */}
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.3)]">
            {/* Success message */}
            {successMessage && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mb-4 p-3 bg-green-500/20 border border-green-400/30 rounded-lg text-green-200 text-sm"
              >
                {successMessage}
              </motion.div>
            )}

            {/* Error message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mb-4 p-3 bg-red-500/20 border border-red-400/30 rounded-lg text-red-200 text-sm"
              >
                {error}
              </motion.div>
            )}

            <AnimatePresence mode="wait">
              <motion.form
                key={mode}
                initial={{ opacity: 0, x: mode === 'login' ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: mode === 'login' ? 20 : -20 }}
                transition={{ duration: 0.3 }}
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                {/* Full Name (register only) */}
                {mode === 'register' && (
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-1">
                      {t('Full Name', 'الاسم الكامل', 'Nom complet')}
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => { setFullName(e.target.value); setFieldErrors((p) => ({ ...p, fullName: '' })); }}
                        placeholder={t('Enter your full name', 'أدخل اسمك الكامل', 'Entrez votre nom complet')}
                        className={`w-full pl-10 pr-4 py-2.5 bg-white/10 border rounded-xl text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500/50 transition ${fieldErrors.fullName ? 'border-red-400/50' : 'border-white/20'}`}
                      />
                    </div>
                    {fieldErrors.fullName && <p className="mt-1 text-xs text-red-300">{fieldErrors.fullName}</p>}
                  </div>
                )}

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-white/80 mb-1">
                    {t('Email', 'البريد الإلكتروني', 'E-mail')}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); setFieldErrors((p) => ({ ...p, email: '' })); }}
                      placeholder={t('Enter your email', 'أدخل بريدك الإلكتروني', 'Entrez votre e-mail')}
                      className={`w-full pl-10 pr-4 py-2.5 bg-white/10 border rounded-xl text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500/50 transition ${fieldErrors.email ? 'border-red-400/50' : 'border-white/20'}`}
                    />
                  </div>
                  {fieldErrors.email && <p className="mt-1 text-xs text-red-300">{fieldErrors.email}</p>}
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-medium text-white/80 mb-1">
                    {t('Password', 'كلمة المرور', 'Mot de passe')}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setFieldErrors((p) => ({ ...p, password: '' })); }}
                      placeholder={t('Enter your password', 'أدخل كلمة المرور', 'Entrez votre mot de passe')}
                      className={`w-full pl-10 pr-10 py-2.5 bg-white/10 border rounded-xl text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500/50 transition ${fieldErrors.password ? 'border-red-400/50' : 'border-white/20'}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {fieldErrors.password && <p className="mt-1 text-xs text-red-300">{fieldErrors.password}</p>}
                </div>

                {/* Confirm Password (register only) */}
                {mode === 'register' && (
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-1">
                      {t('Confirm Password', 'تأكيد كلمة المرور', 'Confirmer le mot de passe')}
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => { setConfirmPassword(e.target.value); setFieldErrors((p) => ({ ...p, confirmPassword: '' })); }}
                        placeholder={t('Confirm your password', 'أكد كلمة المرور', 'Confirmez votre mot de passe')}
                        className={`w-full pl-10 pr-10 py-2.5 bg-white/10 border rounded-xl text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500/50 transition ${fieldErrors.confirmPassword ? 'border-red-400/50' : 'border-white/20'}`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70"
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {fieldErrors.confirmPassword && <p className="mt-1 text-xs text-red-300">{fieldErrors.confirmPassword}</p>}
                  </div>
                )}

                {/* Forgot password link (login only) */}
                {mode === 'login' && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      disabled={resetLoading}
                      className="text-sm text-amber-400 hover:text-amber-300 transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-1"
                    >
                      {resetLoading && <Loader2 className="w-3 h-3 animate-spin" />}
                      {t('Forgot password?', 'نسيت كلمة المرور؟', 'Mot de passe oubli\u00e9 ?')}
                    </button>
                  </div>
                )}

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-medium py-3 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-amber-500/20"
                >
                  {submitting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      {mode === 'login'
                        ? t('Sign In', 'تسجيل الدخول', 'Se connecter')
                        : t('Create Account', 'إنشاء حساب', 'Cr\u00e9er un compte')}
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </motion.form>
            </AnimatePresence>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/15" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-transparent px-3 text-white/40">
                  {t('or continue with', 'أو تابع مع', 'ou continuer avec')}
                </span>
              </div>
            </div>

            {/* Google login */}
            <button
              type="button"
              onClick={async () => {
                try {
                  await signInWithGoogle();
                } catch (err: unknown) {
                  const message = err instanceof Error ? err.message : String(err);
                  setError(message);
                }
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white/10 border border-white/20 rounded-xl text-sm font-medium text-white hover:bg-white/20 hover:border-white/30 transition"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              {t('Continue with Google', 'المتابعة مع Google', 'Continuer avec Google')}
            </button>

            {/* Toggle mode */}
            <div className="mt-6 text-center text-sm text-white/60">
              {mode === 'login' ? (
                <>
                  {t("Don't have an account?", 'ليس لديك حساب؟', 'Pas encore de compte ?')}{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('register')}
                    className="text-amber-400 font-medium hover:text-amber-300 transition"
                  >
                    {t('Sign Up', 'سجل الآن', 'S\'inscrire')}
                  </button>
                </>
              ) : (
                <>
                  {t('Already have an account?', 'لديك حساب بالفعل؟', 'Vous avez d\u00e9j\u00e0 un compte ?')}{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="text-amber-400 font-medium hover:text-amber-300 transition"
                  >
                    {t('Sign In', 'تسجيل الدخول', 'Se connecter')}
                  </button>
                </>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
