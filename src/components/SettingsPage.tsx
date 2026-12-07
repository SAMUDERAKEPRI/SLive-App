import { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Bell,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Coins,
  ExternalLink,
  FileText,
  Globe,
  HelpCircle,
  LogIn,
  Newspaper,
  ShieldCheck,
  SignalLow,
  Store,
  TrendingUp,
  User,
  Volume2,
  VolumeX,
  Wifi,
} from 'lucide-react';
import { isAdminUser } from '../config/operatorConfig';
import { CURRENCIES, SAMUDERA_NEWS_URL, SMESSAGING_URL } from '../data/mockSliveData';
import { UI_TEXT } from '../i18n/translations';
import type {
  CurrencyCode,
  Language,
  MainTab,
  NewProductVideoInput,
  NotificationPrefs,
  ProfileUpdateInput,
  ShortVideoItem,
  SliveUser,
  UmkmProduct,
} from '../types/slive';
import { AnalyticsView } from './AnalyticsView';
import { ProfileView } from './ProfileView';
import { SafeImage } from './SafeImage';
import { UserGuideView } from './UserGuideView';

export type SettingsSubPage =
  | 'main'
  | 'profile'
  | 'analytics'
  | 'guide'
  | 'notifications'
  | 'help'
  | 'legal';

interface SettingsPageProps {
  lang: Language;
  currency: CurrencyCode;
  user: SliveUser | null;
  products: UmkmProduct[];
  videos: ShortVideoItem[];
  likedIds: Record<string, boolean>;
  savedIds: Record<string, boolean>;
  boostedProductIds?: Record<string, boolean>;
  dataSaverMode: boolean;
  defaultMuted: boolean;
  notifPrefs: NotificationPrefs;
  subPage: SettingsSubPage;
  onChangeSubPage: (page: SettingsSubPage) => void;
  onChangeLang: (lang: Language) => void;
  onChangeCurrency: (currency: CurrencyCode) => void;
  onToggleDataSaver: () => void;
  onToggleDefaultMuted: () => void;
  onChangeNotifPrefs: (prefs: NotificationPrefs) => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  onNavigateTab: (tab: MainTab) => void;
  onOpenSmessaging: () => void;
  onInspectProduct: (product: UmkmProduct) => void;
  onAddProductVideo: (input: NewProductVideoInput) => Promise<void>;
  onOpenStudio?: () => void;
  onBoostProducts?: (productIds: string[]) => void;
  onOpenLegalRoute: (route: '/privacy' | '/delete-account') => void;
  onUpdateProfile: (patch: ProfileUpdateInput) => Promise<void>;
  onOpenAdminPanel?: () => void;
}

export function SettingsPage({
  lang,
  currency,
  user,
  products,
  videos,
  likedIds,
  savedIds,
  boostedProductIds,
  dataSaverMode,
  defaultMuted,
  notifPrefs,
  subPage,
  onChangeSubPage,
  onChangeLang,
  onChangeCurrency,
  onToggleDataSaver,
  onToggleDefaultMuted,
  onChangeNotifPrefs,
  onOpenAuth,
  onLogout,
  onNavigateTab,
  onOpenSmessaging,
  onInspectProduct,
  onAddProductVideo,
  onOpenStudio,
  onBoostProducts,
  onOpenLegalRoute,
  onUpdateProfile,
  onOpenAdminPanel,
}: SettingsPageProps) {
  const [openFaq, setOpenFaq] = useState<number>(0);

  const t = UI_TEXT[lang];
  const st = t.settings;
  const eco = t.ecosystem;

  const pillarMeta = [
    {
      href: SAMUDERA_NEWS_URL,
      logoSrc: '/brand/iconsk.webp',
      logoAlt: 'Logo Samudera Kepri',
      logoBg: 'bg-[#091928]',
    },
    {
      href: SMESSAGING_URL,
      logoSrc: '/brand/02.png',
      logoAlt: 'Logo SMessaging',
      logoBg: 'bg-white',
    },
    {
      href: null,
      logoSrc: '/brand/favicon-1.png',
      logoAlt: 'Logo SLive',
      logoBg: 'bg-[#091928]',
    },
  ];

  const readinessIcons = [Store, TrendingUp, ShieldCheck];

  const brandAssetMeta = [
    { src: '/brand/favicon-1.png', surface: 'bg-[#091928]' },
    { src: '/brand/favicon-2.png', surface: 'bg-[#091928]' },
    { src: '/brand/favicon-p-1.png', surface: 'bg-white' },
    { src: '/brand/favicon-p-2.png', surface: 'bg-white' },
  ];

  const faqs =
    lang === 'en'
      ? [
          {
            q: 'How do MSMEs join the 1,000 Kepri MSME Pilot Program?',
            a: 'Sign in or register as an MSME Seller in Settings, enter your Kepri city and store details, then use "+ Add Product / Video" in your Profile to publish directly to the Showcase and For You feed.',
          },
          {
            q: 'What are the Halal & P-IRT requirements for Trust Passport?',
            a: 'Food and beverage MSMEs such as VINANA Chips display their official Halal Indonesia ID and municipal P-IRT certificate number so buyers in Kepri, Indonesia, and Batam–Singapore can purchase confidently.',
          },
          {
            q: 'How does SMessaging auto-order conversion work?',
            a: 'Tapping "Buy / Chat Seller on SMessaging" pre-fills the chosen product name, flavor/weight variant, and price directly into https://app.smessaging.web.id/ and copies the message to your clipboard.',
          },
        ]
      : [
          {
            q: 'Bagaimana cara mendaftar Program Pilot 1.000 UMKM Kepri?',
            a: 'Masuk atau daftar sebagai Penjual UMKM di tab Pengaturan, lengkapi kota asal di Kepri, lalu tekan "+ Tambah Produk / Video" pada Profil untuk langsung menerbitkan produk ke Etalase dan For You.',
          },
          {
            q: 'Apa syarat sertifikasi Halal & P-IRT di Paspor Kepercayaan?',
            a: 'Pelaku kuliner seperti VINANA Chips mencantumkan nomor Halal Indonesia dan izin P-IRT resmi agar pembeli di Kepri, Nusantara, maupun Batam–Singapura yakin bertransaksi.',
          },
          {
            q: 'Bagaimana alur pesan otomatis ke SMessaging bekerja?',
            a: 'Saat mengetuk "Beli / Chat Penjual di SMessaging", sistem menyusun pesan otomatis berisi nama produk, varian rasa/berat, dan harga ke https://app.smessaging.web.id/ sekaligus menyalinnya ke clipboard.',
          },
        ];

  if (subPage === 'profile' && user) {
    return (
      <section aria-label={st.sectionAria} className="w-full max-w-6xl mx-auto px-3 sm:px-4 lg:px-6 py-5 lg:py-8 overflow-x-hidden">
        <ProfileView
          lang={lang}
          currency={currency}
          user={user}
          products={products}
          videos={videos}
          likedIds={likedIds}
          savedIds={savedIds}
          boostedProductIds={boostedProductIds}
          onBack={() => onChangeSubPage('main')}
          onOpenAnalytics={() => onChangeSubPage('analytics')}
          onOpenStudio={onOpenStudio}
          onLogout={() => {
            onLogout();
            onChangeSubPage('main');
          }}
          onInspectProduct={onInspectProduct}
          onJumpToForYou={() => onNavigateTab('foryou')}
          onAddProductVideo={onAddProductVideo}
          onBoostProducts={onBoostProducts}
          onUpdateProfile={onUpdateProfile}
          onOpenAdminPanel={isAdminUser(user) ? onOpenAdminPanel : undefined}
        />
      </section>
    );
  }

  if (subPage === 'guide') {
    return (
      <section aria-label={lang === 'en' ? 'SLive User Guide' : 'Panduan Penggunaan SLive'} className="w-full max-w-4xl mx-auto px-3 sm:px-4 lg:px-6 py-5 lg:py-8 overflow-x-hidden">
        <UserGuideView
          lang={lang}
          onBack={() => onChangeSubPage('main')}
          onNavigateTab={onNavigateTab}
        />
      </section>
    );
  }

  if (subPage === 'analytics') {
    return (
      <section aria-label={st.sectionAria} className="w-full max-w-6xl mx-auto px-3 sm:px-4 lg:px-6 py-5 lg:py-8 overflow-x-hidden">
        <AnalyticsView
          lang={lang}
          currency={currency}
          totalProducts={products.length}
          totalVideos={videos.length}
          onBack={() => onChangeSubPage(user ? 'profile' : 'main')}
        />
      </section>
    );
  }

  if (subPage === 'notifications') {
    return (
      <section aria-label={st.notifTitle} className="w-full max-w-4xl mx-auto px-3 sm:px-4 lg:px-6 py-5 lg:py-8 space-y-6 overflow-x-hidden">
        <button
          type="button"
          onClick={() => onChangeSubPage('main')}
          className="min-h-[40px] px-3 rounded-xl bg-[#131924] border border-white/10 text-xs font-semibold text-slate-200 hover:text-white inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{st.backButton}</span>
        </button>

        <div>
          <h2 className="text-xl font-bold text-white">{st.notifTitle}</h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">{st.notifDesc}</p>
        </div>

        <div className="rounded-2xl bg-[#131924] border border-white/[0.08] divide-y divide-white/[0.06]">
          <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white">{st.notifLiveLabel}</p>
              <p className="text-xs text-slate-400 mt-0.5">{st.notifLiveDesc}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={notifPrefs.liveAlerts}
              onClick={() =>
                onChangeNotifPrefs({ ...notifPrefs, liveAlerts: !notifPrefs.liveAlerts })
              }
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                notifPrefs.liveAlerts ? 'bg-teal-400' : 'bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${
                  notifPrefs.liveAlerts ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white">{st.autoplayLabel}</p>
              <p className="text-xs text-slate-400 mt-0.5">{st.autoplayDesc}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={notifPrefs.autoPlayVideos}
              onClick={() =>
                onChangeNotifPrefs({ ...notifPrefs, autoPlayVideos: !notifPrefs.autoPlayVideos })
              }
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                notifPrefs.autoPlayVideos ? 'bg-[#06B6D4]' : 'bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${
                  notifPrefs.autoPlayVideos ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (subPage === 'help') {
    return (
      <section aria-label={st.helpTitle} className="w-full max-w-4xl mx-auto px-3 sm:px-4 lg:px-6 py-5 lg:py-8 space-y-5 overflow-x-hidden">
        <button
          type="button"
          onClick={() => onChangeSubPage('main')}
          className="min-h-[40px] px-3 rounded-xl bg-[#131924] border border-white/10 text-xs font-semibold text-slate-200 hover:text-white inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{st.backButton}</span>
        </button>

        <div>
          <h2 className="text-xl font-bold text-white">{st.helpTitle}</h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">{st.helpDesc}</p>
        </div>

        <button
          type="button"
          onClick={() => onChangeSubPage('guide')}
          className="w-full rounded-2xl bg-[#131924] border border-[#10B981]/35 hover:border-[#10B981] p-4 flex items-center justify-between gap-3 text-left transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#10B981]/15 border border-[#10B981]/35 flex items-center justify-center text-[#10B981] shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-white truncate">
                {lang === 'en'
                  ? 'Open Complete SLive Guide (Buyers & MSMEs)'
                  : 'Panduan Penggunaan SLive (Pembeli & UMKM)'}
              </p>
              <p className="text-xs text-slate-400 truncate">
                {lang === 'en'
                  ? 'Step-by-step guide with visual previews and PDF export'
                  : 'Langkah lengkap Pembeli & Penjual UMKM + ekspor PDF'}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#10B981] shrink-0" />
        </button>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={faq.q}
                className="rounded-2xl bg-[#131924] border border-white/[0.08] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full p-4 text-left flex items-center justify-between gap-3 text-sm font-semibold text-white"
                >
                  <span>{faq.q}</span>
                  <ChevronRight
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-90 text-teal-300' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="px-4 pb-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  if (subPage === 'legal') {
    return (
      <section aria-label={st.legalTitle} className="w-full max-w-4xl mx-auto px-3 sm:px-4 lg:px-6 py-5 lg:py-8 space-y-5 overflow-x-hidden">
        <button
          type="button"
          onClick={() => onChangeSubPage('main')}
          className="min-h-[40px] px-3 rounded-xl bg-[#131924] border border-white/10 text-xs font-semibold text-slate-200 hover:text-white inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{st.backButton}</span>
        </button>

        <div>
          <h2 className="text-xl font-bold text-white">{st.legalTitle}</h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">{st.legalDesc}</p>
        </div>

        <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-5 space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <p>
            <strong className="text-white">PT Media Samudera Kepri</strong>{' '}
            {lang === 'en'
              ? 'operates SLive (live.smessaging.web.id) in compliance with Indonesian Electronic System Operator (PSE) standards, integrating regional news, encrypted messaging, and verified MSME commerce.'
              : 'mengoperasikan SLive (live.smessaging.web.id) sesuai standar Penyelenggara Sistem Elektronik (PSE) di Indonesia, menyatukan portal berita daerah, pesan instan, dan etalase UMKM terverifikasi.'}
          </p>
          <p>
            {lang === 'en'
              ? 'Official Privacy & Data Deletion Support: support@smessaging.web.id'
              : 'Kontak Resmi Privasi & Penghapusan Data: support@smessaging.web.id'}
          </p>

          <div className="pt-2 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onOpenLegalRoute('/privacy')}
              className="min-h-[42px] px-4 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#051314] text-xs font-bold transition-colors"
            >
              {st.openPrivacyRoute}
            </button>
            <button
              type="button"
              onClick={() => onOpenLegalRoute('/delete-account')}
              className="min-h-[42px] px-4 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-white text-xs font-semibold transition-colors"
            >
              {st.openDeleteRoute}
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label={st.sectionAria}
      className="w-full max-w-6xl mx-auto px-3 sm:px-4 lg:px-6 py-5 lg:py-8 space-y-7 overflow-x-hidden"
    >
      {/* Page Title */}
      <div className="min-w-0">
        <p className="text-xs font-semibold text-[#06B6D4]">
          Platform Resmi PT Media Samudera Kepri (SLive v1.0.0)
        </p>
        <h1 className="mt-0.5 text-xl sm:text-3xl font-bold text-white tracking-tight">
          {st.pageTitle}
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-400 max-w-2xl">{st.pageSubtitle}</p>
      </div>

      {/* TOP ACCOUNT CARD (Login/Register OR Logged-in Profile Shortcut) */}
      <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-4 sm:p-5 min-w-0">
        {user ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-w-0">
            <div className="flex items-center gap-3.5 min-w-0">
              <SafeImage
                src={user.avatar}
                alt={user.name}
                fallbackLabel={user.name}
                fallbackVariant="avatar"
                className="w-12 h-12 rounded-full object-cover object-top border-2 border-teal-400/60 shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <p className="text-sm sm:text-base font-bold text-white truncate">{user.name}</p>
                  {user.verified && <BadgeCheck className="w-4 h-4 text-teal-400 shrink-0" />}
                </div>
                <p className="text-xs text-[#06B6D4] truncate">
                  {user.username} · {user.city}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {isAdminUser(user) && onOpenAdminPanel && (
                <button
                  type="button"
                  onClick={onOpenAdminPanel}
                  className="min-h-[42px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#051314] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Masuk Panel Admin</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onChangeSubPage('profile')}
                className="min-h-[42px] px-4 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#051314] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                <User className="w-4 h-4 shrink-0" />
                <span>{t.profile.openProfile}</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeSubPage('analytics')}
                className="min-h-[42px] px-3.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <BarChart3 className="w-4 h-4 text-[#06B6D4] shrink-0" />
                <span>{t.profile.openAnalytics}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-w-0">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-full bg-[#06B6D4]/15 border border-[#06B6D4]/30 flex items-center justify-center text-[#67E8F9] shrink-0">
                <User className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <p className="text-sm sm:text-base font-bold text-white">{t.auth.loginCta}</p>
                <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">
                  {t.auth.loginSubtitle}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenAuth}
                className="min-h-[44px] px-5 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#051314] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <LogIn className="w-4 h-4 shrink-0" />
                <span>{t.auth.loginCta}</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeSubPage('analytics')}
                className="min-h-[44px] px-3.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <BarChart3 className="w-4 h-4 text-[#06B6D4] shrink-0" />
                <span>{t.profile.openAnalytics}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* SECTION A: Pengaturan Aplikasi (Bahasa, Mata Uang Lintas Batas, Hemat Kuota, Suara Default) */}
      <div className="rounded-2xl bg-[#131924] border border-white/[0.08] overflow-hidden min-w-0">
        <div className="px-4 sm:px-6 py-4 border-b border-white/[0.08]">
          <h2 className="text-sm sm:text-base font-bold text-white">{st.appSectionTitle}</h2>
        </div>

        <div className="divide-y divide-white/[0.06]">
          {/* 1. Bahasa (ID | EN) */}
          <div className="px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#06B6D4]/15 border border-[#06B6D4]/30 flex items-center justify-center text-[#67E8F9] shrink-0">
                <Globe className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">{st.languageLabel}</p>
                <p className="text-xs text-slate-400 mt-0.5">{st.languageDesc}</p>
              </div>
            </div>

            <div
              role="group"
              aria-label={t.nav.languageAria}
              className="inline-flex items-center rounded-xl bg-[#0B0F17] border border-white/10 p-1 shrink-0 self-start sm:self-auto"
            >
              <button
                type="button"
                onClick={() => onChangeLang('id')}
                aria-pressed={lang === 'id'}
                className={`min-h-[36px] px-3.5 rounded-lg text-xs font-bold transition-colors ${
                  lang === 'id'
                    ? 'bg-[#06B6D4] text-[#051314]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                aria-pressed={lang === 'en'}
                className={`min-h-[36px] px-3.5 rounded-lg text-xs font-bold transition-colors ${
                  lang === 'en'
                    ? 'bg-[#06B6D4] text-[#051314]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                EN
              </button>
            </div>
          </div>

          {/* 2. Mata Uang Lintas Batas (IDR / SGD / MYR / USD) */}
          <div className="px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-teal-400/15 border border-teal-400/30 flex items-center justify-center text-teal-300 shrink-0">
                <Coins className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">{st.currencyLabel}</p>
                <p className="text-xs text-slate-400 mt-0.5">{st.currencyDesc}</p>
              </div>
            </div>

            <div className="inline-flex items-center rounded-xl bg-[#0B0F17] border border-white/10 p-1 shrink-0 self-start sm:self-auto">
              {CURRENCIES.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeCurrency(code)}
                  aria-pressed={currency === code}
                  className={`min-h-[36px] px-2.5 sm:px-3 rounded-lg text-xs font-bold tabular-nums transition-colors ${
                    currency === code
                      ? 'bg-teal-400 text-[#051314]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Mode Hemat Kuota */}
          <div className="px-4 sm:px-6 py-4 flex items-center justify-between gap-3 min-w-0">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <div
                className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
                  dataSaverMode
                    ? 'bg-[#06B6D4]/15 border-[#06B6D4]/40 text-[#67E8F9]'
                    : 'bg-white/[0.06] border-white/10 text-slate-300'
                }`}
              >
                {dataSaverMode ? (
                  <SignalLow className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Wifi className="w-4 h-4" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-semibold text-white">{st.dataSaverLabel}</p>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-md tabular-nums ${
                      dataSaverMode
                        ? 'bg-[#06B6D4]/15 text-[#67E8F9]'
                        : 'bg-white/[0.06] text-slate-300'
                    }`}
                  >
                    {dataSaverMode ? t.dataSaver.statusOn : t.dataSaver.statusOff}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">{st.dataSaverDesc}</p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={dataSaverMode}
              aria-label={st.dataSaverLabel}
              onClick={onToggleDataSaver}
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                dataSaverMode ? 'bg-[#06B6D4]' : 'bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${
                  dataSaverMode ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* 4. Bisu / Suara Default Video */}
          <div className="px-4 sm:px-6 py-4 flex items-center justify-between gap-3 min-w-0">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <div
                className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
                  !defaultMuted
                    ? 'bg-teal-400/15 border-teal-400/40 text-teal-300'
                    : 'bg-white/[0.06] border-white/10 text-slate-300'
                }`}
              >
                {defaultMuted ? (
                  <VolumeX className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-semibold text-white">{st.defaultAudioLabel}</p>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                      !defaultMuted
                        ? 'bg-teal-400/15 text-teal-300'
                        : 'bg-white/[0.06] text-slate-300'
                    }`}
                  >
                    {defaultMuted ? st.audioMutedState : st.audioSoundState}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">{st.defaultAudioDesc}</p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={!defaultMuted}
              aria-label={st.defaultAudioLabel}
              onClick={onToggleDefaultMuted}
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                !defaultMuted ? 'bg-teal-400' : 'bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${
                  !defaultMuted ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* SECTION A2: Structured Sub-Pages Menu (Notifikasi, Bantuan UMKM, Privasi & PSE) */}
      <div className="rounded-2xl bg-[#131924] border border-white/[0.08] overflow-hidden min-w-0">
        <div className="px-4 sm:px-6 py-4 border-b border-white/[0.08]">
          <h2 className="text-sm sm:text-base font-bold text-white">{st.subPagesTitle}</h2>
        </div>

        <div className="divide-y divide-white/[0.06]">
          <button
            type="button"
            onClick={() => onChangeSubPage('guide')}
            className="w-full px-4 sm:px-6 py-4 flex items-center justify-between gap-3 hover:bg-white/[0.03] text-left transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#10B981]/15 border border-[#10B981]/35 flex items-center justify-center text-[#10B981] shrink-0">
                <BookOpen className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">
                  {lang === 'en'
                    ? 'SLive User Guide (Buyers & MSMEs)'
                    : 'Panduan Penggunaan SLive (Pembeli & UMKM)'}
                </p>
                <p className="text-xs text-slate-400 truncate">
                  {lang === 'en'
                    ? 'Complete walkthrough for For You, Live, Showcase, SLive Studio & SMessaging'
                    : 'Panduan lengkap For You, Live, Etalase, SLive Studio & SMessaging (+ PDF)'}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#10B981] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onChangeSubPage('notifications')}
            className="w-full px-4 sm:px-6 py-4 flex items-center justify-between gap-3 hover:bg-white/[0.03] text-left transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-teal-400/10 border border-teal-400/25 flex items-center justify-center text-teal-300 shrink-0">
                <Bell className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{st.notifTitle}</p>
                <p className="text-xs text-slate-400 truncate">{st.notifDesc}</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onChangeSubPage('help')}
            className="w-full px-4 sm:px-6 py-4 flex items-center justify-between gap-3 hover:bg-white/[0.03] text-left transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#06B6D4]/10 border border-[#06B6D4]/25 flex items-center justify-center text-[#67E8F9] shrink-0">
                <HelpCircle className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{st.helpTitle}</p>
                <p className="text-xs text-slate-400 truncate">{st.helpDesc}</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onChangeSubPage('legal')}
            className="w-full px-4 sm:px-6 py-4 flex items-center justify-between gap-3 hover:bg-white/[0.03] text-left transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-400/25 flex items-center justify-center text-emerald-300 shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{st.legalTitle}</p>
                <p className="text-xs text-slate-400 truncate">{st.legalDesc}</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>
        </div>
      </div>

      {/* SECTION B: Hubungkan Ekosistem */}
      <div className="space-y-3 min-w-0">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-white">{st.connectSectionTitle}</h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">{st.connectSectionSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <a
            href={SMESSAGING_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onOpenSmessaging}
            className="rounded-2xl bg-[#131924] border border-white/[0.08] hover:border-teal-400/50 p-4 sm:p-5 flex items-center justify-between gap-3 transition-colors min-w-0 group"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <SafeImage
                src="/brand/02.png"
                alt="Logo SMessaging"
                fallbackLabel="SM"
                fallbackVariant="avatar"
                className="w-11 h-11 rounded-xl object-cover bg-white border border-white/15 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-white group-hover:text-teal-300 transition-colors truncate">
                  SMessaging
                </p>
                <p className="text-xs text-[#06B6D4] truncate">app.smessaging.web.id</p>
                <p className="mt-1 text-xs text-slate-400 line-clamp-2">{st.smessagingDesc}</p>
              </div>
            </div>
            <span className="min-h-[38px] px-3 rounded-xl bg-teal-400 text-[#051314] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap">
              <span>{eco.openSmessaging}</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </span>
          </a>

          <a
            href={SAMUDERA_NEWS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-2xl bg-[#131924] border border-white/[0.08] hover:border-teal-400/50 p-4 sm:p-5 flex items-center justify-between gap-3 transition-colors min-w-0 group"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <SafeImage
                src="/brand/iconsk.webp"
                alt="Logo Samudera Kepri"
                fallbackLabel="SK"
                fallbackVariant="avatar"
                className="w-11 h-11 rounded-xl object-cover bg-[#091928] border border-white/15 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-white group-hover:text-teal-300 transition-colors truncate">
                  {st.newsPortalTitle}
                </p>
                <p className="text-xs text-[#06B6D4] truncate">samuderakepri.co.id</p>
                <p className="mt-1 text-xs text-slate-400 line-clamp-2">{st.newsPortalDesc}</p>
              </div>
            </div>
            <span className="min-h-[38px] px-3 rounded-xl bg-white/[0.08] group-hover:bg-white/[0.14] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap">
              <Newspaper className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{st.openPortal}</span>
            </span>
          </a>
        </div>
      </div>

      {/* SECTION C: Tentang Ekosistem & Perusahaan */}
      <div className="space-y-8 pt-2 border-t border-white/[0.08]">
        <div className="rounded-3xl bg-[#131924] border border-white/[0.08] p-5 sm:p-8 min-w-0">
          <div className="max-w-3xl min-w-0">
            <p className="text-xs sm:text-sm font-semibold text-[#06B6D4]">{eco.kicker}</p>
            <h2 className="mt-2 text-xl sm:text-3xl font-bold text-white tracking-tight leading-tight text-balance">
              {eco.heroTitle}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              {eco.heroDescPrefix}{' '}
              <span className="text-white font-medium break-words">
                samuderakepri.co.id → app.smessaging.web.id → live.smessaging.web.id
              </span>{' '}
              {eco.heroDescSuffix}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigateTab('foryou')}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#051314] font-semibold text-sm transition-colors whitespace-nowrap"
              >
                {eco.testForYou}
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('live')}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] text-white font-medium text-sm transition-colors whitespace-nowrap"
              >
                {eco.testLive}
              </button>
            </div>
          </div>
        </div>

        <div>
          <div className="mb-4">
            <h3 className="text-lg sm:text-2xl font-bold text-white tracking-tight">
              {eco.archTitle}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-400">{eco.archSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr_auto_1fr] gap-4 items-stretch">
            {eco.pillars.map((pillar, index) => {
              const meta = pillarMeta[index];
              return (
                <div key={pillar.step} className="contents">
                  <article className="rounded-2xl bg-[#131924] border border-white/[0.08] p-5 flex flex-col justify-between min-w-0">
                    <div className="min-w-0">
                      <div className="flex items-center justify-between gap-2 min-w-0">
                        <span className="text-xs font-semibold text-teal-300 truncate">
                          {pillar.step}
                        </span>
                        <SafeImage
                          src={meta.logoSrc}
                          alt={meta.logoAlt}
                          fallbackLabel={pillar.domain}
                          fallbackVariant="avatar"
                          className={`w-9 h-9 rounded-lg object-cover border border-white/15 shrink-0 ${meta.logoBg}`}
                        />
                      </div>

                      <h4 className="mt-3 text-base sm:text-lg font-bold text-white truncate">
                        {pillar.domain}
                      </h4>
                      <p className="text-xs font-medium text-slate-400 mt-0.5 truncate">
                        {pillar.role}
                      </p>

                      <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {pillar.summary}
                      </p>
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-white/[0.06] flex items-center justify-between gap-2 min-w-0">
                      <span className="text-xs text-slate-400 truncate">{pillar.output}</span>
                      {meta.href ? (
                        <a
                          href={meta.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[38px] px-2 text-xs font-semibold text-teal-300 hover:text-teal-200 inline-flex items-center gap-1 shrink-0"
                        >
                          <span>{eco.visitLink}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onNavigateTab('etalase')}
                          className="min-h-[38px] px-2 text-xs font-semibold text-teal-300 hover:text-teal-200 shrink-0"
                        >
                          {eco.viewShowcase}
                        </button>
                      )}
                    </div>
                  </article>

                  {index < eco.pillars.length - 1 && (
                    <div className="flex items-center justify-center text-teal-400/70 py-1 lg:py-0">
                      <ArrowRight className="hidden lg:block w-5 h-5" aria-hidden="true" />
                      <ArrowDown className="lg:hidden w-5 h-5" aria-hidden="true" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {eco.readinessCards.map((item, idx) => {
            const Icon = readinessIcons[idx];
            return (
              <div
                key={item.title}
                className="rounded-2xl bg-[#131924] border border-white/[0.08] p-5 min-w-0"
              >
                <div className="w-10 h-10 rounded-xl bg-teal-400/10 border border-teal-400/20 flex items-center justify-center text-teal-300">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="mt-3.5 text-base font-bold text-white">{item.title}</h3>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {item.detail}
                </p>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-5 sm:p-6 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-white/[0.08] min-w-0">
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-bold text-white">{eco.checklistTitle}</h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5 break-words">
                {eco.checklistSubtitle}
              </p>
            </div>
            <span className="text-xs font-medium text-[#06B6D4] shrink-0">
              PT Media Samudera Kepri
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
            {eco.checklistItems.map((point) => (
              <div key={point} className="flex items-start gap-2.5 text-slate-200 min-w-0">
                <CheckCircle2
                  className="w-4 h-4 text-teal-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span className="break-words">{point}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-5 sm:p-6 min-w-0">
          <div className="pb-4 border-b border-white/[0.08]">
            <h3 className="text-base sm:text-lg font-bold text-white">{eco.brandTitle}</h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">{eco.brandSubtitle}</p>
          </div>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {eco.brandAssets.map((asset, idx) => {
              const meta = brandAssetMeta[idx];
              return (
                <div
                  key={meta.src}
                  className="rounded-xl border border-white/[0.08] bg-[#0B0F17] p-3 flex flex-col items-center text-center min-w-0"
                >
                  <div
                    className={`w-full aspect-square max-w-[104px] rounded-xl overflow-hidden border border-white/10 flex items-center justify-center ${meta.surface}`}
                  >
                    <SafeImage
                      src={meta.src}
                      alt={asset.title}
                      fallbackLabel={asset.title}
                      className="w-full h-full object-contain p-2"
                    />
                  </div>
                  <p className="mt-2.5 text-xs font-semibold text-white truncate w-full">
                    {asset.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400 truncate w-full">
                    {asset.subtitle}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Compact Horizontal Ecosystem Footer (Renders ONLY at bottom of Settings page, scrolls normally) */}
      <footer className="pt-6 pb-2 border-t border-white/[0.08]">
        <div className="grid grid-cols-3 gap-2 sm:gap-4 items-center max-w-2xl mx-auto">
          <a
            href={SAMUDERA_NEWS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 text-slate-300 hover:text-teal-300 transition-colors min-w-0 px-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
          >
            <SafeImage
              src="/brand/iconsk.webp"
              alt="Logo Samudera Kepri"
              fallbackLabel="SK"
              fallbackVariant="avatar"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg object-cover shrink-0 border border-white/15 bg-[#091928]"
            />
            <span className="text-[10px] sm:text-xs font-medium tracking-tight truncate max-w-full">
              samuderakepri.co.id
            </span>
          </a>

          <a
            href={SMESSAGING_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onOpenSmessaging}
            className="min-h-[44px] flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 text-slate-300 hover:text-teal-300 transition-colors min-w-0 px-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
          >
            <SafeImage
              src="/brand/02.png"
              alt="Logo SMessaging"
              fallbackLabel="SM"
              fallbackVariant="avatar"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg object-cover shrink-0 border border-white/15 bg-white"
            />
            <span className="text-[10px] sm:text-xs font-medium tracking-tight truncate max-w-full">
              app.smessaging.web.id
            </span>
          </a>

          <button
            type="button"
            onClick={() => onNavigateTab('foryou')}
            className="min-h-[44px] flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 text-slate-300 hover:text-teal-300 transition-colors min-w-0 px-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
          >
            <SafeImage
              src="/brand/favicon-1.png"
              alt="Logo SLive"
              fallbackLabel="SL"
              fallbackVariant="avatar"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg object-cover shrink-0 border border-white/15 bg-[#091928]"
            />
            <span className="text-[10px] sm:text-xs font-medium tracking-tight truncate max-w-full">
              live.smessaging.web.id
            </span>
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-[11px] text-slate-400">
          <span>© 2026 Platform Resmi PT Media Samudera Kepri (SLive v1.0.0)</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => onOpenLegalRoute('/privacy')}
            className="hover:text-teal-300 underline"
          >
            /privacy
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => onOpenLegalRoute('/delete-account')}
            className="hover:text-teal-300 underline"
          >
            /delete-account
          </button>
        </div>
      </footer>
    </section>
  );
}
