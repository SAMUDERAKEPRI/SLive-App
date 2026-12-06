import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Store,
  TrendingUp,
} from 'lucide-react';
import { SAMUDERA_NEWS_URL, SMESSAGING_URL } from '../data/mockSliveData';
import { UI_TEXT } from '../i18n/translations';
import type { Language, MainTab } from '../types/slive';
import { SafeImage } from './SafeImage';

interface EcosystemPageProps {
  lang: Language;
  onNavigateTab: (tab: MainTab) => void;
  onOpenSmessaging: () => void;
}

export function EcosystemPage({
  lang,
  onNavigateTab,
  onOpenSmessaging,
}: EcosystemPageProps) {
  const eco = UI_TEXT[lang].ecosystem;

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

  return (
    <section
      aria-label={eco.sectionAria}
      className="w-full max-w-6xl mx-auto px-4 lg:px-6 py-6 lg:py-10 space-y-10 overflow-x-hidden"
    >
      {/* Hero Summary */}
      <div className="rounded-3xl bg-[#131924] border border-white/[0.08] p-6 sm:p-8 lg:p-10 min-w-0">
        <div className="max-w-3xl min-w-0">
          <p className="text-xs sm:text-sm font-semibold text-[#06B6D4]">{eco.kicker}</p>
          <h1 className="mt-2 text-2xl sm:text-4xl font-bold text-white tracking-tight leading-tight text-balance">
            {eco.heroTitle}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
            {eco.heroDescPrefix}{' '}
            <span className="text-white font-medium break-words">
              samuderakepri.co.id → app.smessaging.web.id → live.smessaging.web.id
            </span>{' '}
            {eco.heroDescSuffix}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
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
            <a
              href={SMESSAGING_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onOpenSmessaging}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-white/15 hover:border-teal-400/50 text-slate-200 hover:text-teal-300 text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <span>{eco.openSmessaging}</span>
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* 3-Layer Ecosystem Architecture */}
      <div>
        <div className="mb-5">
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {eco.archTitle}
          </h2>
          <p className="mt-1 text-sm text-slate-400">{eco.archSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr_auto_1fr] gap-4 items-stretch">
          {eco.pillars.map((pillar, index) => {
            const meta = pillarMeta[index];
            return (
              <div key={pillar.step} className="contents">
                <article className="rounded-2xl bg-[#131924] border border-white/[0.08] p-5 sm:p-6 flex flex-col justify-between min-w-0">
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

                    <h3 className="mt-3 text-lg font-bold text-white truncate">{pillar.domain}</h3>
                    <p className="text-xs font-medium text-slate-400 mt-0.5 truncate">
                      {pillar.role}
                    </p>

                    <p className="mt-3 text-sm text-slate-300 leading-relaxed">{pillar.summary}</p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/[0.06] flex items-center justify-between gap-2 min-w-0">
                    <span className="text-xs text-slate-400 truncate">{pillar.output}</span>
                    {meta.href ? (
                      <a
                        href={meta.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[40px] px-2 text-xs font-semibold text-teal-300 hover:text-teal-200 inline-flex items-center gap-1 shrink-0"
                      >
                        <span>{eco.visitLink}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onNavigateTab('etalase')}
                        className="min-h-[40px] px-2 text-xs font-semibold text-teal-300 hover:text-teal-200 shrink-0"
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

      {/* Readiness & Commercial Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {eco.readinessCards.map((item, idx) => {
          const Icon = readinessIcons[idx];
          return (
            <div
              key={item.title}
              className="rounded-2xl bg-[#131924] border border-white/[0.08] p-5 sm:p-6 min-w-0"
            >
              <div className="w-10 h-10 rounded-xl bg-teal-400/10 border border-teal-400/20 flex items-center justify-center text-teal-300">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-bold text-white">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">{item.detail}</p>
            </div>
          );
        })}
      </div>

      {/* Project Readiness Checklist */}
      <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-6 sm:p-7 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/[0.08] min-w-0">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-white">{eco.checklistTitle}</h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5 break-words">
              {eco.checklistSubtitle}
            </p>
          </div>
          <span className="text-xs font-medium text-[#06B6D4] shrink-0">
            PT Media Samudera Kepri
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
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

      {/* Official Brand Assets Showcase */}
      <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-6 sm:p-7 min-w-0">
        <div className="pb-4 border-b border-white/[0.08]">
          <h2 className="text-lg font-bold text-white">{eco.brandTitle}</h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">{eco.brandSubtitle}</p>
        </div>

        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {eco.brandAssets.map((asset, idx) => {
            const meta = brandAssetMeta[idx];
            return (
              <div
                key={meta.src}
                className="rounded-xl border border-white/[0.08] bg-[#0B0F17] p-3 flex flex-col items-center text-center min-w-0"
              >
                <div
                  className={`w-full aspect-square max-w-[112px] rounded-xl overflow-hidden border border-white/10 flex items-center justify-center ${meta.surface}`}
                >
                  <SafeImage
                    src={meta.src}
                    alt={asset.title}
                    fallbackLabel={asset.title}
                    className="w-full h-full object-contain p-2"
                  />
                </div>
                <p className="mt-3 text-xs font-semibold text-white truncate w-full">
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

      {/* Compact Horizontal Ecosystem Footer (Scrolls normally inside Tentang Ekosistem only) */}
      <footer className="pt-6 border-t border-white/[0.08]">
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

        <p className="mt-3 text-[11px] text-slate-400 text-center">
          © 2026 PT Media Samudera Kepri
        </p>
      </footer>
    </section>
  );
}
