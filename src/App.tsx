import { useEffect, useState } from 'react';
import {
  ExternalLink,
  Layers,
  PlaySquare,
  Radio,
  ShoppingBag,
} from 'lucide-react';
import { EcosystemView } from './components/EcosystemView';
import { EtalaseView } from './components/EtalaseView';
import { ForYouView } from './components/ForYouView';
import { LiveUmkmView } from './components/LiveUmkmView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAStatus';
import { ProductDetailModal } from './components/ProductDetailModal';
import { SmessagingPreviewToast } from './components/SmessagingPreviewToast';
import { SAMUDERA_NEWS_URL, SMESSAGING_URL } from './data/mockSliveData';
import { UI_TEXT } from './i18n/translations';
import type { Language, MainTab, ProductVariant, UmkmProduct } from './types/slive';

const LANG_STORAGE_KEY = 'slive_lang';

function getInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'id') return saved;
  } catch {
    // Ignore storage access errors in restricted sandboxes
  }
  return 'id';
}

export default function App() {
  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [activeTab, setActiveTab] = useState<MainTab>('foryou');
  const [inspectedProduct, setInspectedProduct] = useState<UmkmProduct | null>(null);
  const [dataSaverMode, setDataSaverMode] = useState(false);
  const [smessagingPreview, setSmessagingPreview] = useState<{
    visible: boolean;
    product: UmkmProduct | null;
    variant: ProductVariant | null;
  }>({ visible: false, product: null, variant: null });

  const t = UI_TEXT[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage write errors
    }
  }, [lang]);

  const primaryTabs: { id: Exclude<MainTab, 'ekosistem'>; label: string; icon: typeof PlaySquare }[] = [
    { id: 'foryou', label: t.tabs.foryou, icon: PlaySquare },
    { id: 'live', label: t.tabs.live, icon: Radio },
    { id: 'etalase', label: t.tabs.etalase, icon: ShoppingBag },
  ];

  const handleSelectTab = (tab: MainTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSmessaging = (
    product?: UmkmProduct | null,
    variant?: ProductVariant | null
  ) => {
    setSmessagingPreview({
      visible: true,
      product: product ?? null,
      variant: variant ?? null,
    });
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-[#F1F5F9] flex flex-col overflow-x-hidden">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 h-14 md:h-16 bg-[#0B0F17]/90 backdrop-blur-md border-b border-white/[0.08]">
        <div className="max-w-6xl mx-auto h-full px-3 sm:px-4 lg:px-6 flex items-center justify-between gap-2 md:gap-6">
          {/* Zone 1: favicon-1.png (32x32 rounded-lg) + SLive Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleSelectTab('foryou')}
            className="flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-lg"
          >
            <img
              src="/brand/favicon-1.png"
              alt="Logo SLive"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg object-cover shrink-0 border border-white/10"
            />
            <span className="font-display text-lg sm:text-xl font-extrabold tracking-tight">
              <span className="text-[#06B6D4]">S</span>
              <span className="text-white">Live</span>
            </span>
          </button>

          {/* Zone 2: Desktop Single-Line Navigation Links */}
          <nav
            aria-label={t.nav.mainAria}
            className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium"
          >
            {primaryTabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectTab(tab.id)}
                  className={`py-1.5 whitespace-nowrap shrink-0 transition-colors border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                    isActive
                      ? 'text-teal-300 border-teal-400 font-semibold'
                      : 'text-slate-300 border-transparent hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleSelectTab('ekosistem')}
              className={`py-1.5 whitespace-nowrap shrink-0 transition-colors border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                activeTab === 'ekosistem'
                  ? 'text-teal-300 border-teal-400 font-semibold'
                  : 'text-slate-300 border-transparent hover:text-white'
              }`}
            >
              {t.tabs.ekosistem}
            </button>
          </nav>

          {/* Zone 3: Language Switcher (ID | EN) + Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Compact Dual Language Toggle */}
            <div
              role="group"
              aria-label={t.nav.languageAria}
              className="inline-flex items-center rounded-lg bg-[#131924] border border-white/10 p-0.5 shrink-0"
            >
              <button
                type="button"
                onClick={() => setLang('id')}
                aria-pressed={lang === 'id'}
                className={`min-h-[34px] px-2 py-1 rounded-md text-[11px] font-bold transition-colors whitespace-nowrap ${
                  lang === 'id'
                    ? 'bg-[#06B6D4] text-[#051314]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
                className={`min-h-[34px] px-2 py-1 rounded-md text-[11px] font-bold transition-colors whitespace-nowrap ${
                  lang === 'en'
                    ? 'bg-[#06B6D4] text-[#051314]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                EN
              </button>
            </div>

            <div className="hidden sm:block">
              <PWAInstallButton lang={lang} />
            </div>

            <button
              type="button"
              onClick={() => handleSelectTab('ekosistem')}
              className={`md:hidden min-h-[38px] px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 flex items-center gap-1 transition-colors ${
                activeTab === 'ekosistem'
                  ? 'bg-teal-400/15 text-teal-300 border border-teal-400/30'
                  : 'bg-white/[0.06] text-slate-200 hover:bg-white/[0.1]'
              }`}
            >
              <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.tabs.ekosistemMobile}</span>
            </button>

            <a
              href={SMESSAGING_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleOpenSmessaging(null)}
              className="min-h-[38px] sm:min-h-[40px] px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#051314] text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1 sm:gap-1.5 transition-colors"
            >
              <span>SMessaging</span>
              <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      {/* Main Content Area (bottom padding on mobile for fixed 3-tab bar) */}
      <main className="flex-1 pb-20 md:pb-10 overflow-x-hidden">
        {activeTab === 'foryou' && (
          <ForYouView
            lang={lang}
            onInspectProduct={setInspectedProduct}
            onOpenSmessaging={(product) => handleOpenSmessaging(product)}
            dataSaverMode={dataSaverMode}
            onToggleDataSaver={() => setDataSaverMode((prev) => !prev)}
          />
        )}
        {activeTab === 'live' && (
          <LiveUmkmView
            lang={lang}
            onInspectProduct={setInspectedProduct}
            onOpenSmessaging={(product) => handleOpenSmessaging(product)}
            dataSaverMode={dataSaverMode}
            onToggleDataSaver={() => setDataSaverMode((prev) => !prev)}
          />
        )}
        {activeTab === 'etalase' && (
          <EtalaseView
            lang={lang}
            onInspectProduct={setInspectedProduct}
            onOpenSmessaging={(product) => handleOpenSmessaging(product)}
          />
        )}
        {activeTab === 'ekosistem' && (
          <EcosystemView
            lang={lang}
            onNavigateTab={handleSelectTab}
            onOpenSmessaging={() => handleOpenSmessaging(null)}
          />
        )}
      </main>

      {/* Symmetrical Ecosystem Logo & Domain Footer */}
      {activeTab !== 'foryou' && (
        <footer className="border-t border-white/[0.08] bg-[#0B0F17] py-6 pb-24 md:pb-6">
          <div className="max-w-6xl mx-auto px-4 lg:px-6 flex flex-col items-center gap-4">
            <div className="w-full flex flex-col md:flex-row items-center justify-center gap-3 md:gap-8 text-xs text-slate-300">
              <a
                href={SAMUDERA_NEWS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-[228px] md:w-auto flex items-center gap-2.5 hover:text-teal-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-lg"
              >
                <img
                  src="/brand/iconsk.webp"
                  alt="Logo Samudera Kepri"
                  className="w-8 h-8 rounded-lg object-cover shrink-0 border border-white/15 bg-[#091928]"
                />
                <span className="font-medium tracking-tight whitespace-nowrap">
                  samuderakepri.co.id
                </span>
              </a>

              <a
                href={SMESSAGING_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleOpenSmessaging(null)}
                className="w-[228px] md:w-auto flex items-center gap-2.5 hover:text-teal-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-lg"
              >
                <img
                  src="/brand/02.png"
                  alt="Logo SMessaging"
                  className="w-8 h-8 rounded-lg object-cover shrink-0 border border-white/15 bg-white"
                />
                <span className="font-medium tracking-tight whitespace-nowrap">
                  app.smessaging.web.id
                </span>
              </a>

              <button
                type="button"
                onClick={() => handleSelectTab('foryou')}
                className="w-[228px] md:w-auto flex items-center gap-2.5 hover:text-teal-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-lg text-left"
              >
                <img
                  src="/brand/favicon-1.png"
                  alt="Logo SLive"
                  className="w-8 h-8 rounded-lg object-cover shrink-0 border border-white/15 bg-[#091928]"
                />
                <span className="font-medium tracking-tight whitespace-nowrap">
                  live.smessaging.web.id
                </span>
              </button>
            </div>

            <p className="text-[11px] text-slate-400 text-center">
              © 2026 PT Media Samudera Kepri
            </p>
          </div>
        </footer>
      )}

      {/* Mobile Fixed Bottom Navigation Bar: 3 Main Tabs */}
      <nav
        aria-label={t.nav.bottomAria}
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-[#0B0F17]/95 backdrop-blur-md border-t border-white/[0.08] grid grid-cols-3 items-center px-2"
      >
        {primaryTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectTab(tab.id)}
              className={`min-h-[48px] flex flex-col items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                isActive ? 'text-teal-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="mt-1 text-[11px] font-medium tracking-tight whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Product Detail Inspection Sheet / Modal */}
      <ProductDetailModal
        lang={lang}
        product={inspectedProduct}
        onClose={() => setInspectedProduct(null)}
        onOpenSmessaging={(product, variant) => handleOpenSmessaging(product, variant)}
      />

      {/* SMessaging Automatic Message Preview Toast */}
      <SmessagingPreviewToast
        lang={lang}
        product={smessagingPreview.product}
        variant={smessagingPreview.variant}
        visible={smessagingPreview.visible}
        onClose={() => setSmessagingPreview((prev) => ({ ...prev, visible: false }))}
      />

      {/* Offline Connectivity Indicator */}
      <OfflineIndicator lang={lang} />
    </div>
  );
}
