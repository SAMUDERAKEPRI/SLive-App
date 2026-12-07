import { useEffect, useMemo, useRef, useState } from 'react';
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
  X,
} from 'lucide-react';
import {
  LIVE_STREAMS,
  PRODUCT_CATEGORIES,
  SMESSAGING_URL,
  buildSmessagingMessage,
  buildSmessagingUrl,
  formatCurrency,
} from '../data/mockSliveData';
import { CATEGORY_LABELS, UI_TEXT } from '../i18n/translations';
import type {
  CurrencyCode,
  Language,
  LiveChatMessage,
  LiveStreamItem,
  ProductCategory,
  ProductVariant,
  UmkmProduct,
} from '../types/slive';
import { ProductDrawer } from './ProductDrawer';
import { SafeImage } from './SafeImage';

interface LiveGridProps {
  lang: Language;
  currency: CurrencyCode;
  products: UmkmProduct[];
  streams?: LiveStreamItem[];
  externalActiveStreamId?: string | null;
  onClearExternalStreamId?: () => void;
  dataSaverMode: boolean;
  defaultMuted: boolean;
  onToggleDataSaver: () => void;
  onOpenSmessaging: (product: UmkmProduct, variant?: ProductVariant | null) => void;
}

export function LiveGrid({
  lang,
  currency,
  products,
  streams,
  externalActiveStreamId,
  onClearExternalStreamId,
  dataSaverMode,
  defaultMuted,
  onToggleDataSaver,
  onOpenSmessaging,
}: LiveGridProps) {
  const resolvedStreams = streams ?? LIVE_STREAMS;
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('Semua');
  const [activeStreamId, setActiveStreamId] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(defaultMuted);
  const [autoplayBlockedMuted, setAutoplayBlockedMuted] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [pinnedProductId, setPinnedProductId] = useState<string>(
    resolvedStreams[0]?.pinnedProductId || LIVE_STREAMS[0]?.pinnedProductId || ''
  );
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
    for (const s of resolvedStreams) {
      map[s.id] = s.initialChat;
    }
    return map;
  });

  const liveVideoRef = useRef<HTMLVideoElement | null>(null);

  const t = UI_TEXT[lang];
  const lt = t.live;
  const catLabels = CATEGORY_LABELS[lang];

  const resolveProduct = (id: string, fallbackStream?: LiveStreamItem): UmkmProduct => {
    const matched = products.find((p) => p.id === id) ?? products[0];
    if (matched) return matched;
    return {
      id: id || 'umkm-product',
      name: fallbackStream?.title ?? 'Produk UMKM Kepri',
      nameEn: fallbackStream?.titleEn ?? 'Kepri MSME Product',
      price: 25000,
      storeName: fallbackStream?.storeName ?? 'UMKM SLive',
      ownerName: fallbackStream?.hostName,
      storeAvatar: fallbackStream?.storeAvatar,
      storeLocation: fallbackStream?.location ?? 'Kepulauan Riau',
      verified: Boolean(fallbackStream?.verified),
      category: fallbackStream?.category ?? 'Kuliner Kepri',
      soldCount: 0,
      rating: '5.0',
      stock: 1,
      weight: '250g',
      image: fallbackStream?.posterImage ?? '/products/1.jpg',
      description: '',
      descriptionEn: '',
      smessagingUrl: SMESSAGING_URL,
    };
  };

  const filteredStreams = useMemo(() => {
    if (selectedCategory === 'Semua') return resolvedStreams;
    return resolvedStreams.filter((s) => s.category === selectedCategory);
  }, [selectedCategory, resolvedStreams]);

  const activeStream: LiveStreamItem | null = useMemo(
    () => resolvedStreams.find((s) => s.id === activeStreamId) ?? null,
    [activeStreamId, resolvedStreams]
  );

  useEffect(() => {
    setChatByStream((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const s of resolvedStreams) {
        if (!next[s.id]) {
          next[s.id] = s.initialChat;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [resolvedStreams]);

  useEffect(() => {
    if (externalActiveStreamId) {
      setActiveStreamId(externalActiveStreamId);
      onClearExternalStreamId?.();
    }
  }, [externalActiveStreamId, onClearExternalStreamId]);

  useEffect(() => {
    setIsMuted(defaultMuted);
  }, [defaultMuted]);

  useEffect(() => {
    if (!activeStream) return;
    setPinnedProductId(activeStream.pinnedProductId);
    setViewerOffset(0);
    setVideoError(false);
    setAutoplayBlockedMuted(false);
  }, [activeStream]);

  // Subtle live viewer fluctuation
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

  // Close Live Room on Escape (unless ProductDrawer is open on top)
  useEffect(() => {
    if (!activeStreamId || drawerState.product) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveStreamId(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [activeStreamId, drawerState.product]);

  // Sync HTML5 video mute & safe autoplay when Live Room opens
  useEffect(() => {
    const el = liveVideoRef.current;
    if (!activeStream || !el || videoError) return;

    const effectiveMuted = isMuted || autoplayBlockedMuted;
    el.muted = effectiveMuted;

    const p = el.play();
    if (p !== undefined) {
      p.catch(() => {
        if (!effectiveMuted) {
          setAutoplayBlockedMuted(true);
          el.muted = true;
          el.play().catch(() => {
            // Silent fallback when playback is prevented
          });
        }
      });
    }
  }, [activeStream, isMuted, autoplayBlockedMuted, videoError]);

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

  const handleOpenLiveRoom = (streamId: string) => {
    setActiveStreamId(streamId);
  };

  const handleCloseLiveRoom = () => {
    setActiveStreamId(null);
  };

  const handleToggleMute = () => {
    if (autoplayBlockedMuted) {
      setAutoplayBlockedMuted(false);
      setIsMuted(false);
      return;
    }
    setIsMuted((m) => !m);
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

  const activePinnedProduct = activeStream ? resolveProduct(pinnedProductId, activeStream) : null;
  const activeBasketProducts = activeStream
    ? activeStream.basketProductIds.map((id) => resolveProduct(id, activeStream))
    : [];
  const activeMessages = activeStream ? (chatByStream[activeStream.id] ?? []) : [];
  const effectiveMuted = isMuted || autoplayBlockedMuted;

  return (
    <section
      aria-label={lt.sectionAria}
      className="w-full max-w-6xl mx-auto px-3 sm:px-4 lg:px-6 py-3 md:py-5 lg:py-8 overflow-x-hidden"
    >
      {/* Tablet & Desktop (>=768px) Compact Header + Data Saver */}
      <div className="hidden md:flex items-end justify-between gap-3 pb-4 border-b border-white/[0.08] min-w-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#06B6D4]">
            <Radio className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              {resolvedStreams.length} {lt.activeChannelsLabel}
            </span>
          </div>
          <h1 className="mt-1 text-2xl lg:text-3xl font-bold text-white tracking-tight truncate">
            {lt.title}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-400 max-w-xl line-clamp-1">
            {lt.subtitle}
          </p>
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

      {/* Category Filter Chips (Starts right at the top on Mobile <768px) */}
      <div className="md:mt-4 w-full max-w-full overflow-x-auto no-scrollbar pb-1">
        <div className="flex items-center gap-2 w-max">
          {PRODUCT_CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                  isActive
                    ? 'bg-teal-400 text-[#051314] font-semibold'
                    : 'bg-[#131924] text-slate-300 border border-white/[0.08] hover:border-white/20 hover:text-white'
                }`}
              >
                {catLabels[category]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid-First Live UMKM Cards */}
      {filteredStreams.length > 0 ? (
        <div className="mt-4 md:mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-4 lg:gap-5">
          {filteredStreams.map((stream) => {
            const streamPinned = resolveProduct(stream.pinnedProductId, stream);
            const streamBasket = stream.basketProductIds.map((id) => resolveProduct(id, stream));
            const titleText = lang === 'en' ? stream.titleEn : stream.title;
            const catText = catLabels[stream.category];

            return (
              <article
                key={stream.id}
                className="group rounded-2xl bg-[#131924] border border-white/[0.08] hover:border-teal-400/40 overflow-hidden flex flex-col transition-all min-w-0"
              >
                {/* Clickable Thumbnail Preview */}
                <button
                  type="button"
                  onClick={() => handleOpenLiveRoom(stream.id)}
                  className="relative aspect-[16/10] w-full overflow-hidden bg-[#070A10] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                  aria-label={`${lt.enterLive}: ${titleText}`}
                >
                  <SafeImage
                    src={stream.posterImage}
                    alt={titleText}
                    fallbackLabel={titleText}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/40"
                    aria-hidden="true"
                  />

                  {/* Top Row: LIVE + Viewers */}
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold tracking-wide shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                        LIVE
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-md border border-white/10 text-[11px] font-medium text-white tabular-nums shrink-0">
                        <Eye className="w-3 h-3 text-slate-300" aria-hidden="true" />
                        {(stream.viewers + viewerOffset).toLocaleString(
                          lang === 'en' ? 'en-US' : 'id-ID'
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Bottom Row: Category Badge + Main Product Price */}
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 min-w-0">
                    <span className="px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md border border-white/10 text-[11px] font-medium text-teal-300 truncate">
                      {catText}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-[11px] font-bold text-white tabular-nums shrink-0">
                      {formatCurrency(streamPinned.price, currency)}
                    </span>
                  </div>
                </button>

                {/* Card Details & Actions */}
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

                    <button
                      type="button"
                      onClick={() => handleOpenLiveRoom(stream.id)}
                      className="mt-2 text-left w-full focus-visible:outline-none"
                    >
                      <h2 className="text-sm font-semibold text-white leading-snug line-clamp-2 group-hover:text-teal-300 transition-colors">
                        {titleText}
                      </h2>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 pt-2.5 border-t border-white/[0.06]">
                    <button
                      type="button"
                      onClick={() => handleOpenLiveRoom(stream.id)}
                      className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl bg-teal-400 hover:bg-teal-300 active:scale-[0.98] text-[#051314] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap min-w-0"
                    >
                      <Radio className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{lt.enterLive}</span>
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
      ) : (
        <div className="mt-8 rounded-2xl bg-[#131924] border border-white/[0.08] p-10 text-center">
          <Radio className="w-8 h-8 text-slate-500 mx-auto" aria-hidden="true" />
          <h2 className="mt-3 text-base font-semibold text-white">{lt.emptyTitle}</h2>
          <p className="mt-1 text-sm text-slate-400">{lt.emptySubtitle}</p>
          <button
            type="button"
            onClick={() => setSelectedCategory('Semua')}
            className="mt-4 min-h-[44px] px-5 py-2 rounded-xl bg-teal-400 text-[#051314] text-sm font-semibold hover:bg-teal-300 transition-colors"
          >
            {lt.resetFilter}
          </button>
        </div>
      )}

      {/* Live Room Modal / Fullscreen Theater Stage (Opens only when a card is clicked) */}
      {activeStream && activePinnedProduct && (
        <div
          className="fixed inset-0 z-[45] bg-[#0B0F17] lg:bg-black/80 lg:backdrop-blur-sm flex flex-col lg:items-center lg:justify-center lg:p-6"
          onClick={handleCloseLiveRoom}
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'en' ? activeStream.titleEn : activeStream.title}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full h-[100dvh] lg:h-auto lg:max-w-5xl lg:max-h-[90dvh] bg-[#0B0F17] lg:bg-[#131924] lg:rounded-3xl lg:border lg:border-white/10 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Top Room Header Bar */}
            <div className="shrink-0 pt-[env(safe-area-inset-top,0px)] px-3 sm:px-4 lg:px-5 py-2.5 lg:py-3 border-b border-white/[0.08] bg-[#0B0F17]/95 lg:bg-[#131924] flex items-center justify-between gap-2 min-w-0">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <button
                  type="button"
                  onClick={handleCloseLiveRoom}
                  aria-label={t.settings.backButton}
                  className="min-h-[40px] px-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline">{t.settings.backButton}</span>
                </button>

                <SafeImage
                  src={activeStream.storeAvatar}
                  alt={activeStream.hostName}
                  fallbackLabel={activeStream.storeName}
                  fallbackVariant="avatar"
                  className="w-8 h-8 rounded-full object-cover object-top border border-teal-400/50 shrink-0"
                />

                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-xs sm:text-sm font-semibold text-white min-w-0">
                    <span className="truncate">{activeStream.storeName}</span>
                    <BadgeCheck className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                  </div>
                  <p className="text-[11px] text-slate-400 truncate">{activeStream.location}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-600 text-white text-[10px] font-bold tracking-wide shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                  LIVE
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[11px] font-medium text-white tabular-nums shrink-0">
                  <Eye className="w-3 h-3 text-slate-300" />
                  {(activeStream.viewers + viewerOffset).toLocaleString(
                    lang === 'en' ? 'en-US' : 'id-ID'
                  )}
                </span>

                <button
                  type="button"
                  onClick={onToggleDataSaver}
                  aria-pressed={dataSaverMode}
                  title={t.dataSaver.tooltip}
                  className={`hidden md:inline-flex min-h-[36px] px-3 rounded-xl border text-xs font-medium items-center gap-1.5 shrink-0 transition-colors ${
                    dataSaverMode
                      ? 'bg-[#06B6D4]/20 border-[#06B6D4]/50 text-[#67E8F9]'
                      : 'bg-[#0B0F17] border-white/10 text-slate-300 hover:border-white/25'
                  }`}
                >
                  {dataSaverMode ? (
                    <SignalLow className="w-3.5 h-3.5 text-[#06B6D4]" />
                  ) : (
                    <Wifi className="w-3.5 h-3.5" />
                  )}
                  <span>{t.dataSaver.shortLabel}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCloseLiveRoom}
                  aria-label={lt.closeRoom}
                  className="min-h-[40px] min-w-[40px] rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.08] flex items-center justify-center shrink-0 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Live Room Body */}
            <div className="flex-1 min-h-0 overflow-y-auto android-scroll overscroll-y-contain p-3 sm:p-4 lg:p-5 pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] lg:pb-5">
              <div className="grid grid-cols-1 lg:grid-cols-[380px_minmax(0,1fr)] gap-4 lg:gap-5 items-start">
                {/* Live Video Player Stage */}
                <div className="relative w-full aspect-[9/14] sm:aspect-[9/11] lg:aspect-auto lg:h-[600px] rounded-2xl overflow-hidden bg-[#070A10] border border-white/10 shadow-xl">
                  {activeStream.videoUrl && !videoError ? (
                    <video
                      key={activeStream.id}
                      ref={liveVideoRef}
                      src={activeStream.videoUrl}
                      poster={activeStream.posterImage}
                      playsInline
                      loop
                      autoPlay
                      muted={effectiveMuted}
                      onError={() => setVideoError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <SafeImage
                      src={activeStream.posterImage}
                      alt={lang === 'en' ? activeStream.titleEn : activeStream.title}
                      fallbackLabel={activeStream.storeName}
                      className={`w-full h-full object-cover ${
                        dataSaverMode ? 'animate-ken-burns-paused' : 'animate-ken-burns'
                      }`}
                    />
                  )}

                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-black/45"
                    aria-hidden="true"
                  />

                  {/* Top Quality Badge & Sound Toggle */}
                  <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/10 text-[11px] font-medium text-[#67E8F9] whitespace-nowrap shrink-0 tabular-nums">
                      {dataSaverMode ? t.dataSaver.statusOn : t.dataSaver.statusOff}
                    </span>

                    <button
                      type="button"
                      onClick={handleToggleMute}
                      aria-label={effectiveMuted ? t.forYou.unmute : t.forYou.mute}
                      className="min-h-[36px] px-2.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-white inline-flex items-center gap-1.5 text-[11px] font-medium shrink-0"
                    >
                      {effectiveMuted ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5" />
                          {autoplayBlockedMuted && <span>{t.forYou.tapForSound}</span>}
                        </>
                      ) : (
                        <Volume2 className="w-3.5 h-3.5 text-teal-300" />
                      )}
                    </button>
                  </div>

                  {/* Mobile Bottom Overlay: Last 2 Chat Lines + Quick Product Pill + Cheer Heart */}
                  <div className="lg:hidden absolute bottom-3 left-3 right-3 z-10 flex items-end justify-between gap-2 min-w-0">
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="space-y-1">
                        {activeMessages.slice(-2).map((msg) => (
                          <div
                            key={msg.id}
                            className="rounded-lg bg-black/40 backdrop-blur-sm px-2.5 py-1 text-[11px] text-slate-100 border border-white/[0.06] truncate max-w-full"
                          >
                            <span
                              className={`font-semibold mr-1 ${
                                msg.isHost ? 'text-teal-300' : 'text-slate-300'
                              }`}
                            >
                              {msg.user}
                              {msg.isHost ? lt.hostSuffix : ''}:
                            </span>
                            <span>
                              {lang === 'en' ? (msg.messageEn ?? msg.message) : msg.message}
                            </span>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          openShowcaseDrawer(activePinnedProduct, activeBasketProducts)
                        }
                        className="inline-flex items-center gap-2 max-w-full min-h-[38px] pl-1 pr-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 hover:border-teal-400/60 text-left transition-colors"
                      >
                        <SafeImage
                          src={activePinnedProduct.image}
                          alt={
                            lang === 'en' ? activePinnedProduct.nameEn : activePinnedProduct.name
                          }
                          fallbackLabel={activePinnedProduct.name}
                          className="w-6 h-6 rounded-full object-cover shrink-0 border border-white/15"
                        />
                        <span className="text-xs font-medium text-white truncate min-w-0">
                          {lang === 'en' ? activePinnedProduct.nameEn : activePinnedProduct.name}
                        </span>
                        <span className="text-xs font-bold text-teal-300 tabular-nums shrink-0 whitespace-nowrap">
                          {formatCurrency(activePinnedProduct.price, currency)}
                        </span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={triggerFloatingHeart}
                      aria-label={lt.cheerAria}
                      className="min-h-[44px] min-w-[44px] flex flex-col items-center justify-center text-white shrink-0"
                    >
                      <span className="w-10 h-10 rounded-full bg-rose-500/25 border border-rose-400/50 flex items-center justify-center text-rose-400 active:scale-90 transition-transform">
                        <Heart className="w-5 h-5 fill-rose-400" />
                      </span>
                      <span className="mt-0.5 text-[10px] font-medium tabular-nums">
                        {cheersCount}
                      </span>
                    </button>
                  </div>

                  {/* Floating Hearts Burst Overlay */}
                  <div
                    className="pointer-events-none absolute inset-0 overflow-hidden z-20"
                    aria-hidden="true"
                  >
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
                      {catLabels[activeStream.category]} · {activeStream.hostName}
                    </p>
                    <h2 className="mt-0.5 text-base font-semibold text-white leading-snug line-clamp-2">
                      {lang === 'en' ? activeStream.titleEn : activeStream.title}
                    </h2>
                  </div>
                </div>

                {/* Right Panel: Pinned Product + Basket Switcher + Live Chat */}
                <div className="flex flex-col gap-4 min-w-0">
                  {/* Pinned Product Card */}
                  <div className="rounded-2xl bg-[#131924] lg:bg-[#0B0F17]/75 border border-white/[0.08] p-4 min-w-0">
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
                          src={activePinnedProduct.image}
                          alt={
                            lang === 'en' ? activePinnedProduct.nameEn : activePinnedProduct.name
                          }
                          fallbackLabel={activePinnedProduct.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-semibold text-white truncate">
                          {lang === 'en' ? activePinnedProduct.nameEn : activePinnedProduct.name}
                        </h3>
                        <p className="mt-0.5 text-base font-bold text-teal-300 tabular-nums">
                          {formatCurrency(activePinnedProduct.price, currency)}
                        </p>
                        <p className="text-[11px] text-slate-400 tabular-nums">
                          {t.badges.stockLabel} {activePinnedProduct.stock}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <a
                        href={buildSmessagingUrl(activePinnedProduct, null, lang)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => handleBuyClick(activePinnedProduct)}
                        className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#051314] font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap min-w-0"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">{t.cta.buyChatSmessaging}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          openShowcaseDrawer(activePinnedProduct, activeBasketProducts)
                        }
                        className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-slate-200 text-xs font-medium shrink-0 transition-colors"
                      >
                        {lt.openShowcase}
                      </button>
                    </div>
                  </div>

                  {/* Live Basket Switcher */}
                  <div className="rounded-2xl bg-[#131924] lg:bg-[#0B0F17]/75 border border-white/[0.08] p-4 min-w-0">
                    <div className="flex items-center justify-between mb-3 gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <ShoppingBag className="w-4 h-4 text-teal-400 shrink-0" aria-hidden="true" />
                        <h3 className="text-sm font-semibold text-white truncate tabular-nums">
                          {lt.basketTitle} ({activeBasketProducts.length} {lt.productsWord})
                        </h3>
                      </div>
                      <span className="text-xs text-slate-400 shrink-0">{lt.tapToPin}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {activeBasketProducts.map((item) => {
                        const isPinned = item.id === activePinnedProduct.id;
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
                  <div className="rounded-2xl bg-[#131924] lg:bg-[#0B0F17]/75 border border-white/[0.08] p-4 flex flex-col min-w-0">
                    <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.08] gap-2">
                      <h3 className="text-sm font-semibold text-white truncate">{lt.chatTitle}</h3>
                      <span className="text-xs text-slate-400 tabular-nums shrink-0">
                        {activeMessages.length} {lt.messagesWord}
                      </span>
                    </div>

                    <div className="py-3 space-y-2 h-48 lg:h-52 overflow-y-auto overscroll-y-contain pr-1">
                      {activeMessages.map((msg) => (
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

                    <form
                      onSubmit={handleSendChat}
                      className="pt-2.5 border-t border-white/[0.08] flex gap-2"
                    >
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
            </div>
          </div>
        </div>
      )}

      {/* Live Stream Showcase Drawer (z-50 sits cleanly above Live Room modal z-[45]) */}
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
