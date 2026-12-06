import { ExternalLink } from 'lucide-react';
import { SMESSAGING_URL } from '../data/mockSliveData';
import { UI_TEXT } from '../i18n/translations';
import type { Language, MainTab } from '../types/slive';
import { PWAInstallButton } from './PWAStatus';
import { SafeImage } from './SafeImage';

interface NavbarProps {
  lang: Language;
  activeTab: MainTab;
  onChangeLang: (lang: Language) => void;
  onSelectTab: (tab: MainTab) => void;
  onOpenSmessaging: () => void;
}

export function Navbar({
  lang,
  activeTab,
  onChangeLang,
  onSelectTab,
  onOpenSmessaging,
}: NavbarProps) {
  const t = UI_TEXT[lang];

  const desktopTabs: { id: MainTab; label: string }[] = [
    { id: 'foryou', label: t.tabs.foryou },
    { id: 'live', label: t.tabs.live },
    { id: 'etalase', label: t.tabs.etalase },
    { id: 'ekosistem', label: t.tabs.ekosistem },
  ];

  return (
    <header className="sticky top-0 z-40 shrink-0 pt-safe bg-[#0B0F17]/90 backdrop-blur-md border-b border-white/[0.08]">
      <div className="max-w-6xl mx-auto h-14 md:h-16 px-3 sm:px-4 lg:px-6 flex items-center justify-between gap-2 md:gap-6">
        {/* Zone 1: Brand Wordmark + Icon */}
        <button
          type="button"
          onClick={() => onSelectTab('foryou')}
          className="flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-lg"
        >
          <SafeImage
            src="/brand/favicon-1.png"
            alt="Logo SLive"
            fallbackLabel="S"
            fallbackVariant="avatar"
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
          className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium min-w-0"
        >
          {desktopTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`py-2 whitespace-nowrap shrink-0 transition-colors border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                  isActive
                    ? 'text-teal-300 border-teal-400 font-semibold'
                    : 'text-slate-300 border-transparent hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language Toggle (ID | EN) & SMessaging CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label={t.nav.languageAria}
            className="inline-flex items-center rounded-lg bg-[#131924] border border-white/10 p-0.5 shrink-0"
          >
            <button
              type="button"
              onClick={() => onChangeLang('id')}
              aria-pressed={lang === 'id'}
              className={`min-h-[36px] min-w-[34px] px-2 py-1 rounded-md text-[11px] font-bold transition-colors whitespace-nowrap ${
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
              className={`min-h-[36px] min-w-[34px] px-2 py-1 rounded-md text-[11px] font-bold transition-colors whitespace-nowrap ${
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

          <a
            href={SMESSAGING_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onOpenSmessaging}
            className="min-h-[40px] px-3 sm:px-3.5 py-2 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#051314] text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
          >
            <span>SMessaging</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  );
}
