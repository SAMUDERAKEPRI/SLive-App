import { MessageCircle } from 'lucide-react';
import { SMESSAGING_URL } from '../data/mockSliveData';
import { UI_TEXT } from '../i18n/translations';
import type { Language, MainTab } from '../types/slive';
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

  const tabletTabs: { id: MainTab; label: string }[] = [
    { id: 'foryou', label: t.tabs.foryou },
    { id: 'live', label: t.tabs.live },
    { id: 'etalase', label: t.tabs.etalase },
    { id: 'settings', label: t.tabs.settings },
  ];

  return (
    <header className="print:hidden lg:hidden shrink-0 z-40 pt-[env(safe-area-inset-top)] bg-[#0B0F17]/95 backdrop-blur-md border-b border-white/[0.08]">
      <div className="max-w-6xl mx-auto h-12 md:h-14 px-3 sm:px-4 flex items-center justify-between gap-2">
        {/* Mobile (<768px): Minimal Logo + Wordmark Only */}
        <button
          type="button"
          onClick={() => onSelectTab('foryou')}
          className="flex items-center gap-2 whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-lg"
        >
          <SafeImage
            src="/brand/favicon-1.png"
            alt="Logo SLive"
            fallbackLabel="S"
            fallbackVariant="avatar"
            className="w-7 h-7 rounded-lg object-cover shrink-0 border border-white/10"
          />
          <span className="font-display text-lg font-extrabold tracking-tight">
            <span className="text-[#06B6D4]">S</span>
            <span className="text-white">Live</span>
          </span>
        </button>

        {/* Tablet-only Horizontal Nav (768px - 1023px); Desktop (>=1024px) uses Sidebar */}
        <nav
          aria-label={t.nav.mainAria}
          className="hidden md:flex lg:hidden items-center gap-4 text-xs font-medium min-w-0"
        >
          {tabletTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`py-1.5 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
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

        {/* Tablet-only Controls (hidden on mobile <768px per clean minimal mobile header) */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label={t.nav.languageAria}
            className="inline-flex items-center rounded-full bg-[#131924] border border-white/10 p-0.5 shrink-0"
          >
            <button
              type="button"
              onClick={() => onChangeLang('id')}
              aria-pressed={lang === 'id'}
              className={`min-h-[30px] min-w-[30px] px-2 rounded-full text-[11px] font-bold transition-colors ${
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
              className={`min-h-[30px] min-w-[30px] px-2 rounded-full text-[11px] font-bold transition-colors ${
                lang === 'en'
                  ? 'bg-[#06B6D4] text-[#051314]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              EN
            </button>
          </div>

          <a
            href={SMESSAGING_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onOpenSmessaging}
            aria-label="SMessaging"
            title="SMessaging"
            className="min-h-[36px] px-3 rounded-full bg-teal-400 hover:bg-teal-300 text-[#051314] text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">SMessaging</span>
          </a>
        </div>
      </div>
    </header>
  );
}
