import { ArrowLeft, Eye, MessageCircle, Radio, TrendingUp } from 'lucide-react';
import { formatCompactNumber, formatCurrency } from '../data/mockSliveData';
import { UI_TEXT } from '../i18n/translations';
import type { CurrencyCode, Language } from '../types/slive';

interface AnalyticsViewProps {
  lang: Language;
  currency: CurrencyCode;
  totalProducts: number;
  totalVideos: number;
  onBack: () => void;
}

const SEVEN_DAY_TREND = [
  { dayId: 'Sen', dayEn: 'Mon', views: 3420, clicks: 410 },
  { dayId: 'Sel', dayEn: 'Tue', views: 4180, clicks: 520 },
  { dayId: 'Rab', dayEn: 'Wed', views: 3960, clicks: 495 },
  { dayId: 'Kam', dayEn: 'Thu', views: 5490, clicks: 685 },
  { dayId: 'Jum', dayEn: 'Fri', views: 6240, clicks: 810 },
  { dayId: 'Sab', dayEn: 'Sat', views: 7850, clicks: 1090 },
  { dayId: 'Min', dayEn: 'Sun', views: 7190, clicks: 945 },
];

export function AnalyticsView({
  lang,
  currency,
  totalProducts,
  totalVideos,
  onBack,
}: AnalyticsViewProps) {
  const t = UI_TEXT[lang];
  const at = t.analytics;
  const maxViews = Math.max(...SEVEN_DAY_TREND.map((d) => d.views));

  const totalViews = 38330 + totalVideos * 420;
  const livePeak = 1845;
  const smessagingClicks = 4955 + totalProducts * 38;
  const conversionRate = ((smessagingClicks / totalViews) * 100).toFixed(1);
  const estimatedMonthlyGmvIdr = 48650000 + totalProducts * 1250000;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] px-3 rounded-xl bg-[#131924] border border-white/10 text-xs font-semibold text-slate-200 hover:text-white inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.settings.backButton}</span>
        </button>
      </div>

      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">{at.title}</h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-400">{at.subtitle}</p>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-4 min-w-0">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="truncate">{at.viewsMetric}</span>
            <Eye className="w-4 h-4 text-[#06B6D4] shrink-0" />
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-bold text-white tabular-nums">
            {formatCompactNumber(totalViews, lang)}
          </p>
          <p className="mt-1 text-[11px] text-emerald-300 tabular-nums">+18.4%</p>
        </div>

        <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-4 min-w-0">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="truncate">{at.livePeakMetric}</span>
            <Radio className="w-4 h-4 text-rose-400 shrink-0" />
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-bold text-white tabular-nums">
            {livePeak.toLocaleString(lang === 'en' ? 'en-US' : 'id-ID')}
          </p>
          <p className="mt-1 text-[11px] text-teal-300 truncate">VINANA Chips Pilot</p>
        </div>

        <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-4 min-w-0">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="truncate">{at.conversionMetric}</span>
            <MessageCircle className="w-4 h-4 text-teal-400 shrink-0" />
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-bold text-white tabular-nums">
            {formatCompactNumber(smessagingClicks, lang)}
          </p>
          <p className="mt-1 text-[11px] text-teal-300 tabular-nums">
            Conv. {conversionRate}%
          </p>
        </div>

        <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-4 min-w-0">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="truncate">{at.gmvMetric}</span>
            <TrendingUp className="w-4 h-4 text-emerald-400 shrink-0" />
          </div>
          <p className="mt-2 text-lg sm:text-xl font-bold text-teal-300 tabular-nums truncate">
            {formatCurrency(estimatedMonthlyGmvIdr, currency)}
          </p>
          <p className="mt-1 text-[11px] text-emerald-300 tabular-nums">+24.1%</p>
        </div>
      </div>

      {/* Pure CSS/SVG 7-Day Bar Chart */}
      <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white">{at.chartTitle}</h3>
          <div className="flex items-center gap-4 text-[11px] text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#06B6D4]" />
              {at.viewsLegend}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-teal-400" />
              {at.clicksLegend}
            </span>
          </div>
        </div>

        <div className="h-48 flex items-end gap-2 sm:gap-4 pt-6 border-b border-white/[0.08]">
          {SEVEN_DAY_TREND.map((item) => {
            const viewPct = Math.max(12, Math.round((item.views / maxViews) * 100));
            const clickPct = Math.max(8, Math.round(((item.clicks * 4) / maxViews) * 100));
            return (
              <div
                key={item.dayId}
                className="flex-1 flex flex-col items-center justify-end h-full gap-1.5 min-w-0"
              >
                <span className="text-[10px] text-slate-400 tabular-nums">
                  {formatCompactNumber(item.views, lang)}
                </span>
                <div className="w-full max-w-[40px] flex-1 flex items-end justify-center gap-1">
                  <div
                    className="w-1/2 rounded-t-md bg-[#06B6D4]/85 transition-all"
                    style={{ height: `${viewPct}%` }}
                  />
                  <div
                    className="w-1/2 rounded-t-md bg-teal-400 transition-all"
                    style={{ height: `${clickPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-7 gap-2 sm:gap-4 text-center">
          {SEVEN_DAY_TREND.map((item) => (
            <span key={item.dayId} className="text-[11px] font-medium text-slate-400">
              {lang === 'en' ? item.dayEn : item.dayId}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
