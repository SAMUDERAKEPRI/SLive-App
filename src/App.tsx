import { useEffect, useRef, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { EcosystemPage } from './components/EcosystemPage';
import { EtalaseGrid } from './components/EtalaseGrid';
import { LiveGrid } from './components/LiveGrid';
import { Navbar } from './components/Navbar';
import { OfflineIndicator } from './components/PWAStatus';
import { ProductDrawer } from './components/ProductDrawer';
import { SafeImage } from './components/SafeImage';
import { Sidebar } from './components/Sidebar';
import { SmessagingPreviewToast } from './components/SmessagingPreviewToast';
import { VideoFeed } from './components/VideoFeed';
import { SAMUDERA_NEWS_URL, SMESSAGING_URL } from './data/mockSliveData';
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
  const [etalaseSearch, setEtalaseSearch] = useState('');
  const [inspectedProduct, setInspectedProduct] = useState<UmkmProduct | null>(null);
  const [dataSaverMode, setDataSaverMode] = useState(false);
  const [smessagingPreview, setSmessagingPreview] = useState<{
    visible: boolean;
    product: UmkmProduct | null;
    variant: ProductVariant | null;
  }>({ visible: false, product: null, variant: null });

  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage write errors
    }
  }, [lang]);

  const handleSelectTab = (tab: MainTab) => {
    setActiveTab(tab);
    mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSidebarSearch = (query: string) => {
    setEtalaseSearch(query);
    if (activeTab !== 'etalase') {
      setActiveTab('etalase');
      mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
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

  const isImmersiveFeed = activeTab === 'foryou';

  return (
    <div
      className={`bg-[#0B0F17] text-[#F1F5F9] flex flex-col lg:flex-row overflow-x-hidden ${
        isImmersiveFeed
          ? 'h-[100dvh] overflow-hidden'
          : 'max-lg:h-[100dvh] max-lg:overflow-hidden lg:min-h-[100dvh]'
      }`}
    >
      {/* Desktop Fixed Left Sidebar (>= 1024px) */}
      <Sidebar
        lang={lang}
        activeTab={activeTab}
        searchQuery={etalaseSearch}
        onSearchSubmit={handleSidebarSearch}
        onChangeLang={setLang}
        onSelectTab={handleSelectTab}
        onOpenSmessaging={() => handleOpenSmessaging(null)}
      />

      {/* Mobile & Tablet Top Header (< 1024px) */}
      <Navbar
        lang={lang}
        activeTab={activeTab}
        onChangeLang={setLang}
        onSelectTab={handleSelectTab}
        onOpenSmessaging={() => handleOpenSmessaging(null)}
      />

      {/* Main Content Shell */}
      <main
        ref={mainRef}
        className={
          isImmersiveFeed
            ? 'flex-1 min-w-0 min-h-0 overflow-hidden'
            : 'flex-1 min-w-0 flex flex-col max-lg:min-h-0 max-lg:overflow-y-auto overscroll-y-contain overflow-x-hidden'
        }
      >
        {activeTab === 'foryou' && (
          <VideoFeed
            lang={lang}
            dataSaverMode={dataSaverMode}
            onToggleDataSaver={() => setDataSaverMode((prev) => !prev)}
            onOpenSmessaging={(product, variant) => handleOpenSmessaging(product, variant)}
          />
        )}

        {activeTab === 'live' && (
          <LiveGrid
            lang={lang}
            dataSaverMode={dataSaverMode}
            onToggleDataSaver={() => setDataSaverMode((prev) => !prev)}
            onOpenSmessaging={(product, variant) => handleOpenSmessaging(product, variant)}
          />
        )}

        {activeTab === 'etalase' && (
          <EtalaseGrid
            lang={lang}
            searchQuery={etalaseSearch}
            onSearchChange={setEtalaseSearch}
            onInspectProduct={setInspectedProduct}
            onOpenSmessaging={(product, variant) => handleOpenSmessaging(product, variant)}
          />
        )}

        {activeTab === 'ekosistem' && (
          <EcosystemPage
            lang={lang}
            onNavigateTab={handleSelectTab}
            onOpenSmessaging={() => handleOpenSmessaging(null)}
          />
        )}

        {/* Symmetrical Ecosystem Logo & Domain Footer */}
        {!isImmersiveFeed && (
          <footer className="mt-auto border-t border-white/[0.08] bg-[#0B0F17] py-6">
            <div className="max-w-6xl mx-auto px-4 lg:px-6 flex flex-col items-center gap-4">
              <div className="w-full flex flex-col md:flex-row items-center justify-center gap-3 md:gap-8 text-xs text-slate-300">
                <a
                  href={SAMUDERA_NEWS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-[228px] md:w-auto min-h-[44px] flex items-center gap-2.5 hover:text-teal-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-lg"
                >
                  <SafeImage
                    src="/brand/iconsk.webp"
                    alt="Logo Samudera Kepri"
                    fallbackLabel="SK"
                    fallbackVariant="avatar"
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
                  className="w-[228px] md:w-auto min-h-[44px] flex items-center gap-2.5 hover:text-teal-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-lg"
                >
                  <SafeImage
                    src="/brand/02.png"
                    alt="Logo SMessaging"
                    fallbackLabel="SM"
                    fallbackVariant="avatar"
                    className="w-8 h-8 rounded-lg object-cover shrink-0 border border-white/15 bg-white"
                  />
                  <span className="font-medium tracking-tight whitespace-nowrap">
                    app.smessaging.web.id
                  </span>
                </a>

                <button
                  type="button"
                  onClick={() => handleSelectTab('foryou')}
                  className="w-[228px] md:w-auto min-h-[44px] flex items-center gap-2.5 hover:text-teal-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-lg text-left"
                >
                  <SafeImage
                    src="/brand/favicon-1.png"
                    alt="Logo SLive"
                    fallbackLabel="SL"
                    fallbackVariant="avatar"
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
      </main>

      {/* Mobile Fixed 4-Tab Bottom Navigation Bar (< 768px) */}
      <BottomNav lang={lang} activeTab={activeTab} onSelectTab={handleSelectTab} />

      {/* Product Detail Inspection Bottom Sheet / Drawer */}
      <ProductDrawer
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
