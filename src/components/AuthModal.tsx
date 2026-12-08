import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  Store,
  User,
  X,
} from 'lucide-react';
import { isAdminEmail } from '../config/operatorConfig';
import { UI_TEXT } from '../i18n/translations';
import { sliveDataService } from '../services/sliveDataService';
import type { Language, SliveUser, UserRole } from '../types/slive';
import { SafeImage } from './SafeImage';

interface AuthModalProps {
  lang: Language;
  open: boolean;
  onClose: () => void;
  onSuccess: (user: SliveUser) => void;
}

const KEPRI_CITIES = [
  'Tanjungpinang, Kepri',
  'Batam, Kepri',
  'Bintan, Kepri',
  'Karimun, Kepri',
  'Lingga, Kepri',
  'Natuna, Kepri',
  'Anambas, Kepri',
];

export function AuthModal({ lang, open, onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [contact, setContact] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);

  const [resetContact, setResetContact] = useState('');
  const [resetFeedback, setResetFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [smessagingHandle, setSmessagingHandle] = useState('');
  const [city, setCity] = useState(KEPRI_CITIES[0]);
  const [role, setRole] = useState<UserRole>('seller');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [registerSuccessMsg, setRegisterSuccessMsg] = useState<string | null>(null);

  const t = UI_TEXT[lang];
  const at = t.auth;
  const typingAdminEmail = isAdminEmail(contact);

  useEffect(() => {
    if (!open) {
      setErrorMsg(null);
      setResetFeedback(null);
      setRegisterSuccessMsg(null);
      setSubmitting(false);
      return;
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const cleanedContact = contact.trim();
    if (!cleanedContact) {
      setErrorMsg(
        lang === 'en'
          ? 'Enter your SMessaging Account, Email, or WhatsApp number.'
          : 'Masukkan Akun SMessaging, Email, atau Nomor WhatsApp Anda.'
      );
      return;
    }
    if (loginPassword.trim().length < 6) {
      setErrorMsg(
        lang === 'en'
          ? 'Password must be at least 6 characters.'
          : 'Kata sandi minimal 6 karakter.'
      );
      return;
    }
    setSubmitting(true);
    try {
      const user = await sliveDataService.loginWithCredentials({
        contact: cleanedContact,
        password: loginPassword,
      });
      onSuccess(user);
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Gagal masuk. Periksa kembali identitas SMessaging/Email/WhatsApp dan kata sandi Anda.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setRegisterSuccessMsg(null);

    const resolvedName = name.trim();
    const resolvedContact = contact.trim();
    if (!resolvedName) {
      setErrorMsg(
        lang === 'en'
          ? 'Full Name / Store Name is required.'
          : 'Nama Lengkap / Nama Toko wajib diisi.'
      );
      return;
    }
    if (!resolvedContact) {
      setErrorMsg(
        lang === 'en'
          ? 'SMessaging Account, Email, or WhatsApp is required.'
          : 'Akun SMessaging, Email, atau WhatsApp wajib diisi.'
      );
      return;
    }
    if (registerPassword.trim().length < 6) {
      setErrorMsg(
        lang === 'en'
          ? 'Password must be at least 6 characters.'
          : 'Kata sandi minimal 6 karakter.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await sliveDataService.registerUser({
        name: resolvedName,
        username: username.trim() || smessagingHandle.trim() || resolvedName,
        contact: resolvedContact,
        password: registerPassword,
        city,
        role,
        smessagingHandle: smessagingHandle.trim() || undefined,
      });
      setRegisterPassword('');
      setName('');
      setUsername('');
      setSmessagingHandle('');
      setContact('');
      setRegisterSuccessMsg(at.registerPendingMsg);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal mendaftarkan akun baru.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setResetFeedback(null);
    setSubmitting(true);
    try {
      const res = await sliveDataService.requestPasswordReset(resetContact);
      setResetFeedback({ ok: res.ok, message: res.message });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Gagal memproses permintaan reset kata sandi.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const switchToForgot = () => {
    setErrorMsg(null);
    setResetFeedback(null);
    setRegisterSuccessMsg(null);
    setResetContact(contact.trim());
    setMode('forgot');
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#131924] border border-white/10 shadow-2xl max-h-[92dvh] flex flex-col overflow-hidden pb-safe">
        {/* Header */}
        <div className="shrink-0 px-5 pt-4 pb-3 border-b border-white/[0.08]">
          <div className="sm:hidden w-10 h-1.5 bg-slate-700 rounded-full mx-auto mb-3" />
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <SafeImage
                src="/brand/favicon-1.png"
                alt="Logo SLive"
                fallbackLabel="S"
                fallbackVariant="avatar"
                className="w-8 h-8 rounded-lg object-cover border border-white/15 shrink-0"
              />
              <div className="min-w-0">
                <h2 id="auth-modal-title" className="text-base font-bold text-white truncate">
                  {mode === 'forgot' ? at.resetTitle : at.loginCta}
                </h2>
                <p className="text-[11px] text-slate-400 line-clamp-1">
                  {mode === 'forgot' ? at.resetSubtitle : at.loginSubtitle}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.cta.closeDetail}
              className="min-h-[40px] min-w-[40px] -mr-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.06] flex items-center justify-center shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tabs: Masuk | Daftar (hidden during forgot password view) */}
          {mode === 'forgot' ? (
            <div className="mt-3">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                  setResetFeedback(null);
                }}
                className="min-h-[36px] px-3 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{at.resetBackToLogin}</span>
              </button>
            </div>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl bg-[#0B0F17] p-1 border border-white/[0.08]">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                  setRegisterSuccessMsg(null);
                }}
                className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors ${
                  mode === 'login'
                    ? 'bg-teal-400 text-[#051314]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {at.tabLogin}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMsg(null);
                  setRegisterSuccessMsg(null);
                }}
                className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors ${
                  mode === 'register'
                    ? 'bg-teal-400 text-[#051314]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {at.tabRegister}
              </button>
            </div>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain android-scroll scroll-pb-8 p-5 space-y-4">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl bg-rose-500/15 border border-rose-400/35 px-3.5 py-2.5 text-xs text-rose-200 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-3.5">
              <div>
                <label
                  htmlFor="auth-login-contact"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  {at.contactLabel}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-20" />
                  <input
                    id="auth-login-contact"
                    name="username"
                    type="text"
                    autoComplete="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    required
                    value={contact}
                    onChange={(e) => {
                      setContact(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder={at.contactPlaceholder}
                    className="relative z-10 w-full min-h-[44px] rounded-xl bg-[#0B0F17] border border-white/10 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="auth-login-password"
                    className="block text-xs font-medium text-slate-300"
                  >
                    {at.passwordLabel}
                  </label>
                  <button
                    type="button"
                    onClick={switchToForgot}
                    className="text-[11px] font-semibold text-teal-400 hover:text-teal-300 transition-colors"
                  >
                    {at.forgotPassword}
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-20" />
                  <input
                    id="auth-login-password"
                    name="password"
                    type={showLoginPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    required
                    minLength={6}
                    value={loginPassword}
                    onChange={(e) => {
                      setLoginPassword(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder={at.passwordPlaceholder}
                    className="relative z-10 w-full min-h-[44px] rounded-xl bg-[#0B0F17] border border-white/10 pl-9 pr-11 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    aria-label={showLoginPassword ? at.hidePassword : at.showPassword}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 z-20 min-h-[34px] min-w-[34px] rounded-lg text-slate-400 hover:text-white flex items-center justify-center transition-colors"
                  >
                    {showLoginPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {typingAdminEmail && (
                  <p className="mt-1.5 text-[11px] text-[#10B981]">
                    Akun Administrator SLive terdeteksi — masukkan kata sandi admin (min. 6 karakter).
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[44px] rounded-xl bg-teal-400 hover:bg-teal-300 disabled:opacity-60 text-[#051314] font-semibold text-sm transition-colors"
              >
                {at.submitLogin}
              </button>
            </form>
          )}

          {mode === 'register' &&
            (registerSuccessMsg ? (
              <div className="space-y-4">
                <div
                  role="status"
                  className="rounded-2xl bg-emerald-500/15 border border-emerald-400/40 p-4 space-y-2"
                >
                  <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span>{at.registerPendingTitle}</span>
                  </div>
                  <p className="text-xs text-emerald-100 leading-relaxed">
                    {registerSuccessMsg}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setRegisterSuccessMsg(null);
                    setErrorMsg(null);
                    setMode('login');
                  }}
                  className="w-full min-h-[44px] rounded-xl bg-teal-400 hover:bg-teal-300 text-[#051314] font-semibold text-sm transition-colors"
                >
                  {at.backToLoginBtn}
                </button>
              </div>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-3">
              {/* Role Selector: Pembeli vs Penjual UMKM */}
              <div>
                <span className="block text-xs font-medium text-slate-300 mb-1.5">
                  {at.roleLabel}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('buyer')}
                    className={`min-h-[42px] px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                      role === 'buyer'
                        ? 'bg-teal-400/15 border-teal-400 text-teal-300'
                        : 'bg-[#0B0F17] border-white/10 text-slate-300'
                    }`}
                  >
                    <User className="w-3.5 h-3.5 shrink-0" />
                    <span>{at.roleBuyer}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('seller')}
                    className={`min-h-[42px] px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                      role === 'seller'
                        ? 'bg-teal-400/15 border-teal-400 text-teal-300'
                        : 'bg-[#0B0F17] border-white/10 text-slate-300'
                    }`}
                  >
                    <Store className="w-3.5 h-3.5 shrink-0" />
                    <span>{at.roleSeller}</span>
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-register-name"
                  className="block text-xs font-medium text-slate-300 mb-1"
                >
                  {at.nameLabel}
                </label>
                <input
                  id="auth-register-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={at.namePlaceholder}
                  className="relative z-10 w-full min-h-[42px] rounded-xl bg-[#0B0F17] border border-white/10 px-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="auth-register-username"
                    className="block text-xs font-medium text-slate-300 mb-1"
                  >
                    {at.usernameLabel}
                  </label>
                  <input
                    id="auth-register-username"
                    type="text"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="@umkm_kepri"
                    className="relative z-10 w-full min-h-[42px] rounded-xl bg-[#0B0F17] border border-white/10 px-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
                  />
                </div>
                <div>
                  <label
                    htmlFor="auth-register-city"
                    className="block text-xs font-medium text-slate-300 mb-1"
                  >
                    {at.cityLabel}
                  </label>
                  <div className="relative">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none z-20" />
                    <select
                      id="auth-register-city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="relative z-10 w-full min-h-[42px] rounded-xl bg-[#0B0F17] border border-white/10 pl-8 pr-2 text-xs text-white focus:outline-none focus:border-teal-400"
                    >
                      {KEPRI_CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-register-handle"
                  className="block text-xs font-medium text-slate-300 mb-1"
                >
                  {at.smessagingHandleLabel}
                </label>
                <input
                  id="auth-register-handle"
                  type="text"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  value={smessagingHandle}
                  onChange={(e) => setSmessagingHandle(e.target.value)}
                  placeholder={at.smessagingHandlePlaceholder}
                  className="relative z-10 w-full min-h-[42px] rounded-xl bg-[#0B0F17] border border-white/10 px-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-register-contact"
                  className="block text-xs font-medium text-slate-300 mb-1"
                >
                  {at.contactLabel}
                </label>
                <input
                  id="auth-register-contact"
                  type="text"
                  autoComplete="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder={at.contactPlaceholder}
                  className="relative z-10 w-full min-h-[42px] rounded-xl bg-[#0B0F17] border border-white/10 px-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-register-password"
                  className="block text-xs font-medium text-slate-300 mb-1"
                >
                  {at.passwordLabel}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-20" />
                  <input
                    id="auth-register-password"
                    name="new-password"
                    type={showRegisterPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    required
                    minLength={6}
                    value={registerPassword}
                    onChange={(e) => {
                      setRegisterPassword(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder={at.passwordPlaceholder}
                    className="relative z-10 w-full min-h-[42px] rounded-xl bg-[#0B0F17] border border-white/10 pl-9 pr-11 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegisterPassword((prev) => !prev)}
                    aria-label={showRegisterPassword ? at.hidePassword : at.showPassword}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 z-20 min-h-[34px] min-w-[34px] rounded-lg text-slate-400 hover:text-white flex items-center justify-center transition-colors"
                  >
                    {showRegisterPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[44px] rounded-xl bg-teal-400 hover:bg-teal-300 disabled:opacity-60 text-[#051314] font-semibold text-sm transition-colors"
              >
                {at.submitRegister}
              </button>
            </form>
            ))}

          {mode === 'forgot' && (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div className="rounded-xl bg-[#0B0F17] border border-white/[0.08] p-3.5 flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed">
                <KeyRound className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                <span>
                  {lang === 'en'
                    ? 'Enter your registered email address to receive an official password reset link.'
                    : 'Masukkan alamat email terdaftar (atau nomor WhatsApp) untuk menerima tautan reset kata sandi resmi SLive.'}
                </span>
              </div>

              <div>
                <label
                  htmlFor="auth-forgot-contact"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  {at.resetContactLabel}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-20" />
                  <input
                    id="auth-forgot-contact"
                    name="email"
                    type="text"
                    autoComplete="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    required
                    value={resetContact}
                    onChange={(e) => {
                      setResetContact(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                      if (resetFeedback) setResetFeedback(null);
                    }}
                    placeholder={at.contactPlaceholder}
                    className="relative z-10 w-full min-h-[44px] rounded-xl bg-[#0B0F17] border border-white/10 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
                  />
                </div>
              </div>

              {resetFeedback && (
                <div
                  role="status"
                  className={`rounded-xl border px-3.5 py-3 text-xs leading-relaxed flex items-start gap-2 ${
                    resetFeedback.ok
                      ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                      : 'bg-cyan-500/15 border-cyan-400/35 text-cyan-200'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{resetFeedback.message}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[44px] rounded-xl bg-[#10B981] hover:bg-emerald-400 disabled:opacity-60 text-[#051314] font-bold text-sm transition-colors"
              >
                {submitting ? at.resetSubmitting : at.resetSubmit}
              </button>
            </form>
          )}

          <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5 text-center pt-1">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-400 shrink-0" />
            <span>PT Media Samudera Kepri · SMessaging Ecosystem Auth</span>
          </p>
        </div>
      </div>
    </div>
  );
}
