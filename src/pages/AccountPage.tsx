// ============================================================================
// Tamazirtino — Account Page (Customer Dashboard)
// ============================================================================

import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  User, Mail, Phone, Calendar, Edit3, Save, LogOut, Heart,
  Clock, Loader2, Lock, ChevronRight, X,
  Home, Shield, Sparkles, Settings, Bell, CheckCircle, XCircle,
  PartyPopper, Tag,
} from 'lucide-react';
import { Footer } from '../components/Footer';
import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../contexts/SettingsContext';
import { getUserBookings, getCustomerNotifications, markCustomerNotificationRead, markAllCustomerNotificationsRead } from '../lib/supabase';
import SEO from '../components/SEO';
import type { Booking, CustomerNotification, Tour } from '../types';

// Stable fallback notifications (outside component to avoid re-creation each render)
const FALLBACK_NOTIFICATIONS: CustomerNotification[] = [
  { id: '1', type: 'welcome', title_en: 'Welcome to Tamazirtino!', title_ar: 'مرحباً بك في تامازيرتينو!', message_en: 'Start exploring Morocco\'s best tours and attractions.', message_ar: 'ابدأ استكشاف أفضل الجولات والمعالم في المغرب.', read: false, created_at: new Date().toISOString() },
  { id: '2', type: 'booking_confirmed', title_en: 'Booking Confirmed', title_ar: 'تم تأكيد الحجز', message_en: 'Your booking for Marrakech Medina Tour has been confirmed.', message_ar: 'تم تأكيد حجزك لجولة مدينة مراكش.', read: true, created_at: new Date(Date.now() - 86400000).toISOString() },
];

export default function AccountPage() {
  const { user, loading: authLoading, signOut, updateProfile, updatePassword } = useAuth();
  const { t, formatPrice } = useSettings();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'profile' | 'bookings' | 'password' | 'notifications'>('profile');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Notifications
  const [notifications, setNotifications] = useState<CustomerNotification[]>([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);

  const fallbackNotifications = FALLBACK_NOTIFICATIONS;

  // Password change
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login', { replace: true });
    }
  }, [authLoading, user, navigate]);

  // Populate form fields
  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  // Fetch bookings
  useEffect(() => {
    let cancelled = false;

    if (user?.email && activeTab === 'bookings') {
      setBookingsLoading(true);
      getUserBookings(user.email)
        .then((data) => { if (!cancelled) setBookings(data); })
        .catch((err) => { if (!cancelled && err.name !== 'AbortError') setBookings([]); })
        .finally(() => { if (!cancelled) setBookingsLoading(false); });
    }

    return () => { cancelled = true; };
  }, [user?.email, activeTab]);

  // Fetch notifications
  useEffect(() => {
    let cancelled = false;

    if (user?.email && activeTab === 'notifications') {
      setNotificationsLoading(true);
      getCustomerNotifications(user.email)
        .then((data) => {
          if (!cancelled) {
            if (data.length > 0) {
              setNotifications(data);
            } else {
              // Use fallback notifications with persisted read state from localStorage
              const readIds: string[] = JSON.parse(localStorage.getItem('tamazirtino:read_notifications') || '[]');
              setNotifications(fallbackNotifications.map((n) => ({ ...n, read: readIds.includes(n.id) ? true : n.read })));
            }
          }
        })
        .catch((err) => {
          if (!cancelled && err.name !== 'AbortError') {
            const readIds: string[] = JSON.parse(localStorage.getItem('tamazirtino:read_notifications') || '[]');
            setNotifications(fallbackNotifications.map((n) => ({ ...n, read: readIds.includes(n.id) ? true : n.read })));
          }
        })
        .finally(() => { if (!cancelled) setNotificationsLoading(false); });
    }

    return () => { cancelled = true; };
  }, [user?.id, user?.email, activeTab, fallbackNotifications]);

  const handleSaveProfile = async () => {
    if (!user) return;
    setSaving(true);
    setMessage(null);
    try {
      await updateProfile({ full_name: fullName.trim(), phone: phone.trim() || undefined });
      setEditing(false);
      setMessage({ type: 'success', text: t('Profile updated successfully!', 'تم تحديث الملف الشخصي بنجاح!', 'Profil mis à jour avec succès !') });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setMessage({ type: 'error', text: message || t('Failed to update profile', 'فشل في تحديث الملف الشخصي', 'Échec de la mise à jour du profil') });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    setMessage(null);
    if (!currentPassword) {
      setMessage({ type: 'error', text: t('Please enter your current password', 'يرجى إدخال كلمة المرور الحالية', 'Veuillez entrer votre mot de passe actuel') });
      return;
    }
    if (newPassword.length < 6) {
      setMessage({ type: 'error', text: t('Password must be at least 6 characters', 'كلمة المرور يجب أن تكون 6 أحرف على الأقل', 'Le mot de passe doit contenir au moins 6 caractères') });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setMessage({ type: 'error', text: t('Passwords do not match', 'كلمات المرور غير متطابقة', 'Les mots de passe ne correspondent pas') });
      return;
    }
    setChangingPassword(true);
    try {
      await updatePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setMessage({ type: 'success', text: t('Password changed successfully!', 'تم تغيير كلمة المرور بنجاح!', 'Mot de passe modifié avec succès !') });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setMessage({ type: 'error', text: message });
    } finally {
      setChangingPassword(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/', { replace: true });
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FF5533]" />
      </div>
    );
  }

  const initials = user.full_name
    ? user.full_name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : user.email[0].toUpperCase();

  const memberSince = new Date(user.created_at).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
  });

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
    completed: 'bg-blue-100 text-blue-800',
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const tabs = [
    { key: 'profile' as const, label: t('Profile', 'الملف الشخصي', 'Profil'), icon: User },
    { key: 'bookings' as const, label: t('My Bookings', 'حجوزاتي', 'Mes réservations'), icon: Calendar },
    { key: 'notifications' as const, label: t('Notifications', 'الإشعارات', 'Notifications'), icon: Bell },
    { key: 'password' as const, label: t('Password', 'كلمة المرور', 'Mot de passe'), icon: Lock },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <SEO title={t('My Account | Tamazirtino', 'حسابي | تامازيرتينو', 'Mon compte | Tamazirtino')} description={t('Manage your profile, bookings and settings.', 'إدارة ملفك الشخصي وحجوزاتك وإعداداتك.', 'Gérez votre profil, vos réservations et vos paramètres.')} />

      {/* ═══════════ Professional Hero Header ═══════════ */}
      <div className="relative bg-gradient-to-br from-[#FF5533] via-[#e84a2a] to-[#cc4429] overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-black/5 rounded-full blur-3xl translate-y-1/2" />
          <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
        </div>

        {/* Floating icons */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <motion.div
            className="absolute top-8 end-[12%] text-white/10"
            animate={{ y: [0, -12, 0], rotate: [0, 8, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Shield className="w-16 h-16 sm:w-20 sm:h-20" />
          </motion.div>
          <motion.div
            className="absolute bottom-12 start-[8%] text-white/10"
            animate={{ y: [0, 10, 0], rotate: [0, -6, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          >
            <Settings className="w-14 h-14 sm:w-16 sm:h-16" />
          </motion.div>
          <motion.div
            className="absolute top-14 start-[20%] text-white/[0.07]"
            animate={{ y: [0, -8, 0], x: [0, 6, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
          >
            <Heart className="w-10 h-10 sm:w-14 sm:h-14" />
          </motion.div>
          <motion.div
            className="absolute bottom-16 end-[18%] text-white/[0.07]"
            animate={{ y: [0, 8, 0], rotate: [0, 12, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          >
            <Calendar className="w-10 h-10 sm:w-12 sm:h-12" />
          </motion.div>
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 sm:pt-10 sm:pb-20">
          {/* Breadcrumb */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-1.5 text-sm text-white/60 mb-6"
          >
            <Link
              to="/"
              className="inline-flex items-center gap-1 hover:text-white transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
              {t('Home', 'الرئيسية', 'Accueil')}
            </Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-white font-medium">
              {t('My Account', 'حسابي', 'Mon compte')}
            </span>
          </motion.div>

          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            {/* Left: Avatar + Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="flex items-center gap-4"
            >
              {/* Avatar */}
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white/20 backdrop-blur-sm border-2 border-white/30 flex items-center justify-center text-white text-xl sm:text-2xl font-bold flex-shrink-0">
                {user.avatar_url ? (
                  <img src={user.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
                ) : (
                  initials
                )}
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-1 flex items-center gap-3">
                  {user.full_name || user.email.split('@')[0]}
                  <motion.span
                    animate={{ rotate: [0, 15, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                  >
                    <Sparkles className="w-6 h-6 sm:w-7 sm:h-7 text-yellow-300" />
                  </motion.span>
                </h1>
                <p className="text-white/70 text-sm sm:text-base">{user.email}</p>
                <p className="text-white/50 text-xs mt-1 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {t('Member since', 'عضو منذ', 'Membre depuis')} {memberSince}
                </p>
              </div>
            </motion.div>

            {/* Right: Action buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="flex items-center gap-3"
            >
              <Link
                to="/wishlist"
                className="flex items-center gap-2 bg-white/15 backdrop-blur-sm hover:bg-white/25 px-4 py-2.5 rounded-xl text-white text-sm font-medium transition-colors"
              >
                <Heart className="w-4 h-4 text-yellow-300" />
                {t('Wishlist', 'المفضلة', 'Favoris')}
              </Link>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 bg-white/15 backdrop-blur-sm hover:bg-white/25 px-4 py-2.5 rounded-xl text-white text-sm font-medium transition-colors"
              >
                <LogOut className="w-4 h-4" />
                {t('Sign Out', 'تسجيل الخروج', 'Déconnexion')}
              </button>
            </motion.div>
          </div>
        </div>

        {/* Bottom wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 50" fill="none" className="w-full h-auto" preserveAspectRatio="none">
            <path d="M0 50V25C360 0 720 0 1080 12.5C1260 18.75 1350 25 1440 25V50H0Z" fill="#F9FAFB" />
          </svg>
        </div>
      </div>

      <div className="flex-1 max-w-5xl mx-auto w-full px-4 py-8 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >

          {/* Message */}
          {message && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mb-4 p-3 rounded-xl text-sm flex items-center justify-between ${
                message.type === 'success' ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-red-50 border border-red-200 text-red-700'
              }`}
            >
              {message.text}
              <button onClick={() => setMessage(null)} className="ml-2"><X className="w-4 h-4" /></button>
            </motion.div>
          )}

          {/* Tabs */}
          <div className="flex gap-1 bg-white rounded-xl shadow-sm border border-gray-100 p-1 mb-6">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => { setActiveTab(tab.key); setMessage(null); }}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-medium transition relative ${
                  activeTab === tab.key
                    ? 'bg-[#FF5533] text-white'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
                {tab.key === 'notifications' && unreadCount > 0 && (
                  <span className={`absolute -top-1 -right-1 sm:relative sm:top-auto sm:right-auto inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold rounded-full ${
                    activeTab === 'notifications' ? 'bg-white text-[#FF5533]' : 'bg-[#FF5533] text-white'
                  }`}>
                    {unreadCount}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-lg font-semibold text-gray-900">
                    {t('Personal Information', 'المعلومات الشخصية', 'Informations personnelles')}
                  </h2>
                  {!editing && (
                    <button
                      onClick={() => setEditing(true)}
                      className="flex items-center gap-1.5 text-sm text-[#FF5533] hover:text-[#e04428] transition"
                    >
                      <Edit3 className="w-4 h-4" />
                      {t('Edit', 'تعديل', 'Modifier')}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">
                      {t('Full Name', 'الاسم الكامل', 'Nom complet')}
                    </label>
                    {editing ? (
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5533]/20 focus:border-[#FF5533]"
                        />
                      </div>
                    ) : (
                      <p className="text-gray-900 py-2.5">{user.full_name || '-'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">
                      {t('Email', 'البريد الإلكتروني', 'Email')}
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        value={user.email}
                        readOnly
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-100 bg-gray-50 rounded-xl text-sm text-gray-500 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">
                      {t('Phone', 'الهاتف', 'Téléphone')}
                    </label>
                    {editing ? (
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder={t('Enter phone number', 'أدخل رقم الهاتف', 'Entrez le numéro de téléphone')}
                          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5533]/20 focus:border-[#FF5533]"
                        />
                      </div>
                    ) : (
                      <p className="text-gray-900 py-2.5">{user.phone || '-'}</p>
                    )}
                  </div>
                </div>

                {editing && (
                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={handleSaveProfile}
                      disabled={saving}
                      className="flex items-center gap-2 px-5 py-2.5 bg-[#FF5533] hover:bg-[#e04428] text-white rounded-xl text-sm font-medium transition disabled:opacity-60"
                    >
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      {t('Save Changes', 'حفظ التغييرات', 'Enregistrer les modifications')}
                    </button>
                    <button
                      onClick={() => { setEditing(false); setFullName(user.full_name || ''); setPhone(user.phone || ''); }}
                      className="px-5 py-2.5 text-gray-600 hover:text-gray-900 border border-gray-200 rounded-xl text-sm font-medium transition"
                    >
                      {t('Cancel', 'إلغاء', 'Annuler')}
                    </button>
                  </div>
                )}
              </motion.div>
            )}

            {/* Bookings Tab */}
            {activeTab === 'bookings' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  {t('My Bookings', 'حجوزاتي', 'Mes réservations')}
                </h2>

                {bookingsLoading ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-[#FF5533]" />
                  </div>
                ) : bookings.length === 0 ? (
                  <div className="text-center py-12">
                    <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">{t('No bookings yet', 'لا توجد حجوزات بعد', 'Aucune réservation pour le moment')}</p>
                    <Link
                      to="/tours"
                      className="inline-flex items-center gap-1.5 mt-3 text-sm text-[#FF5533] hover:text-[#e04428] font-medium transition"
                    >
                      {t('Browse Tours', 'تصفح الجولات', 'Parcourir les circuits')}
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {bookings.map((booking) => (
                      <div
                        key={booking.id}
                        className="border border-gray-100 rounded-xl p-4 hover:border-gray-200 transition"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-medium text-gray-900">
                                {(booking.tour as Tour | undefined)?.title_en || t('Tour', 'جولة', 'Circuit')}
                              </h3>
                              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[booking.status] || 'bg-gray-100 text-gray-600'}`}>
                                {booking.status}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-3 mt-1.5 text-sm text-gray-500">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5" />
                                {booking.date}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                {booking.time_slot}
                              </span>
                              <span className="flex items-center gap-1">
                                <User className="w-3.5 h-3.5" />
                                {booking.adults} {t('adults', 'بالغين', 'adultes')}{(booking.children ?? 0) > 0 && `, ${booking.children} ${t('children', 'أطفال', 'enfants')}`}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-gray-900">
                              {formatPrice(booking.total_price)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">
                    {t('Notifications', 'الإشعارات', 'Notifications')}
                  </h2>
                  {unreadCount > 0 && (
                    <button
                      onClick={() => {
                        if (user?.email) {
                          markAllCustomerNotificationsRead(user.email);
                          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
                          // Persist read state for fallback notifications
                          const allIds = notifications.map((n) => n.id);
                          const existing: string[] = JSON.parse(localStorage.getItem('tamazirtino:read_notifications') || '[]');
                          localStorage.setItem('tamazirtino:read_notifications', JSON.stringify([...new Set([...existing, ...allIds])]));
                        }
                      }}
                      className="text-sm text-[#FF5533] hover:text-[#e04428] font-medium transition"
                    >
                      {t('Mark all as read', 'تحديد الكل كمقروء', 'Tout marquer comme lu')}
                    </button>
                  )}
                </div>

                {notificationsLoading ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-[#FF5533]" />
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="text-center py-12">
                    <Bell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">{t('No notifications yet', 'لا توجد إشعارات بعد', 'Aucune notification pour le moment')}</p>
                    <p className="text-gray-400 text-sm mt-1">
                      {t('You\'ll be notified about booking updates and special offers.', 'سيتم إعلامك بتحديثات الحجز والعروض الخاصة.', 'Vous serez informé des mises à jour de réservation et des offres spéciales.')}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {notifications.map((notification) => {
                      const iconMap: Record<string, { icon: typeof Bell; color: string; bg: string }> = {
                        booking_confirmed: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
                        booking_cancelled: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50' },
                        booking_completed: { icon: CheckCircle, color: 'text-blue-600', bg: 'bg-blue-50' },
                        welcome: { icon: PartyPopper, color: 'text-[#FF5533]', bg: 'bg-orange-50' },
                        promo: { icon: Tag, color: 'text-purple-600', bg: 'bg-purple-50' },
                      };
                      const config = iconMap[notification.type] || { icon: Bell, color: 'text-gray-600', bg: 'bg-gray-50' };
                      const IconComponent = config.icon;

                      const timeAgo = (() => {
                        const diff = Date.now() - new Date(notification.created_at ?? '').getTime();
                        const minutes = Math.floor(diff / 60000);
                        const hours = Math.floor(diff / 3600000);
                        const days = Math.floor(diff / 86400000);
                        if (minutes < 1) return t('Just now', 'الآن', 'À l\'instant');
                        if (minutes < 60) return t(`${minutes}m ago`, `منذ ${minutes} دقيقة`, `il y a ${minutes}m`);
                        if (hours < 24) return t(`${hours}h ago`, `منذ ${hours} ساعة`, `il y a ${hours}h`);
                        return t(`${days}d ago`, `منذ ${days} يوم`, `il y a ${days}j`);
                      })();

                      return (
                        <div
                          key={notification.id}
                          className={`border rounded-xl p-4 transition cursor-pointer ${
                            notification.read
                              ? 'border-gray-100 bg-white hover:border-gray-200'
                              : 'border-[#FF5533]/20 bg-[#FF5533]/[0.02] hover:border-[#FF5533]/30'
                          }`}
                          onClick={() => {
                            if (!notification.read) {
                              markCustomerNotificationRead(notification.id);
                              setNotifications((prev) =>
                                prev.map((n) => n.id === notification.id ? { ...n, read: true } : n)
                              );
                              // Persist read state for fallback notifications
                              const existing: string[] = JSON.parse(localStorage.getItem('tamazirtino:read_notifications') || '[]');
                              if (!existing.includes(notification.id)) {
                                localStorage.setItem('tamazirtino:read_notifications', JSON.stringify([...existing, notification.id]));
                              }
                            }
                          }}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`flex-shrink-0 w-10 h-10 rounded-full ${config.bg} flex items-center justify-center`}>
                              <IconComponent className={`w-5 h-5 ${config.color}`} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <h3 className={`text-sm font-medium truncate ${notification.read ? 'text-gray-700' : 'text-gray-900'}`}>
                                  {t(notification.title_en, notification.title_ar)}
                                </h3>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                  <span className="text-xs text-gray-400">{timeAgo}</span>
                                  {!notification.read && (
                                    <span className="w-2 h-2 rounded-full bg-[#FF5533]" />
                                  )}
                                </div>
                              </div>
                              <p className={`text-sm mt-0.5 ${notification.read ? 'text-gray-400' : 'text-gray-600'}`}>
                                {t(notification.message_en, notification.message_ar)}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}

            {/* Password Tab */}
            {activeTab === 'password' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-md space-y-4">
                <h2 className="text-lg font-semibold text-gray-900 mb-2">
                  {t('Change Password', 'تغيير كلمة المرور', 'Changer le mot de passe')}
                </h2>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('Current Password', 'كلمة المرور الحالية', 'Mot de passe actuel')}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder={t('Enter current password', 'أدخل كلمة المرور الحالية', 'Entrez le mot de passe actuel')}
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5533]/20 focus:border-[#FF5533]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('New Password', 'كلمة المرور الجديدة', 'Nouveau mot de passe')}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder={t('Enter new password', 'أدخل كلمة المرور الجديدة', 'Entrez le nouveau mot de passe')}
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5533]/20 focus:border-[#FF5533]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('Confirm New Password', 'تأكيد كلمة المرور الجديدة', 'Confirmer le nouveau mot de passe')}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="password"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder={t('Confirm new password', 'أكد كلمة المرور الجديدة', 'Confirmez le nouveau mot de passe')}
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5533]/20 focus:border-[#FF5533]"
                    />
                  </div>
                </div>

                <button
                  onClick={handleChangePassword}
                  disabled={changingPassword || !currentPassword || !newPassword || !confirmNewPassword}
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#FF5533] hover:bg-[#e04428] text-white rounded-xl text-sm font-medium transition disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {changingPassword ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                  {t('Update Password', 'تحديث كلمة المرور', 'Mettre à jour le mot de passe')}
                </button>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>

      <Footer />
    </div>
  );
}
