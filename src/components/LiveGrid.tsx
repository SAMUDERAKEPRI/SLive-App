import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Eye,
  Heart,
  MessageCircle,
  Radio,
  Send,
  ShoppingBag,
  SignalLow,
  Volume2,
  VolumeX,
  Wifi,
} from 'lucide-react';
import {
  LIVE_STREAMS,
  buildSmessagingUrl,
  formatRupiah,
  getProductById,
} from '../data/mockSliveData';
import { CATEGORY_LABELS, UI_TEXT } from '../i18n/translations';
import type { Language, LiveChatMessage, ProductVariant, UmkmProduct } from '../types/slive';
import { ProductDrawer } from './ProductDrawer';
import { SafeImage } from './SafeImage';

interface LiveGridProps {
  lang: Language;
  dataSaverMode: boolean;
  onToggleDataSaver: () => void;
  onOpenSmessaging: (product: UmkmProduct, variant?: ProductVariant | null) => void;
}

export function LiveGrid({
  lang,
  dataSaverMode,
  onToggleDataSaver,
  onOpenSmessaging,
}: LiveGridProps) {
  const [activeRoomIdx, setActiveRoomIdx] = useState<number | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [pinnedProductId, setPinnedProductId] = useState<string>(LIVE_STREAMS[0].pinnedProductId);
  const [viewerOffset, setViewerOffset] = useState(0);
  const [cheersCount, setCheersCount] = useState(284);
  const [chatInput, setChatInput] = useState('');
  const [drawerState, setDrawerState] = useState<{
    product: UmkmProduct | null;
    basket: UmkmProduct[];
  }>({ product: null, basket: [] });

  const [chatByStream, setChatByStream] = useState<Record<string, LiveChatMessage[]>>(() => {
    const map: Record<string, LiveChatMessage[]> = {};
    for (const s of LIVE_STREAMS) {
      map[s.id] = s.initialChat;
    }
    return map;
  });

  const t = UI_TEXT[lang];
  const lt = t.live;
  const activeStream = activeRoomIdx !== null ? LIVE_STREAMS[activeRoomIdx] : null;

  useEffect(() => {
    if (!activeStream) return;
    setPinnedProductId(activeStream.pinnedProductId);
    setViewerOffset(0);
  }, [activeStream]);

  useEffect(() => {
    const timer = window.setInterval(
      () => {
        setViewerOffset((prev) => {
          const delta = Math.floor(Math.random() * 9) - 4;
          return Math.max(-25, Math.min(45, prev + delta));
        });
      },
      dataSaverMode ? 8000 : 3500
    );
    return () => window.clearInterval(timer);
  }, [dataSaverMode]);

  const openShowcaseDrawer = (product: UmkmProduct, basket: UmkmProduct[]) => {
    setDrawerState({ product, basket });
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStream) return;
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
      [activeStream.id]: [...(prev[activeStream.id] ?? []), msg],
    }));
    setChatInput('');
  };

  /* LIVE ROOM VIEW */
  if (activeStream) {
    const pinnedProduct = getProductById(pinnedProductId);
    const basketProducts = activeStream.basketProductIds.map((id) => getProductById(id));
    const messages = chatByStream[activeStream.id] ?? [];
    const streamTitle = lang === 'en' ? activeStream.titleEn : activeStream.title;
    const streamCategory = CATEGORY_LABELS[lang][activeStream.category];
    const pinnedName = lang === 'en' ? pinnedProduct.nameEn : pinnedProduct.name;

    return (
      <section
        aria-label={lt.sectionAria}
        className="w-full max-w-6xl mx-auto px-4 lg:px-6 py-4 lg:py-6 overflow-x-hidden"
      >
        {/* Room Top Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 min-w-0">
          <button
            type="button"
            onClick={() => setActiveRoomIdx(null)}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#131924] border border-white/[0.08] hover:border-teal-400/40 text-xs sm:text-sm font-medium text-slate-200 inline-flex items-center gap-2 transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{lt.backToGrid}</span>
          </button>

          <button
            type="button"
            onClick={onToggleDataSaver}
            aria-pressed={dataSaverMode}
            title={t.dataSaver.tooltip}
            className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 transition-colors shrink-0 ${
              dataSaverMode
                ? 'bg-[#06B6D4]/20 border-[#06B6D4]/60 text-[#67E8F9]'
                : 'bg-[#131924] border-white/[0.08] text-slate-200 hover:border-white/25'
            }`}
          >
            {dataSaverMode ? (
              <SignalLow className="w-4 h-4 text-[#06B6D4] shrink-0" aria-hidden="true" />
            ) : (
              <Wifi className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
            )}
            <span className="whitespace-nowrap">{t.dataSaver.fullLabel}</span>
          </button>
        </div>

        {/* Interactive Theater */}
        <div className="grid grid-cols-1 lg:grid-cols-[400px_minmax(0,1fr)] gap-5 lg:gap-7 items-start">
          {/* Live Stage */}
          <div className="relative w-full aspect-[9/14] sm:aspect-[9/15] lg:aspect-auto lg:h-[680px] rounded-3xl overflow-hidden bg-[#070A10] border border-white/10 shadow-2xl">
            <SafeImage
              src={activeStream.posterImage}
              alt={streamTitle}
              fallbackLabel={streamTitle}
              className={`w-full h-full object-cover ${
                dataSaverMode ? 'animate-ken-burns-paused' : 'animate-ken-burns'
              }`}
            />

            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/25 to-black/55"
              aria-hidden="true"
            />

            {/* Top Telemetry */}
            <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 z-10 min-w-0">
              <div className="flex items-center gap-2 min-w-0 bg-black/55 backdrop-blur-md pl-2 pr-3 py-1.5 rounded-full border border-white/10">
                <SafeImage
                  src={activeStream.storeAvatar}
                  alt={activeStream.hostName}
                  fallbackLabel={activeStream.hostName}
                  fallbackVariant="avatar"
                  className="w-7 h-7 rounded-full object-cover object-top border border-teal-400/50 shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-xs font-semibold text-white min-w-0">
                    <span className="truncate">{activeStream.storeName}</span>
                    <BadgeCheck className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                  </div>
                  <p className="text-[11px] text-slate-300 truncate">{activeStream.location}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-600 text-white text-[11px] font-bold tracking-wide">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" aria-hidden="true" />
                  LIVE
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/10 text-xs font-medium text-white tabular-nums">
                  <Eye className="w-3.5 h-3.5 text-slate-300 shrink-0" aria-hidden="true" />
                  {(activeStream.viewers + viewerOffset).toLocaleString(
                    lang === 'en' ? 'en-US' : 'id-ID'
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => setIsMuted((m) => !m)}
                  aria-label={isMuted ? t.forYou.unmute : t.forYou.mute}
                  className="min-h-[36px] min-w-[36px] rounded-full bg-black/55 backdrop-blur-md border border-white/10 text-white flex items-center justify-center shrink-0"
                >
                  {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Bottom Stage Overlay */}
            <div className="absolute bottom-3.5 left-3.5 right-3.5 z-10 flex flex-col gap-3 min-w-0">
              {/* Mobile Compact Live Chat Preview */}
              <div className="lg:hidden space-y-1.5 max-h-24 overflow-y-auto no-scrollbar pr-14">
                {messages.slice(-2).map((msg) => (
                  <div
                    key={msg.id}
                    className="inline-block max-w-full rounded-xl bg-black/55 backdrop-blur-sm px-2.5 py-1.5 text-xs text-slate-100 border border-white/[0.08] break-words"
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

              {/* Mobile Cheer Button */}
              <button
                type="button"
                onClick={() => setCheersCount((c) => c + 1)}
                aria-label={lt.cheerAria}
                className="lg:hidden absolute right-0 bottom-20 min-h-[44px] min-w-[44px] flex flex-col items-center justify-center text-white"
              >
                <span className="w-10 h-10 rounded-full bg-rose-500/25 border border-rose-400/50 flex items-center justify-center text-rose-400 active:scale-90 transition-transform">
                  <Heart className="w-5 h-5 fill-rose-400" />
                </span>
                <span className="mt-0.5 text-[11px] font-medium tabular-nums">{cheersCount}</span>
              </button>

              {/* Bottom Stage Caption + Mobile Drawer Trigger */}
              <div className="flex items-end justify-between gap-2 min-w-0">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium text-teal-300 truncate">
                    {streamCategory} · {activeStream.hostName}
                  </p>
                  <h2 className="text-sm sm:text-base font-semibold text-white leading-snug line-clamp-2">
                    {streamTitle}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => openShowcaseDrawer(pinnedProduct, basketProducts)}
                  className="lg:hidden min-h-[44px] px-3 py-2 rounded-xl bg-teal-400 text-[#051314] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
                >
                  <ShoppingBag className="w-4 h-4 shrink-0" />
                  <span>{lt.openShowcase}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Pinned Product + Basket + Interactive Chat */}
          <div className="flex flex-col gap-5 min-w-0">
            {/* Pinned Product Card */}
            <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-4 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-semibold text-teal-300 truncate">
                  {lt.pinnedHeading}
                </span>
                <button
                  type="button"
                  onClick={() => setCheersCount((c) => c + 1)}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-rose-400 shrink-0"
                >
                  <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
                  <span className="tabular-nums">
                    {cheersCount} {lt.cheersWord}
                  </span>
                </button>
              </div>

              <div className="flex items-center gap-3 min-w-0">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#0B0F17] border border-white/10 shrink-0">
                  <SafeImage
                    src={pinnedProduct.image}
                    alt={pinnedName}
                    fallbackLabel={pinnedName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-white truncate">{pinnedName}</h3>
                  <p className="mt-0.5 text-base font-bold text-teal-300 tabular-nums">
                    {formatRupiah(pinnedProduct.price)}
                  </p>
                  <p className="text-[11px] text-slate-400 tabular-nums">
                    {t.badges.stockLabel} {pinnedProduct.stock}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2">
                <a
                  href={buildSmessagingUrl(pinnedProduct, null, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onOpenSmessaging(pinnedProduct)}
                  className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#051314] font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap min-w-0"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{t.cta.buyChatSmessaging}</span>
                </a>
                <button
                  type="button"
                  onClick={() => openShowcaseDrawer(pinnedProduct, basketProducts)}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-slate-200 text-xs font-medium shrink-0 transition-colors"
                >
                  {lt.openShowcase}
                </button>
              </div>
            </div>

            {/* Live Basket Switcher */}
            <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-4 min-w-0">
              <div className="flex items-center justify-between mb-3 gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <ShoppingBag className="w-4 h-4 text-teal-400 shrink-0" aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-white truncate tabular-nums">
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
                      className={`min-h-[56px] text-left p-2.5 rounded-xl border transition-all flex items-center gap-2.5 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                        isPinned
                          ? 'border-teal-400 bg-teal-400/10'
                          : 'border-white/[0.08] bg-[#1A2230]/50 hover:border-white/20'
                      }`}
                    >
                      <SafeImage
                        src={item.image}
                        alt={itemName}
                        fallbackLabel={itemName}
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

            {/* Interactive Live Viewer Chat */}
            <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-4 sm:p-5 flex flex-col min-w-0">
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.08] gap-2">
                <h3 className="text-sm font-semibold text-white truncate">{lt.chatTitle}</h3>
                <span className="text-xs text-slate-400 tabular-nums shrink-0">
                  {messages.length} {lt.messagesWord}
                </span>
              </div>

              <div className="py-3 space-y-2.5 h-52 lg:h-60 overflow-y-auto overscroll-y-contain pr-1">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-xl px-3 py-2 text-sm min-w-0 ${
                      msg.isHost
                        ? 'bg-teal-400/10 border border-teal-400/20'
                        : 'bg-[#1A2230]/60'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs min-w-0">
                      <span
                        className={`font-semibold truncate ${
                          msg.isHost ? 'text-teal-300' : 'text-slate-200'
                        }`}
                      >
                        {msg.user}
                      </span>
                      {msg.isHost && (
                        <span className="text-[11px] font-medium text-teal-400 shrink-0">
                          {lt.verifiedSellerTag}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-slate-200 leading-relaxed break-words">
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
                  className="flex-1 min-w-0 min-h-[44px] rounded-xl bg-[#0B0F17] border border-white/10 px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
                />
                <button
                  type="submit"
                  aria-label={lt.send}
                  className="min-h-[44px] min-w-[44px] px-4 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#051314] font-semibold text-sm flex items-center justify-center gap-1.5 shrink-0 transition-colors"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">{lt.send}</span>
                </button>
              </form>
            </div>
          </div>
        </div>

        <ProductDrawer
          lang={lang}
          product={drawerState.product}
          basketProducts={drawerState.basket}
          onSelectProduct={(prod) => setDrawerState((prev) => ({ ...prev, product: prod }))}
          onClose={() => setDrawerState({ product: null, basket: [] })}
          onOpenSmessaging={onOpenSmessaging}
        />
      </section>
    );
  }

  /* DEFAULT: RESPONSIVE LIVE UMKM GRID */
  return (
    <section
      aria-label={lt.sectionAria}
      className="w-full max-w-6xl mx-auto px-4 lg:px-6 py-5 lg:py-8 overflow-x-hidden"
    >
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-white/[0.08]">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#06B6D4]">
            <Radio className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              {LIVE_STREAMS.length} {lt.activeChannelsLabel}
            </span>
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
            {lt.title}
          </h1>
          <p className="mt-1.5 text-sm text-slate-400 max-w-2xl">{lt.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={onToggleDataSaver}
          aria-pressed={dataSaverMode}
          title={t.dataSaver.tooltip}
          className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 shrink-0 self-start md:self-auto transition-colors ${
            dataSaverMode
              ? 'bg-[#06B6D4]/20 border-[#06B6D4]/60 text-[#67E8F9]'
              : 'bg-[#131924] border-white/[0.08] text-slate-200 hover:border-white/25'
          }`}
        >
          {dataSaverMode ? (
            <SignalLow className="w-4 h-4 text-[#06B6D4] shrink-0" aria-hidden="true" />
          ) : (
            <Wifi className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
          )}
          <span className="whitespace-nowrap">{t.dataSaver.fullLabel}</span>
        </button>
      </div>

      {/* Live Stream Grid Cards */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
        {LIVE_STREAMS.map((stream, idx) => {
          const pinned = getProductById(stream.pinnedProductId);
          const basket = stream.basketProductIds.map((id) => getProductById(id));
          const streamTitle = lang === 'en' ? stream.titleEn : stream.title;
          const categoryLabel = CATEGORY_LABELS[lang][stream.category];
          const pinnedName = lang === 'en' ? pinned.nameEn : pinned.name;

          return (
            <article
              key={stream.id}
              className="group rounded-2xl bg-[#131924] border border-white/[0.08] overflow-hidden flex flex-col hover:border-white/20 transition-all min-w-0"
            >
              {/* Stream Poster Preview */}
              <button
                type="button"
                onClick={() => setActiveRoomIdx(idx)}
                className="relative aspect-[16/10] w-full overflow-hidden bg-[#070A10] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
              >
                <SafeImage
                  src={stream.posterImage}
                  alt={streamTitle}
                  fallbackLabel={streamTitle}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/40"
                  aria-hidden="true"
                />

                {/* Top LIVE + Viewers Badge Row */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-600 text-white text-[11px] font-bold tracking-wide">
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"
                        aria-hidden="true"
                      />
                      LIVE
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-xs font-medium text-white tabular-nums">
                      <Eye className="w-3.5 h-3.5 text-slate-300 shrink-0" aria-hidden="true" />
                      {(stream.viewers + viewerOffset).toLocaleString(
                        lang === 'en' ? 'en-US' : 'id-ID'
                      )}
                    </span>
                  </div>

                  <span className="px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md border border-white/10 text-[11px] font-semibold text-[#67E8F9] tabular-nums">
                    {dataSaverMode ? t.dataSaver.compactOn : t.dataSaver.compactOff}
                  </span>
                </div>

                {/* Bottom Category & Pinned Price Preview */}
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 min-w-0">
                  <span className="text-xs font-medium text-teal-300 truncate">{categoryLabel}</span>
                  <span className="text-xs font-bold text-white bg-black/55 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 tabular-nums shrink-0">
                    {formatRupiah(pinned.price)}
                  </span>
                </div>
              </button>

              {/* Card Body */}
              <div className="p-4 flex-1 flex flex-col justify-between gap-4 min-w-0">
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <SafeImage
                      src={stream.storeAvatar}
                      alt={stream.hostName}
                      fallbackLabel={stream.storeName}
                      fallbackVariant="avatar"
                      className="w-8 h-8 rounded-full object-cover object-top border border-teal-400/40 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1 text-xs font-semibold text-white min-w-0">
                        <span className="truncate">{stream.storeName}</span>
                        <BadgeCheck className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                      </div>
                      <p className="text-[11px] text-slate-400 truncate">
                        {stream.hostName} · {stream.location}
                      </p>
                    </div>
                  </div>

                  <h2 className="mt-3 text-base font-semibold text-white leading-snug line-clamp-2">
                    {streamTitle}
                  </h2>

                  <p className="mt-1.5 text-xs text-slate-400 truncate">
                    {pinnedName}
                  </p>
                </div>

                {/* Actions: Enter Live Room + Open Live Showcase Drawer */}
                <div className="flex items-center gap-2 pt-3 border-t border-white/[0.06]">
                  <button
                    type="button"
                    onClick={() => setActiveRoomIdx(idx)}
                    className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-teal-400 hover:bg-teal-300 active:scale-[0.98] text-[#051314] font-semibold text-xs flex items-center justify-center gap-1.5 transition-all whitespace-nowrap min-w-0"
                  >
                    <Radio className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{lt.enterLive}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openShowcaseDrawer(pinned, basket)}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{lt.openShowcase}</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Live Stream Showcase Drawer */}
      <ProductDrawer
        lang={lang}
        product={drawerState.product}
        basketProducts={drawerState.basket}
        onSelectProduct={(prod) => setDrawerState((prev) => ({ ...prev, product: prod }))}
        onClose={() => setDrawerState({ product: null, basket: [] })}
        onOpenSmessaging={onOpenSmessaging}
      />
    </section>
  );
}
