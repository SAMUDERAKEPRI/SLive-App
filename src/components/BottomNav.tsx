import { Layers, PlaySquare, Radio, ShoppingBag } from 'lucide-react';
import { UI_TEXT } from '../i18n/translations';
import type { Language, MainTab } from '../types/slive';

interface BottomNavProps {
  lang: Language;
  activeTab: MainTab;
  onSelectTab: (tab: MainTab) => void;
}

export function BottomNav({ lang, activeTab, onSelectTab }: BottomNavProps) {
  const t = UI_TEXT[lang];

  const items: { id: MainTab; label: string; icon: typeof PlaySquare }[] = [
    { id: 'foryou', label: t.tabs.foryou, icon: PlaySquare },
    { id: 'live', label: t.tabs.liveMobile, icon: Radio },
    { id: 'etalase', label: t.tabs.etalaseMobile, icon: ShoppingBag },
    { id: 'ekosistem', label: t.tabs.ekosistemMobile, icon: Layers },
  ];

  return (
    <nav
      aria-label={t.nav.bottomAria}
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 pb-[env(safe-area-inset-bottom)] bg-[#0B0F17]/95 backdrop-blur-md border-t border-white/[0.08]"
    >
      <div className="h-16 grid grid-cols-4 items-center px-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[48px] min-w-[44px] w-full flex flex-col items-center justify-center rounded-xl px-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                isActive ? 'text-teal-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="mt-1 text-[11px] font-medium tracking-tight whitespace-nowrap truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
