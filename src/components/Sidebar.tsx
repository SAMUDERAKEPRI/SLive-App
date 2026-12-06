import { ExternalLink, Layers, PlaySquare, Radio, Search, ShoppingBag } from 'lucide-react';
import { SMESSAGING_URL } from '../data/mockSliveData';
import { UI_TEXT } from '../i18n/translations';
import type { Language, MainTab } from '../types/slive';
import { PWAInstallButton } from './PWAStatus';
import { SafeImage } from './SafeImage';

interface SidebarProps {
  lang: Language;
  activeTab: MainTab;
  searchQuery: string;
  onSearchSubmit: (query: string) => void;
  onChangeLang: (lang: Language) => void;
  onSelectTab: (tab: MainTab) => void;
  onOpenSmessaging: () => void;
}

export function Sidebar({
  lang,
  activeTab,
  searchQuery,
  onSearchSubmit,
  onChangeLang,
  onSelectTab,
  onOpenSmessaging,
}: SidebarProps) {
  const t = UI_TEXT[lang];

  const menuItems: { id: MainTab; label: string; icon: typeof PlaySquare }[] = [
    { id: 'foryou', label: t.tabs.foryou, icon: PlaySquare },
    { id: 'live', label: t.tabs.live, icon: Radio },
    { id: 'etalase', label: t.tabs.etalase, icon: ShoppingBag },
    { id: 'ekosistem', label: t.tabs.ekosistem, icon: Layers },
  ];

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(searchQuery);
  };

  return (
    <aside
      aria-label={t.nav.sidebarAria}
      className="hidden lg:flex lg:flex-col w-[228px] shrink-0 h-[100dvh] sticky top-0 bg-[#0B0F17] border-r border-white/[0.08] p-4 justify-between select-none"
    >
      {/* Top Section: Brand + Search + Vertical Menu */}
      <div className="space-y-5 min-w-0">
        {/* SLive Brand Mark */}
        <button
          type="button"
          onClick={() => onSelectTab('foryou')}
          className="flex items-center gap-2.5 w-full min-h-[44px] px-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl"
        >
          <SafeImage
            src="/brand/favicon-1.png"
            alt="Logo SLive"
            fallbackLabel="S"
            fallbackVariant="avatar"
            className="w-8 h-8 rounded-lg object-cover shrink-0 border border-white/10"
          />
          <span className="font-display text-xl font-extrabold tracking-tight">
            <span className="text-[#06B6D4]">S</span>
            <span className="text-white">Live</span>
          </span>
        </button>

        {/* Compact Sidebar Search Input */}
        <form onSubmit={handleFormSubmit} className="relative">
          <label htmlFor="sidebar-search" className="sr-only">
            {t.etalase.searchLabel}
          </label>
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="sidebar-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchSubmit(e.target.value)}
            placeholder={t.nav.sidebarSearchPlaceholder}
            className="w-full min-h-[40px] rounded-xl bg-[#131924] border border-white/10 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
          />
        </form>

        {/* Vertical Navigation */}
        <nav aria-label={t.nav.mainAria} className="space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full min-h-[44px] px-3 py-2.5 rounded-xl text-sm font-medium flex items-center gap-3 transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                  isActive
                    ? 'bg-teal-400/12 text-teal-300 border border-teal-400/25 font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.05] border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section: ID | EN Toggle + Install + SMessaging CTA */}
      <div className="space-y-2.5 pt-4 border-t border-white/[0.08]">
        <div className="flex items-center justify-between gap-2">
          <div
            role="group"
            aria-label={t.nav.languageAria}
            className="inline-flex items-center rounded-lg bg-[#131924] border border-white/10 p-0.5 flex-1"
          >
            <button
              type="button"
              onClick={() => onChangeLang('id')}
              aria-pressed={lang === 'id'}
              className={`flex-1 min-h-[34px] px-2 py-1 rounded-md text-[11px] font-bold transition-colors ${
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
              className={`flex-1 min-h-[34px] px-2 py-1 rounded-md text-[11px] font-bold transition-colors ${
                lang === 'en'
                  ? 'bg-[#06B6D4] text-[#051314]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              EN
            </button>
          </div>
          <PWAInstallButton lang={lang} />
        </div>

        <a
          href={SMESSAGING_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onOpenSmessaging}
          className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#051314] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
        >
          <span>SMessaging</span>
          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </a>
      </div>
    </aside>
  );
}
