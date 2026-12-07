import { useEffect, useState } from 'react';
import { AlertCircle, Chrome, Lock, Mail, MapPin, ShieldCheck, Store, User, X } from 'lucide-react';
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
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [smessagingHandle, setSmessagingHandle] = useState('');
  const [city, setCity] = useState(KEPRI_CITIES[0]);
  const [role, setRole] = useState<UserRole>('seller');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const t = UI_TEXT[lang];
  const at = t.auth;
  const typingAdminEmail = isAdminEmail(contact);

  useEffect(() => {
    if (!open) return;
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
    setSubmitting(true);
    try {
      const user = await sliveDataService.loginWithCredentials({
        contact: contact.trim() || 'umkm.kepri@slive.id',
        password: typingAdminEmail ? password : password || 'slive123',
      });
      onSuccess(user);
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Gagal masuk. Periksa kembali email/WhatsApp dan kata sandi Anda.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const resolvedName = name.trim() || (role === 'seller' ? 'UMKM Mitra Kepri' : 'Anggota SLive Kepri');
      const resolvedContact = contact.trim() || 'umkm.baru@slive.id';
      const user = await sliveDataService.registerUser({
        name: resolvedName,
        username: username.trim() || smessagingHandle.trim() || resolvedName,
        contact: resolvedContact,
        password: password || 'slive123',
        city,
        role,
        smessagingHandle: smessagingHandle.trim() || undefined,
      });
      onSuccess(user);
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal mendaftarkan akun baru.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const user = await sliveDataService.loginWithGoogle(role);
      onSuccess(user);
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal masuk dengan Google.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#131924] border border-white/10 shadow-2xl max-h-[90dvh] flex flex-col overflow-hidden pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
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
                  {at.loginCta}
                </h2>
                <p className="text-[11px] text-slate-400 line-clamp-1">{at.loginSubtitle}</p>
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

          {/* Tabs: Masuk | Daftar */}
          <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl bg-[#0B0F17] p-1 border border-white/[0.08]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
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
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain p-5 space-y-4">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl bg-rose-500/15 border border-rose-400/35 px-3.5 py-2.5 text-xs text-rose-200 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  {at.contactLabel}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={contact}
                    onChange={(e) => {
                      setContact(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder={at.contactPlaceholder}
                    className="w-full min-h-[44px] rounded-xl bg-[#0B0F17] border border-white/10 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  {at.passwordLabel}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="password"
                    required={typingAdminEmail}
                    minLength={typingAdminEmail ? 6 : undefined}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder={at.passwordPlaceholder}
                    className="w-full min-h-[44px] rounded-xl bg-[#0B0F17] border border-white/10 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
                  />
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
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  {at.nameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={at.namePlaceholder}
                  className="w-full min-h-[42px] rounded-xl bg-[#0B0F17] border border-white/10 px-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    {at.usernameLabel}
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="@umkm_kepri"
                    className="w-full min-h-[42px] rounded-xl bg-[#0B0F17] border border-white/10 px-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    {at.cityLabel}
                  </label>
                  <div className="relative">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full min-h-[42px] rounded-xl bg-[#0B0F17] border border-white/10 pl-8 pr-2 text-xs text-white focus:outline-none focus:border-teal-400"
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
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  {at.smessagingHandleLabel}
                </label>
                <input
                  type="text"
                  value={smessagingHandle}
                  onChange={(e) => setSmessagingHandle(e.target.value)}
                  placeholder={at.smessagingHandlePlaceholder}
                  className="w-full min-h-[42px] rounded-xl bg-[#0B0F17] border border-white/10 px-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  {at.contactLabel}
                </label>
                <input
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder={at.contactPlaceholder}
                  className="w-full min-h-[42px] rounded-xl bg-[#0B0F17] border border-white/10 px-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  {at.passwordLabel}
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={at.passwordPlaceholder}
                  className="w-full min-h-[42px] rounded-xl bg-[#0B0F17] border border-white/10 px-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[44px] rounded-xl bg-teal-400 hover:bg-teal-300 disabled:opacity-60 text-[#051314] font-semibold text-sm transition-colors"
              >
                {at.submitRegister}
              </button>
            </form>
          )}

          {/* Divider */}
          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-white/[0.08]" />
            <span className="text-[11px] text-slate-400">{at.orDivider}</span>
            <span className="h-px flex-1 bg-white/[0.08]" />
          </div>

          {/* Google Login Button */}
          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleGoogleSignIn()}
            className="w-full min-h-[44px] px-4 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/15 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Chrome className="w-4 h-4 text-[#06B6D4] shrink-0" aria-hidden="true" />
            <span>{at.googleBtn}</span>
          </button>

          <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5 text-center">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-400 shrink-0" />
            <span>PT Media Samudera Kepri · Verified Ecosystem Auth</span>
          </p>
        </div>
      </div>
    </div>
  );
}
