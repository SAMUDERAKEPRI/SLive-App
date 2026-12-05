import { useEffect, useState } from 'react';
import {
  BadgeCheck,
  Eye,
  Heart,
  Radio,
  Send,
  ShoppingBag,
  SignalLow,
  Wifi,
} from 'lucide-react';
import {
  LIVE_STREAMS,
  formatRupiah,
  getProductById,
} from '../data/mockSliveData';
import { CATEGORY_LABELS, UI_TEXT } from '../i18n/translations';
import type { Language, LiveChatMessage, UmkmProduct } from '../types/slive';
import { PinnedProductCard } from './PinnedProductCard';

interface LiveUmkmViewProps {
  lang: Language;
  onInspectProduct: (product: UmkmProduct) => void;
  onOpenSmessaging: (product: UmkmProduct) => void;
  dataSaverMode: boolean;
  onToggleDataSaver: () => void;
}

export function LiveUmkmView({
  lang,
  onInspectProduct,
  onOpenSmessaging,
  dataSaverMode,
  onToggleDataSaver,
}: LiveUmkmViewProps) {
  const [selectedStreamIdx, setSelectedStreamIdx] = useState(0);
  const currentStream = LIVE_STREAMS[selectedStreamIdx];

  const [pinnedProductId, setPinnedProductId] = useState(currentStream.pinnedProductId);
  const [viewerOffset, setViewerOffset] = useState(0);
  const [cheersCount, setCheersCount] = useState(284);
  const [chatInput, setChatInput] = useState('');
  const [chatByStream, setChatByStream] = useState<Record<string, LiveChatMessage[]>>(() => {
    const map: Record<string, LiveChatMessage[]> = {};
    for (const s of LIVE_STREAMS) {
      map[s.id] = s.initialChat;
    }
    return map;
  });

  const t = UI_TEXT[lang];
  const lt = t.live;

  useEffect(() => {
    setPinnedProductId(currentStream.pinnedProductId);
    setViewerOffset(0);
  }, [currentStream.id, currentStream.pinnedProductId]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setViewerOffset((prev) => {
        const delta = Math.floor(Math.random() * 9) - 4;
        return Math.max(-25, Math.min(45, prev + delta));
      });
    }, dataSaverMode ? 8000 : 3500);
    return () => window.clearInterval(timer);
  }, [currentStream.id, dataSaverMode]);

  const pinnedProduct = getProductById(pinnedProductId);
  const basketProducts = currentStream.basketProductIds.map((id) => getProductById(id));
  const messages = chatByStream[currentStream.id] ?? [];
  const streamTitle = lang === 'en' ? currentStream.titleEn : currentStream.title;
  const streamCategory = CATEGORY_LABELS[lang][currentStream.category];

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    const msg: LiveChatMessage = {
      id: `live-msg-${Date.now()}`,
      user: lt.youLabel,
      message: trimmed,
      messageEn: trimmed,
    };
    setChatByStream((prev) => ({
      ...prev,
      [currentStream.id]: [...(prev[currentStream.id] ?? []), msg],
    }));
    setChatInput('');
  };

  return (
    <section
      aria-label={lt.sectionAria}
      className="w-full max-w-6xl mx-auto px-4 lg:px-6 py-4 lg:py-6 overflow-x-hidden"
    >
      {/* Live Channel Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4 min-w-0">
        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">{lt.title}</h1>
          <p className="text-xs sm:text-sm text-slate-400">{lt.subtitle}</p>
        </div>

        <div className="w-full md:w-auto max-w-full overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2 bg-[#131924] p-1 rounded-xl border border-white/[0.08] w-max">
            {LIVE_STREAMS.map((stream, idx) => {
              const active = idx === selectedStreamIdx;
              return (
                <button
                  key={stream.id}
                  type="button"
                  onClick={() => setSelectedStreamIdx(idx)}
                  className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                    active
                      ? 'bg-teal-400 text-[#051314]'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  {stream.storeAvatar ? (
                    <img
                      src={stream.storeAvatar}
                      alt={stream.hostName}
                      className="w-5 h-5 rounded-full object-cover object-top shrink-0 border border-white/20"
                    />
                  ) : (
                    <Radio className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>{stream.storeName}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Broadcast Theater Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[400px_minmax(0,1fr)] gap-5 lg:gap-7 items-start">
        {/* Live Video Stage */}
        <div className="relative w-full aspect-[9/14] sm:aspect-[9/15] lg:aspect-auto lg:h-[700px] rounded-3xl overflow-hidden bg-[#070A10] border border-white/10 shadow-2xl">
          <img
            key={currentStream.id}
            src={currentStream.posterImage}
            alt={streamTitle}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover ${
              dataSaverMode ? 'animate-ken-burns-paused' : 'animate-ken-burns'
            }`}
          />

          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-black/55"
            aria-hidden="true"
          />

          {/* Top Live Telemetry, Host Info & Mode Hemat Kuota */}
          <div className="absolute top-3.5 left-3.5 right-3.5 flex flex-col gap-2 z-10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0 bg-black/55 backdrop-blur-md pl-2 pr-3 py-1.5 rounded-full border border-white/10">
                {currentStream.storeAvatar ? (
                  <img
                    src={currentStream.storeAvatar}
                    alt={currentStream.hostName}
                    className="w-7 h-7 rounded-full object-cover object-top border border-teal-400/50 shrink-0"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-teal-400/20 border border-teal-400/40 flex items-center justify-center text-xs font-bold text-teal-300 shrink-0">
                    {currentStream.hostName.charAt(0)}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-xs font-semibold text-white">
                    <span className="truncate">
                      {currentStream.storeName}
                      {currentStream.isPilotUmkm ? ` · ${currentStream.hostName}` : ''}
                    </span>
                    <BadgeCheck className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                  </div>
                  <p className="text-[11px] text-slate-300 truncate">{currentStream.location}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-600 text-white text-[11px] font-bold tracking-wide">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" aria-hidden="true" />
                  LIVE
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/10 text-xs font-medium text-white tabular-nums">
                  <Eye className="w-3.5 h-3.5 text-slate-300" aria-hidden="true" />
                  {(currentStream.viewers + viewerOffset).toLocaleString(lang === 'en' ? 'en-US' : 'id-ID')}
                </span>
              </div>
            </div>

            {/* Kepulauan Network Adaptation / Data Saver Bar */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-200 bg-black/45 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10 truncate">
                {dataSaverMode ? t.dataSaver.statusOn : t.dataSaver.statusOff}
              </span>

              <button
                type="button"
                onClick={onToggleDataSaver}
                aria-pressed={dataSaverMode}
                title={t.dataSaver.tooltip}
                className={`min-h-[36px] px-3 py-1 rounded-full backdrop-blur-md border text-[11px] font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                  dataSaverMode
                    ? 'bg-[#06B6D4]/20 border-[#06B6D4]/60 text-[#67E8F9]'
                    : 'bg-black/50 border-white/10 text-slate-200 hover:bg-black/70'
                }`}
              >
                {dataSaverMode ? (
                  <SignalLow className="w-3.5 h-3.5 text-[#06B6D4]" aria-hidden="true" />
                ) : (
                  <Wifi className="w-3.5 h-3.5 text-slate-300" aria-hidden="true" />
                )}
                <span>{t.dataSaver.fullLabel}</span>
              </button>
            </div>
          </div>

          {/* Mobile Overlay: Live Chat Preview + Pinned Product */}
          <div className="absolute bottom-3.5 left-3.5 right-3.5 z-10 flex flex-col gap-3">
            {/* Compact Mobile Live Chat Stream */}
            <div className="lg:hidden space-y-1.5 max-h-28 overflow-y-auto no-scrollbar pr-12">
              {messages.slice(-3).map((msg) => (
                <div
                  key={msg.id}
                  className="inline-block max-w-full rounded-xl bg-black/55 backdrop-blur-sm px-2.5 py-1.5 text-xs text-slate-100 border border-white/[0.08]"
                >
                  <span
                    className={`font-semibold mr-1.5 ${
                      msg.isHost ? 'text-teal-300' : 'text-slate-300'
                    }`}
                  >
                    {msg.user}
                    {msg.isHost ? lt.hostSuffix : ''}:
                  </span>
                  <span>{lang === 'en' ? (msg.messageEn ?? msg.message) : msg.message}</span>
                </div>
              ))}
            </div>

            {/* Mobile Cheer Button floating right */}
            <button
              type="button"
              onClick={() => setCheersCount((c) => c + 1)}
              aria-label={lt.cheerAria}
              className="lg:hidden absolute right-0 bottom-40 min-h-[44px] min-w-[44px] flex flex-col items-center justify-center text-white"
            >
              <span className="w-10 h-10 rounded-full bg-rose-500/25 border border-rose-400/50 flex items-center justify-center text-rose-400 active:scale-90 transition-transform">
                <Heart className="w-5 h-5 fill-rose-400" />
              </span>
              <span className="mt-1 text-[11px] font-medium tabular-nums">{cheersCount}</span>
            </button>

            {/* Mobile Pinned Product Card */}
            <div className="lg:hidden">
              <PinnedProductCard
                lang={lang}
                product={pinnedProduct}
                variant="overlay"
                onInspectProduct={onInspectProduct}
                onOpenSmessaging={onOpenSmessaging}
              />
            </div>

            {/* Desktop Stream Caption */}
            <div className="hidden lg:block pr-2">
              <p className="text-xs font-medium text-teal-300">
                {streamCategory} · Host {currentStream.hostName}
              </p>
              <h2 className="mt-1 text-base font-semibold text-white leading-snug">{streamTitle}</h2>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-5 min-w-0">
          {/* Desktop Pinned Product Spotlight */}
          <div className="hidden lg:block">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-teal-300">{lt.pinnedHeading}</span>
              <button
                type="button"
                onClick={() => setCheersCount((c) => c + 1)}
                className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-rose-400 transition-colors"
              >
                <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
                <span className="tabular-nums">
                  {cheersCount} {lt.cheersWord}
                </span>
              </button>
            </div>
            <PinnedProductCard
              lang={lang}
              product={pinnedProduct}
              variant="panel"
              onInspectProduct={onInspectProduct}
              onOpenSmessaging={onOpenSmessaging}
            />
          </div>

          {/* Live Basket Switcher */}
          <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-4">
            <div className="flex items-center justify-between mb-3 gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ShoppingBag className="w-4 h-4 text-teal-400 shrink-0" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-white truncate">
                  {lt.basketTitle} ({basketProducts.length} {lt.productsWord})
                </h3>
              </div>
              <span className="text-xs text-slate-400 shrink-0">{lt.tapToPin}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {basketProducts.map((item) => {
                const isPinned = item.id === pinnedProduct.id;
                const itemName = lang === 'en' ? item.nameEn : item.name;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPinnedProductId(item.id)}
                    className={`text-left p-2.5 rounded-xl border transition-all flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                      isPinned
                        ? 'border-teal-400 bg-teal-400/10'
                        : 'border-white/[0.08] bg-[#1A2230]/50 hover:border-white/20'
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={itemName}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-lg object-cover shrink-0 bg-slate-800"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-white truncate">{itemName}</p>
                      <p className="text-xs font-bold text-teal-300 tabular-nums mt-0.5">
                        {formatRupiah(item.price)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Live Chat Box */}
          <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-4 sm:p-5 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <h3 className="text-sm font-semibold text-white">{lt.chatTitle}</h3>
              <span className="text-xs text-slate-400 tabular-nums">
                {messages.length} {lt.messagesWord}
              </span>
            </div>

            <div className="py-3 space-y-3 h-52 lg:h-64 overflow-y-auto pr-1">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-xl px-3 py-2 text-sm ${
                    msg.isHost
                      ? 'bg-teal-400/10 border border-teal-400/20'
                      : 'bg-[#1A2230]/60'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs">
                    <span
                      className={`font-semibold ${
                        msg.isHost ? 'text-teal-300' : 'text-slate-200'
                      }`}
                    >
                      {msg.user}
                    </span>
                    {msg.isHost && (
                      <span className="text-[11px] font-medium text-teal-400">
                        {lt.verifiedSellerTag}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-slate-200 leading-relaxed">
                    {lang === 'en' ? (msg.messageEn ?? msg.message) : msg.message}
                  </p>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendChat} className="pt-3 border-t border-white/[0.08] flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={lt.chatPlaceholder}
                className="flex-1 min-h-[44px] rounded-xl bg-[#0B0F17] border border-white/10 px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
              />
              <button
                type="submit"
                aria-label={lt.send}
                className="min-h-[44px] min-w-[44px] px-4 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#051314] font-semibold text-sm flex items-center justify-center gap-1.5 transition-colors"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">{lt.send}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
