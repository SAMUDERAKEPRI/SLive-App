import { useEffect, useRef, useState } from 'react';
import {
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
  buildSmessagingMessage,
  buildSmessagingUrl,
  formatCurrency,
} from '../data/mockSliveData';
import { CATEGORY_LABELS, UI_TEXT } from '../i18n/translations';
import type {
  CurrencyCode,
  Language,
  LiveChatMessage,
  ProductVariant,
  UmkmProduct,
} from '../types/slive';
import { ProductDrawer } from './ProductDrawer';
import { SafeImage } from './SafeImage';

interface LiveGridProps {
  lang: Language;
  currency: CurrencyCode;
  products: UmkmProduct[];
  dataSaverMode: boolean;
  defaultMuted: boolean;
  onToggleDataSaver: () => void;
  onOpenSmessaging: (product: UmkmProduct, variant?: ProductVariant | null) => void;
}

export function LiveGrid({
  lang,
  currency,
  products,
  dataSaverMode,
  defaultMuted,
  onToggleDataSaver,
  onOpenSmessaging,
}: LiveGridProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [isMuted, setIsMuted] = useState(defaultMuted);
  const [pinnedProductId, setPinnedProductId] = useState<string>(LIVE_STREAMS[0].pinnedProductId);
  const [viewerOffset, setViewerOffset] = useState(0);
  const [cheersCount, setCheersCount] = useState(284);
  const [floatingHearts, setFloatingHearts] = useState<{ id: number; rightPx: number }[]>([]);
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

  const stageRef = useRef<HTMLDivElement | null>(null);
  const t = UI_TEXT[lang];
  const lt = t.live;
  const activeStream = LIVE_STREAMS[selectedIdx];
  const resolveProduct = (id: string) => products.find((p) => p.id === id) ?? products[0];

  useEffect(() => {
    setIsMuted(defaultMuted);
  }, [defaultMuted]);

  useEffect(() => {
    setPinnedProductId(activeStream.pinnedProductId);
    setViewerOffset(0);
  }, [activeStream.id, activeStream.pinnedProductId]);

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

  const pinnedProduct = resolveProduct(pinnedProductId);
  const basketProducts = activeStream.basketProductIds.map((id) => resolveProduct(id));
  const messages = chatByStream[activeStream.id] ?? [];
  const streamTitle = lang === 'en' ? activeStream.titleEn : activeStream.title;
  const streamCategory = CATEGORY_LABELS[lang][activeStream.category];
  const pinnedName = lang === 'en' ? pinnedProduct.nameEn : pinnedProduct.name;

  const triggerFloatingHeart = () => {
    setCheersCount((c) => c + 1);
    const id = Date.now() + Math.floor(Math.random() * 1000);
    const rightPx = 18 + Math.floor(Math.random() * 24);
    setFloatingHearts((prev) => [...prev.slice(-10), { id, rightPx }]);
    window.setTimeout(() => {
      setFloatingHearts((prev) => prev.filter((h) => h.id !== id));
    }, 1550);
  };

  const openShowcaseDrawer = (product: UmkmProduct, basket: UmkmProduct[]) => {
    setDrawerState({ product, basket });
  };

  const handleSelectChannel = (idx: number) => {
    setSelectedIdx(idx);
    stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleBuyClick = async (product: UmkmProduct) => {
    const autoMessage = buildSmessagingMessage(product, null, lang);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(autoMessage);
      }
    } catch {
      // Clipboard may be restricted in preview iframe
    }
    onOpenSmessaging(product, null);
  };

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
      [activeStream.id]: [...(prev[activeStream.id] ?? []), msg],
    }));
    setChatInput('');
  };

  return (
    <section
      ref={stageRef}
      aria-label={lt.sectionAria}
      className="w-full max-w-6xl mx-auto px-3 sm:px-4 lg:px-6 py-3 md:py-5 lg:py-6 space-y-4 md:space-y-8 overflow-x-hidden"
    >
      {/* Mobile (<768px): Compact Streamer Switcher directly below Logo Header */}
      <div className="md:hidden w-full max-w-full overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-2 w-max">
          {LIVE_STREAMS.map((stream, idx) => {
            const isActive = idx === selectedIdx;
            return (
              <button
                key={stream.id}
                type="button"
                onClick={() => handleSelectChannel(idx)}
                className={`min-h-[40px] pl-1.5 pr-3 py-1 rounded-full border text-xs font-medium inline-flex items-center gap-2 shrink-0 transition-colors ${
                  isActive
                    ? 'bg-teal-400/15 border-teal-400 text-white font-semibold'
                    : 'bg-[#131924] border-white/[0.08] text-slate-300'
                }`}
              >
                <SafeImage
                  src={stream.storeAvatar}
                  alt={stream.hostName}
                  fallbackLabel={stream.storeName}
                  fallbackVariant="avatar"
                  className="w-6 h-6 rounded-full object-cover object-top border border-white/20 shrink-0"
                />
                <span className="truncate max-w-[120px]">{stream.storeName}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse shrink-0" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Tablet & Desktop (>=768px) Header + Mode Hemat Kuota */}
      <div className="hidden md:flex items-center justify-between gap-3 min-w-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#06B6D4]">
            <Radio className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              {LIVE_STREAMS.length} {lt.activeChannelsLabel}
            </span>
          </div>
          <h1 className="mt-0.5 text-xl lg:text-2xl font-bold text-white tracking-tight truncate">
            {lt.title}
          </h1>
        </div>

        <button
          type="button"
          onClick={onToggleDataSaver}
          aria-pressed={dataSaverMode}
          title={t.dataSaver.tooltip}
          className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 shrink-0 transition-colors ${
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

      {/* Main Live Broadcast Theater: Center/Left Stage + Right Chat & Product Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-[400px_minmax(0,1fr)] gap-5 lg:gap-6 items-start">
        {/* Live Video Stage */}
        <div className="relative w-full aspect-[9/14] sm:aspect-[9/15] lg:aspect-auto lg:h-[640px] rounded-3xl overflow-hidden bg-[#070A10] border border-white/10 shadow-2xl">
          <SafeImage
            src={activeStream.posterImage}
            alt={streamTitle}
            fallbackLabel={streamTitle}
            className={`w-full h-full object-cover ${
              dataSaverMode ? 'animate-ken-burns-paused' : 'animate-ken-burns'
            }`}
          />

          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-black/50"
            aria-hidden="true"
          />

          {/* Top Telemetry & Non-Truncated Video Quality Badge */}
          <div className="absolute top-3 left-3 right-3 z-10 flex flex-col gap-2 min-w-0">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <div className="flex items-center gap-2 min-w-0 bg-black/45 backdrop-blur-md pl-1.5 pr-2.5 py-1 rounded-full border border-white/10">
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
                  <p className="text-[10px] text-slate-300 truncate">{activeStream.location}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-600 text-white text-[10px] font-bold tracking-wide shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" aria-hidden="true" />
                  LIVE
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/10 text-[11px] font-medium text-white tabular-nums shrink-0">
                  <Eye className="w-3 h-3 text-slate-300 shrink-0" aria-hidden="true" />
                  {(activeStream.viewers + viewerOffset).toLocaleString(
                    lang === 'en' ? 'en-US' : 'id-ID'
                  )}
                </span>
              </div>
            </div>

            {/* Crisp Non-Truncated Quality Pill + Mute */}
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/10 text-[11px] font-medium text-[#67E8F9] whitespace-nowrap shrink-0 tabular-nums">
                {dataSaverMode ? t.dataSaver.statusOn : t.dataSaver.statusOff}
              </span>

              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                aria-label={isMuted ? t.forYou.unmute : t.forYou.mute}
                className="min-h-[36px] min-w-[36px] rounded-full bg-black/45 backdrop-blur-md border border-white/10 text-white flex items-center justify-center shrink-0"
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Mobile Bottom Overlay: Max 2 Transparent Chat Lines + 1-Line Compact Product Pill */}
          <div className="lg:hidden absolute bottom-3 left-3 right-3 z-10 flex items-end justify-between gap-2 min-w-0">
            <div className="min-w-0 flex-1 space-y-2">
              {/* Max 2 Transparent Host/Viewer Comment Lines */}
              <div className="space-y-1">
                {messages.slice(-2).map((msg) => (
                  <div
                    key={msg.id}
                    className="rounded-lg bg-black/35 backdrop-blur-sm px-2.5 py-1 text-[11px] text-slate-100 border border-white/[0.06] truncate max-w-full"
                  >
                    <span
                      className={`font-semibold mr-1 ${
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

              {/* Compact 1-Line Pinned Product Pill */}
              <button
                type="button"
                onClick={() => openShowcaseDrawer(pinnedProduct, basketProducts)}
                className="inline-flex items-center gap-2 max-w-full min-h-[38px] pl-1 pr-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 hover:border-teal-400/60 text-left transition-colors"
              >
                <SafeImage
                  src={pinnedProduct.image}
                  alt={pinnedName}
                  fallbackLabel={pinnedName}
                  className="w-6 h-6 rounded-full object-cover shrink-0 border border-white/15"
                />
                <span className="text-xs font-medium text-white truncate min-w-0">
                  {pinnedName}
                </span>
                <span className="text-xs font-bold text-teal-300 tabular-nums shrink-0 whitespace-nowrap">
                  {formatCurrency(pinnedProduct.price, currency)}
                </span>
              </button>
            </div>

            {/* Mobile Cheer Heart */}
            <button
              type="button"
              onClick={triggerFloatingHeart}
              aria-label={lt.cheerAria}
              className="min-h-[44px] min-w-[44px] flex flex-col items-center justify-center text-white shrink-0"
            >
              <span className="w-10 h-10 rounded-full bg-rose-500/25 border border-rose-400/50 flex items-center justify-center text-rose-400 active:scale-90 transition-transform">
                <Heart className="w-5 h-5 fill-rose-400" />
              </span>
              <span className="mt-0.5 text-[10px] font-medium tabular-nums">{cheersCount}</span>
            </button>
          </div>

          {/* Floating Hearts Burst Overlay */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden z-20" aria-hidden="true">
            {floatingHearts.map((heart) => (
              <span
                key={heart.id}
                style={{ right: `${heart.rightPx}px` }}
                className="absolute bottom-20 animate-float-heart text-rose-400 drop-shadow-lg"
              >
                <Heart className="w-6 h-6 fill-rose-400" />
              </span>
            ))}
          </div>

          {/* Desktop Bottom Stream Caption */}
          <div className="hidden lg:block absolute bottom-4 left-4 right-4 z-10 min-w-0">
            <p className="text-xs font-medium text-teal-300 truncate">
              {streamCategory} · {activeStream.hostName}
            </p>
            <h2 className="mt-0.5 text-base font-semibold text-white leading-snug line-clamp-2">
              {streamTitle}
            </h2>
          </div>
        </div>

        {/* Right Panel: Live Product Spotlight, Basket Switcher & Live Viewer Chat */}
        <div className="flex flex-col gap-4 min-w-0">
          {/* Pinned Product Card */}
          <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-4 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold text-teal-300 truncate">
                {lt.pinnedHeading}
              </span>
              <button
                type="button"
                onClick={triggerFloatingHeart}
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
                  {formatCurrency(pinnedProduct.price, currency)}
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
                onClick={() => handleBuyClick(pinnedProduct)}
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
                      className="w-10 h-10 rounded-lg object-cover shrink-0 bg-slate-800"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-white truncate">{itemName}</p>
                      <p className="text-xs font-bold text-teal-300 tabular-nums mt-0.5">
                        {formatCurrency(item.price, currency)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Live Chat Box */}
          <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-4 flex flex-col min-w-0">
            <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.08] gap-2">
              <h3 className="text-sm font-semibold text-white truncate">{lt.chatTitle}</h3>
              <span className="text-xs text-slate-400 tabular-nums shrink-0">
                {messages.length} {lt.messagesWord}
              </span>
            </div>

            <div className="py-3 space-y-2 h-48 lg:h-52 overflow-y-auto overscroll-y-contain pr-1">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-xl px-3 py-2 text-xs sm:text-sm min-w-0 ${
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

            <form onSubmit={handleSendChat} className="pt-2.5 border-t border-white/[0.08] flex gap-2">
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

      {/* Live UMKM Channels Grid Below Theater */}
      <div className="pt-2 border-t border-white/[0.08]">
        <h2 className="text-base sm:text-lg font-bold text-white tracking-tight mb-4">
          {lt.otherStreamsTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5">
          {LIVE_STREAMS.map((stream, idx) => {
            const isActive = idx === selectedIdx;
            const streamPinned = resolveProduct(stream.pinnedProductId);
            const streamBasket = stream.basketProductIds.map((id) => resolveProduct(id));
            const titleText = lang === 'en' ? stream.titleEn : stream.title;
            const catText = CATEGORY_LABELS[lang][stream.category];

            return (
              <article
                key={stream.id}
                className={`rounded-2xl bg-[#131924] border overflow-hidden flex flex-col transition-all min-w-0 ${
                  isActive
                    ? 'border-teal-400/60 ring-1 ring-teal-400/20'
                    : 'border-white/[0.08] hover:border-white/20'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSelectChannel(idx)}
                  className="relative aspect-[16/10] w-full overflow-hidden bg-[#070A10] text-left focus-visible:outline-none"
                >
                  <SafeImage
                    src={stream.posterImage}
                    alt={titleText}
                    fallbackLabel={titleText}
                    className="w-full h-full object-cover"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/35"
                    aria-hidden="true"
                  />
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                        LIVE
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-md text-[11px] font-medium text-white tabular-nums">
                        <Eye className="w-3 h-3 text-slate-300" />
                        {(stream.viewers + viewerOffset).toLocaleString(
                          lang === 'en' ? 'en-US' : 'id-ID'
                        )}
                      </span>
                    </div>
                  </div>
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 min-w-0">
                    <span className="text-[11px] font-medium text-teal-300 truncate">{catText}</span>
                    <span className="text-[11px] font-bold text-white tabular-nums shrink-0">
                      {formatCurrency(streamPinned.price, currency)}
                    </span>
                  </div>
                </button>

                <div className="p-3.5 flex-1 flex flex-col justify-between gap-3 min-w-0">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <SafeImage
                        src={stream.storeAvatar}
                        alt={stream.hostName}
                        fallbackLabel={stream.storeName}
                        fallbackVariant="avatar"
                        className="w-7 h-7 rounded-full object-cover object-top border border-teal-400/40 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1 text-xs font-semibold text-white min-w-0">
                          <span className="truncate">{stream.storeName}</span>
                          <BadgeCheck className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                        </div>
                        <p className="text-[11px] text-slate-400 truncate">{stream.location}</p>
                      </div>
                    </div>
                    <h3 className="mt-2 text-sm font-semibold text-white leading-snug line-clamp-2">
                      {titleText}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 pt-2.5 border-t border-white/[0.06]">
                    <button
                      type="button"
                      onClick={() => handleSelectChannel(idx)}
                      className={`flex-1 min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap min-w-0 ${
                        isActive
                          ? 'bg-teal-400/15 border border-teal-400/40 text-teal-300'
                          : 'bg-teal-400 hover:bg-teal-300 text-[#051314]'
                      }`}
                    >
                      <Radio className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{isActive ? lt.watchingNow : lt.enterLive}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openShowcaseDrawer(streamPinned, streamBasket)}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 text-xs font-medium shrink-0 transition-colors"
                    >
                      {lt.openShowcase}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Live Stream Showcase Drawer */}
      <ProductDrawer
        lang={lang}
        currency={currency}
        product={drawerState.product}
        basketProducts={drawerState.basket}
        onSelectProduct={(prod) => setDrawerState((prev) => ({ ...prev, product: prod }))}
        onClose={() => setDrawerState({ product: null, basket: [] })}
        onOpenSmessaging={onOpenSmessaging}
      />
    </section>
  );
}
