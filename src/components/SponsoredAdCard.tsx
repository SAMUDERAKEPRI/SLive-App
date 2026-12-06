import { ArrowDown, Megaphone, Sparkles } from 'lucide-react';
import {
  ADMOB_CONFIG,
  ADMOB_FORYOU_NATIVE_UNIT_ID,
  ADMOB_TEST_MODE,
} from '../config/admobConfig';
import { UI_TEXT } from '../i18n/translations';
import type { Language } from '../types/slive';

interface SponsoredAdCardProps {
  lang: Language;
  slotNumber: number;
  variant?: 'fullscreen' | 'grid';
  onContinue?: () => void;
  onOpen?: () => void;
}

export function SponsoredAdCard({
  lang,
  slotNumber,
  variant = 'fullscreen',
  onContinue,
  onOpen,
}: SponsoredAdCardProps) {
  const at = UI_TEXT[lang].ads;

  if (variant === 'grid') {
    return (
      <article className="rounded-2xl bg-gradient-to-b from-[#132032] via-[#101827] to-[#0B0F17] border border-amber-400/30 overflow-hidden flex flex-col min-w-0">
        <button
          type="button"
          onClick={onOpen}
          className="relative aspect-[9/14] w-full p-4 flex flex-col justify-between text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-400/40 text-[11px] font-bold text-amber-300">
              <Megaphone className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>{at.sponsoredBadge}</span>
            </span>
            {ADMOB_TEST_MODE && (
              <span className="px-2 py-0.5 rounded-md bg-white/[0.08] text-[10px] font-medium text-slate-300">
                TEST
              </span>
            )}
          </div>

          <div className="my-auto py-4 space-y-2.5">
            <div className="w-11 h-11 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-300">
              <Sparkles className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="text-sm font-bold text-white leading-snug">{at.nativeTitle}</h2>
            <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
              {at.nativeDesc}
            </p>
          </div>

          <div className="rounded-xl bg-black/45 border border-white/10 px-2.5 py-2 space-y-0.5">
            <p className="text-[10px] font-semibold text-[#67E8F9] truncate">
              {ADMOB_CONFIG.units.forYouNative.name} · #{slotNumber}
            </p>
            <p className="text-[10px] text-slate-400 font-mono truncate">
              {ADMOB_FORYOU_NATIVE_UNIT_ID}
            </p>
          </div>
        </button>

        <div className="p-3 bg-[#131924] border-t border-white/[0.06] flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-amber-300 truncate">{at.adUnitLabel}</span>
          <span className="text-[11px] text-slate-400 shrink-0">AdMob 9:16</span>
        </div>
      </article>
    );
  }

  return (
    <div className="relative w-full h-full bg-gradient-to-b from-[#0E1726] via-[#0B1220] to-[#070A10] flex flex-col justify-between p-4 sm:p-6 overflow-hidden select-none">
      {/* Subtle Ambient Glow */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-amber-400/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-cyan-500/10 blur-3xl"
        aria-hidden="true"
      />

      {/* Top AdMob Compliance Badge Row */}
      <div className="relative z-10 flex items-center justify-between gap-2 pt-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/45 text-xs font-bold text-amber-300">
          <Megaphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{at.sponsoredBadge}</span>
        </span>

        {ADMOB_TEST_MODE && (
          <span className="px-2.5 py-1 rounded-full bg-white/[0.08] border border-white/15 text-[11px] font-semibold text-slate-200">
            {at.testModePill}
          </span>
        )}
      </div>

      {/* Center 9:16 Native Ad Container */}
      <div className="relative z-10 my-auto w-full max-w-sm mx-auto rounded-3xl bg-[#131924]/90 border border-amber-400/30 p-5 sm:p-6 shadow-2xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-400/15 border border-amber-400/35 flex items-center justify-center text-amber-300 shrink-0">
            <Sparkles className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-amber-300 uppercase tracking-wider">
              Google AdMob Native · 9:16
            </p>
            <h2 className="text-base sm:text-lg font-bold text-white leading-snug">
              {at.nativeTitle}
            </h2>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{at.nativeDesc}</p>

        {/* AdMob Native MediaView Placeholder & Unit Identification */}
        <div className="rounded-2xl bg-[#0B0F17] border border-dashed border-amber-400/35 p-4 space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#67E8F9]">
              {ADMOB_CONFIG.units.forYouNative.name}
            </span>
            <span className="text-[11px] text-slate-400 tabular-nums">Slot #{slotNumber}</span>
          </div>
          <p className="text-[11px] font-mono text-slate-300 break-all">
            {ADMOB_FORYOU_NATIVE_UNIT_ID}
          </p>
          <p className="text-[11px] text-slate-400">{at.nativeSlotNote}</p>
        </div>

        {onContinue && (
          <button
            type="button"
            onClick={onContinue}
            className="w-full min-h-[44px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#111827] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <span>{at.continueFeed}</span>
            <ArrowDown className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Bottom Swipe Prompt */}
      <div className="relative z-10 pb-3 text-center">
        <p className="text-[11px] text-slate-400">{at.swipeHint}</p>
      </div>
    </div>
  );
}
