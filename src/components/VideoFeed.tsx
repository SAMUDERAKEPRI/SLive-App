import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BadgeCheck,
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Film,
  Heart,
  MapPin,
  MessageCircle,
  MessageSquare,
  Play,
  Send,
  Share2,
  ShieldCheck,
  SignalLow,
  Volume2,
  VolumeX,
  Wifi,
  X,
} from 'lucide-react';
import {
  SMESSAGING_URL,
  buildSmessagingMessage,
  buildSmessagingUrl,
  formatCompactNumber,
  formatCurrency,
} from '../data/mockSliveData';
import { UI_TEXT } from '../i18n/translations';
import type {
  CurrencyCode,
  Language,
  ProductVariant,
  ShortVideoItem,
  UmkmProduct,
  VideoComment,
} from '../types/slive';
import { CommentSheet } from './CommentSheet';
import { ProductDrawer } from './ProductDrawer';
import { SafeImage } from './SafeImage';
import { SponsoredAdCard } from './SponsoredAdCard';
import { VideoCard } from './VideoCard';

type FeedEntry =
  | { kind: 'video'; id: string; video: ShortVideoItem; videoIndex: number }
  | { kind: 'ad'; id: string; slotNumber: number };

interface VideoFeedProps {
  lang: Language;
  currency: CurrencyCode;
  videos: ShortVideoItem[];
  products: UmkmProduct[];
  likedIds: Record<string, boolean>;
  savedIds: Record<string, boolean>;
  commentsByVideo: Record<string, VideoComment[]>;
  dataSaverMode: boolean;
  defaultMuted: boolean;
  autoPlayVideos: boolean;
  autoOpenVideoId?: string | null;
  onClearAutoOpenVideo?: () => void;
  onToggleDataSaver: () => void;
  onToggleLike: (videoId: string) => void;
  onToggleSave: (videoId: string) => void;
  onAddComment: (videoId: string, text: string) => void;
  onOpenSmessaging: (product: UmkmProduct, variant?: ProductVariant | null) => void;
}

export function VideoFeed({
  lang,
  currency,
  videos,
  products,
  likedIds,
  savedIds,
  commentsByVideo,
  dataSaverMode,
  defaultMuted,
  autoPlayVideos,
  autoOpenVideoId,
  onClearAutoOpenVideo,
  onToggleDataSaver,
  onToggleLike,
  onToggleSave,
  onAddComment,
  onOpenSmessaging,
}: VideoFeedProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [theaterOpen, setTheaterOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(defaultMuted);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [shareToast, setShareToast] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [theaterCommentDraft, setTheaterCommentDraft] = useState('');
  const [drawerProduct, setDrawerProduct] = useState<UmkmProduct | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const t = UI_TEXT[lang];
  const fy = t.forYou;

  useEffect(() => {
    setIsMuted(defaultMuted);
  }, [defaultMuted]);

  const feedEntries = useMemo<FeedEntry[]>(() => {
    const entries: FeedEntry[] = [];
    let adCount = 0;
    videos.forEach((video, idx) => {
      entries.push({ kind: 'video', id: video.id, video, videoIndex: idx });
      if ((idx + 1) % 5 === 0) {
        adCount += 1;
        entries.push({ kind: 'ad', id: `ad-slot-${adCount}`, slotNumber: adCount });
      }
    });
    return entries;
  }, [videos]);

  useEffect(() => {
    if (!autoOpenVideoId) return;
    const targetFeedIdx = feedEntries.findIndex(
      (e) => e.kind === 'video' && e.video.id === autoOpenVideoId
    );
    const idxToFocus = targetFeedIdx >= 0 ? targetFeedIdx : 0;
    setActiveIndex(idxToFocus);
    if (scrollContainerRef.current && scrollContainerRef.current.clientHeight > 0) {
      scrollContainerRef.current.scrollTo({
        top: idxToFocus * scrollContainerRef.current.clientHeight,
        behavior: 'auto',
      });
    }
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      setTheaterOpen(true);
    }
    onClearAutoOpenVideo?.();
  }, [autoOpenVideoId, feedEntries, onClearAutoOpenVideo]);

  const safeFeedIndex = Math.min(activeIndex, Math.max(0, feedEntries.length - 1));
  const currentEntry = feedEntries[safeFeedIndex];
  const currentVideo: ShortVideoItem | undefined =
    currentEntry?.kind === 'video' ? currentEntry.video : videos[0];

  const findProduct = useCallback(
    (productId: string, fallbackVideo?: ShortVideoItem): UmkmProduct => {
      const matched = products.find((p) => p.id === productId) ?? products[0];
      if (matched) return matched;
      return {
        id: productId || 'umkm-product',
        name: fallbackVideo?.title ?? 'Produk UMKM Kepri',
        nameEn: fallbackVideo?.titleEn ?? 'Kepri MSME Product',
        price: 25000,
        storeName: fallbackVideo?.storeName ?? 'UMKM SLive',
        ownerName: fallbackVideo?.ownerName ?? fallbackVideo?.creatorName,
        storeAvatar: fallbackVideo?.storeAvatar,
        storeLocation: fallbackVideo?.location ?? 'Kepulauan Riau',
        verified: Boolean(fallbackVideo?.verified),
        category: 'Kuliner Kepri',
        soldCount: 0,
        rating: '5.0',
        stock: 1,
        weight: '250g',
        image: fallbackVideo?.posterImage ?? '/products/1.jpg',
        description: fallbackVideo?.caption ?? '',
        descriptionEn: fallbackVideo?.captionEn ?? '',
        smessagingUrl: SMESSAGING_URL,
      };
    },
    [products]
  );

  const currentProduct = currentVideo ? findProduct(currentVideo.pinnedProductId, currentVideo) : null;
  const currentComments = currentVideo
    ? commentsByVideo[currentVideo.id] ?? currentVideo.initialComments
    : [];
  const currentCommentTotal = currentVideo
    ? currentVideo.commentsCount + (currentComments.length - currentVideo.initialComments.length)
    : 0;
  const isCurrentLiked = currentVideo ? Boolean(likedIds[currentVideo.id]) : false;
  const isCurrentSaved = currentVideo ? Boolean(savedIds[currentVideo.id]) : false;
  const currentLikeTotal = currentVideo ? currentVideo.likes + (isCurrentLiked ? 1 : 0) : 0;

  const navigateIndex = useCallback(
    (idx: number) => {
      const bounded = Math.max(0, Math.min(feedEntries.length - 1, idx));
      setActiveIndex(bounded);
      const container = scrollContainerRef.current;
      if (container && container.clientHeight > 0) {
        container.scrollTo({
          top: bounded * container.clientHeight,
          behavior: 'smooth',
        });
      }
    },
    [feedEntries.length]
  );

  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (!container || container.clientHeight === 0) return;
    const nextIdx = Math.round(container.scrollTop / container.clientHeight);
    const bounded = Math.max(0, Math.min(feedEntries.length - 1, nextIdx));
    if (bounded !== safeFeedIndex) {
      setActiveIndex(bounded);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (commentsOpen || drawerProduct) return;

      if (e.key === 'Escape' && theaterOpen) {
        setTheaterOpen(false);
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        navigateIndex(safeFeedIndex + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        navigateIndex(safeFeedIndex - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [safeFeedIndex, commentsOpen, drawerProduct, navigateIndex, theaterOpen]);

  const handleShare = async (video: ShortVideoItem) => {
    const title = lang === 'en' ? video.titleEn : video.title;
    const url = window.location.href;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${video.storeName} · SLive`,
          text: title,
          url,
        });
        return;
      } catch {
        // Fallback to clipboard when user cancels or WebView restricts navigator.share
      }
    }

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      }
    } catch {
      // Ignore clipboard failure
    }
    setCopiedId(video.id);
    setShareToast(true);
    window.setTimeout(() => {
      setCopiedId(null);
      setShareToast(false);
    }, 2200);
  };

  const handleTheaterCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentVideo) return;
    const trimmed = theaterCommentDraft.trim();
    if (!trimmed) return;
    onAddComment(currentVideo.id, trimmed);
    setTheaterCommentDraft('');
  };

  const handleBuyProduct = async (product: UmkmProduct) => {
    const autoMessage = buildSmessagingMessage(product, null, lang);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(autoMessage);
      }
    } catch {
      // Clipboard fallback
    }
    onOpenSmessaging(product, null);
  };

  if (!currentVideo || !currentProduct) {
    return (
      <section
        aria-label={fy.sectionAria}
        className="w-full h-full flex items-center justify-center px-6 py-16 text-center"
      >
        <div className="max-w-sm rounded-2xl bg-[#131924] border border-white/[0.08] p-8 space-y-2">
          <Film className="w-8 h-8 text-slate-500 mx-auto" aria-hidden="true" />
          <h2 className="text-base font-semibold text-white">
            {lang === 'en' ? 'No videos published yet' : 'Belum ada video tayang'}
          </h2>
          <p className="text-xs text-slate-400">
            {lang === 'en'
              ? 'New short MSME showcase videos uploaded from SLive Studio will appear here.'
              : 'Video pendek UMKM yang diunggah melalui SLive Studio akan langsung tampil di sini.'}
          </p>
        </div>
      </section>
    );
  }

  const currentVideoTitle = lang === 'en' ? currentVideo.titleEn : currentVideo.title;
  const currentVideoCaption = lang === 'en' ? currentVideo.captionEn : currentVideo.caption;
  const currentProductName = lang === 'en' ? currentProduct.nameEn : currentProduct.name;

  return (
    <section
      aria-label={fy.sectionAria}
      className="w-full h-full lg:h-auto overflow-hidden lg:overflow-visible"
    >
      {/* 1. MOBILE & TABLET (< 1024px): Immersive Vertical 9:16 Scroll-Snap Video Feed */}
      <div className="lg:hidden w-full h-full overflow-hidden bg-[#070A10]">
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="w-full h-full overflow-y-auto snap-y snap-mandatory no-scrollbar overscroll-y-contain"
        >
          {feedEntries.map((entry, feedIdx) => {
            if (entry.kind === 'ad') {
              return (
                <div key={entry.id} className="w-full h-full snap-start snap-always shrink-0">
                  <SponsoredAdCard
                    lang={lang}
                    slotNumber={entry.slotNumber}
                    variant="fullscreen"
                    onContinue={() => navigateIndex(feedIdx + 1)}
                  />
                </div>
              );
            }

            const { video, videoIndex } = entry;
            const product = findProduct(video.pinnedProductId, video);
            const vidComments = commentsByVideo[video.id] ?? video.initialComments;
            const vidCommentTotal =
              video.commentsCount + (vidComments.length - video.initialComments.length);

            return (
              <div key={entry.id} className="w-full h-full snap-start snap-always shrink-0">
                <VideoCard
                  lang={lang}
                  currency={currency}
                  video={video}
                  product={product}
                  index={videoIndex}
                  total={videos.length}
                  isActive={feedIdx === safeFeedIndex}
                  isMuted={isMuted}
                  autoPlayEnabled={autoPlayVideos}
                  dataSaverMode={dataSaverMode}
                  isLiked={Boolean(likedIds[video.id])}
                  isSaved={Boolean(savedIds[video.id])}
                  isCopied={copiedId === video.id}
                  commentCount={vidCommentTotal}
                  onToggleMute={() => setIsMuted((m) => !m)}
                  onToggleLike={() => onToggleLike(video.id)}
                  onToggleSave={() => onToggleSave(video.id)}
                  onOpenComments={() => {
                    setActiveIndex(feedIdx);
                    setCommentsOpen(true);
                  }}
                  onOpenProduct={() => {
                    setActiveIndex(feedIdx);
                    setDrawerProduct(product);
                  }}
                  onShare={() => void handleShare(video)}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. DESKTOP WEB (>= 1024px): Multi-Video Responsive Discovery Grid (3-4 Columns) */}
      <div className="hidden lg:block w-full max-w-7xl mx-auto px-6 py-6 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#06B6D4]">
              <span className="tabular-nums">
                {videos.length} {fy.videoCountSuffix}
              </span>
              <span aria-hidden="true">·</span>
              <span>{dataSaverMode ? t.dataSaver.statusOn : t.dataSaver.statusOff}</span>
            </div>
            <h1 className="mt-0.5 text-2xl font-bold text-white tracking-tight">
              {fy.desktopTitle}
            </h1>
            <p className="mt-1 text-sm text-slate-400 max-w-2xl">{fy.desktopSubtitle}</p>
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

        <div className="grid grid-cols-3 xl:grid-cols-4 gap-5">
          {feedEntries.map((entry, feedIdx) => {
            if (entry.kind === 'ad') {
              return (
                <SponsoredAdCard
                  key={entry.id}
                  lang={lang}
                  slotNumber={entry.slotNumber}
                  variant="grid"
                  onOpen={() => {
                    setActiveIndex(feedIdx);
                    setTheaterOpen(true);
                  }}
                />
              );
            }

            const { video } = entry;
            const product = findProduct(video.pinnedProductId, video);
            const productName = lang === 'en' ? product.nameEn : product.name;
            const titleText = lang === 'en' ? video.titleEn : video.title;
            const isLiked = Boolean(likedIds[video.id]);
            const likeCount = video.likes + (isLiked ? 1 : 0);
            const vidComments = commentsByVideo[video.id] ?? video.initialComments;
            const commentTotal =
              video.commentsCount + (vidComments.length - video.initialComments.length);

            return (
              <article
                key={video.id}
                className="group rounded-2xl bg-[#131924] border border-white/[0.08] hover:border-teal-400/50 overflow-hidden flex flex-col transition-all min-w-0"
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveIndex(feedIdx);
                    setTheaterOpen(true);
                  }}
                  className="relative aspect-[9/14] w-full overflow-hidden bg-[#070A10] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                >
                  <SafeImage
                    src={video.posterImage}
                    alt={titleText}
                    fallbackLabel={titleText}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />

                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/35"
                    aria-hidden="true"
                  />

                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-md border border-white/10 text-[11px] text-slate-100 truncate max-w-[70%]">
                      <MapPin className="w-3 h-3 text-teal-400 shrink-0" aria-hidden="true" />
                      <span className="truncate">{video.location}</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[11px] font-medium text-slate-200 tabular-nums shrink-0">
                      0:05
                    </span>
                  </div>

                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="w-12 h-12 rounded-full bg-teal-400/90 text-[#051314] flex items-center justify-center shadow-xl">
                      <Play className="w-5 h-5 fill-[#051314] ml-0.5" />
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 min-w-0 space-y-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <SafeImage
                        src={video.storeAvatar}
                        alt={video.ownerName ?? video.storeName}
                        fallbackLabel={video.storeName}
                        fallbackVariant="avatar"
                        className="w-7 h-7 rounded-full object-cover object-top border border-teal-400/60 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1 text-xs font-semibold text-white min-w-0">
                          <span className="truncate">{video.storeName}</span>
                          {video.verified && (
                            <BadgeCheck className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                          )}
                        </div>
                      </div>
                    </div>

                    <h2 className="text-xs font-medium text-slate-100 leading-snug line-clamp-2">
                      {titleText}
                    </h2>

                    <div className="flex items-center gap-3 text-[11px] text-slate-300 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            isLiked ? 'text-rose-400 fill-rose-400' : 'text-slate-300'
                          }`}
                        />
                        {formatCompactNumber(likeCount, lang)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5 text-slate-300" />
                        {formatCompactNumber(commentTotal, lang)}
                      </span>
                    </div>
                  </div>
                </button>

                {/* Pinned UMKM Product Strip */}
                <button
                  type="button"
                  onClick={() => setDrawerProduct(product)}
                  className="p-3 bg-[#131924] hover:bg-[#18202E] border-t border-white/[0.06] flex items-center gap-2.5 text-left transition-colors min-w-0"
                >
                  <SafeImage
                    src={product.image}
                    alt={productName}
                    fallbackLabel={productName}
                    className="w-9 h-9 rounded-lg object-cover border border-white/10 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-white truncate">{productName}</p>
                    <p className="text-xs font-bold text-teal-300 tabular-nums mt-0.5">
                      {formatCurrency(product.price, currency)}
                    </p>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      </div>

      {/* 3. DESKTOP THEATER MODAL PLAYER (>= 1024px) */}
      {theaterOpen && (
        <div
          className="hidden lg:flex fixed inset-0 z-50 bg-black/85 backdrop-blur-md p-6 items-center justify-center"
          onClick={() => setTheaterOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={currentVideoTitle}
        >
          <div
            className="w-full max-w-5xl h-[86dvh] max-h-[820px] rounded-3xl bg-[#131924] border border-white/10 shadow-2xl overflow-hidden grid grid-cols-[auto_minmax(0,1fr)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Left: 9:16 Video or Sponsored Native Ad + Up/Down Navigation */}
            <div className="flex items-center gap-3 p-4 bg-[#070A10] h-full">
              <div className="h-full aspect-[9/16] rounded-2xl overflow-hidden border border-white/10">
                {currentEntry?.kind === 'ad' ? (
                  <SponsoredAdCard
                    lang={lang}
                    slotNumber={currentEntry.slotNumber}
                    variant="fullscreen"
                    onContinue={() => navigateIndex(safeFeedIndex + 1)}
                  />
                ) : (
                  <VideoCard
                    lang={lang}
                    currency={currency}
                    video={currentVideo}
                    product={currentProduct}
                    index={currentEntry?.kind === 'video' ? currentEntry.videoIndex : 0}
                    total={videos.length}
                    isActive
                    isMuted={isMuted}
                    autoPlayEnabled={autoPlayVideos}
                    dataSaverMode={dataSaverMode}
                    isLiked={isCurrentLiked}
                    isSaved={isCurrentSaved}
                    isCopied={copiedId === currentVideo.id}
                    commentCount={currentCommentTotal}
                    onToggleMute={() => setIsMuted((m) => !m)}
                    onToggleLike={() => onToggleLike(currentVideo.id)}
                    onToggleSave={() => onToggleSave(currentVideo.id)}
                    onOpenComments={() => {}}
                    onOpenProduct={() => setDrawerProduct(currentProduct)}
                    onShare={() => void handleShare(currentVideo)}
                  />
                )}
              </div>

              <div className="flex flex-col items-center gap-2 shrink-0 select-none">
                <button
                  type="button"
                  onClick={() => navigateIndex(safeFeedIndex - 1)}
                  disabled={safeFeedIndex === 0}
                  aria-label={fy.prevVideo}
                  className="w-10 h-10 rounded-full bg-[#131924] border border-white/10 text-white flex items-center justify-center hover:border-teal-400/50 hover:text-teal-300 disabled:opacity-35 disabled:pointer-events-none transition-colors"
                >
                  <ChevronUp className="w-5 h-5" />
                </button>
                <span className="text-[11px] font-semibold text-slate-400 tabular-nums">
                  {safeFeedIndex + 1}/{feedEntries.length}
                </span>
                <button
                  type="button"
                  onClick={() => navigateIndex(safeFeedIndex + 1)}
                  disabled={safeFeedIndex === feedEntries.length - 1}
                  aria-label={fy.nextVideo}
                  className="w-10 h-10 rounded-full bg-[#131924] border border-white/10 text-white flex items-center justify-center hover:border-teal-400/50 hover:text-teal-300 disabled:opacity-35 disabled:pointer-events-none transition-colors"
                >
                  <ChevronDown className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Right: Creator Info, Pinned Product, SMessaging CTA & Comments */}
            <div className="flex flex-col min-w-0 h-full border-l border-white/[0.08]">
              <div className="shrink-0 p-4 border-b border-white/[0.08] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <SafeImage
                    src={currentVideo.storeAvatar}
                    alt={currentVideo.ownerName ?? currentVideo.storeName}
                    fallbackLabel={currentVideo.storeName}
                    fallbackVariant="avatar"
                    className="w-10 h-10 rounded-full object-cover object-top border border-teal-400/50 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-sm font-bold text-white min-w-0">
                      <span className="truncate">{currentVideo.storeName}</span>
                      {currentVideo.verified && (
                        <BadgeCheck className="w-4 h-4 text-teal-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-slate-400 truncate">
                      {currentVideo.creatorHandle} · {currentVideo.location}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setTheaterOpen(false)}
                  aria-label={t.cta.closeDetail}
                  className="w-10 h-10 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.06] flex items-center justify-center shrink-0 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="shrink-0 p-4 border-b border-white/[0.08] space-y-3">
                <div>
                  <h2 className="text-sm font-semibold text-white leading-snug">
                    {currentVideoTitle}
                  </h2>
                  <p className="mt-1 text-xs text-slate-300 leading-relaxed line-clamp-3">
                    {currentVideoCaption}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => onToggleLike(currentVideo.id)}
                    className={`min-h-[36px] px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors tabular-nums ${
                      isCurrentLiked
                        ? 'bg-rose-500/20 border-rose-400/50 text-rose-300'
                        : 'bg-[#0B0F17] border-white/10 text-slate-200 hover:border-white/25'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${isCurrentLiked ? 'fill-rose-400' : ''}`} />
                    <span>{formatCompactNumber(currentLikeTotal, lang)}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleSave(currentVideo.id)}
                    className={`min-h-[36px] px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                      isCurrentSaved
                        ? 'bg-amber-400/20 border-amber-300/50 text-amber-300'
                        : 'bg-[#0B0F17] border-white/10 text-slate-200 hover:border-white/25'
                    }`}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${isCurrentSaved ? 'fill-amber-300' : ''}`} />
                    <span>{fy.save}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleShare(currentVideo)}
                    className="min-h-[36px] px-3 rounded-xl bg-[#0B0F17] border border-white/10 hover:border-white/25 text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 transition-colors tabular-nums"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>
                      {copiedId === currentVideo.id
                        ? fy.copied
                        : formatCompactNumber(currentVideo.shares, lang)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    aria-label={isMuted ? fy.unmute : fy.mute}
                    className="min-h-[36px] px-3 rounded-xl bg-[#0B0F17] border border-white/10 hover:border-white/25 text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                  >
                    {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>{isMuted ? fy.mute : fy.unmute}</span>
                  </button>
                </div>
              </div>

              <div className="shrink-0 p-4 border-b border-white/[0.08] bg-[#0B0F17]/40 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-teal-300 truncate">
                    {fy.pinnedHeading}
                  </span>
                  {currentProduct.halalId && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/30 text-[10px] font-medium text-emerald-300 shrink-0">
                      <ShieldCheck className="w-3 h-3 shrink-0" />
                      {t.badges.halalIndonesia}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 min-w-0">
                  <SafeImage
                    src={currentProduct.image}
                    alt={currentProductName}
                    fallbackLabel={currentProductName}
                    className="w-14 h-14 rounded-xl object-cover border border-white/10 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-white truncate">
                      {currentProductName}
                    </h3>
                    <p className="text-base font-bold text-teal-300 tabular-nums mt-0.5">
                      {formatCurrency(currentProduct.price, currency)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={buildSmessagingUrl(currentProduct, null, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => void handleBuyProduct(currentProduct)}
                    className="flex-1 min-h-[40px] px-3 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#051314] font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors min-w-0"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{t.cta.buyChatSmessaging}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setDrawerProduct(currentProduct)}
                    className="min-h-[40px] px-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-slate-200 text-xs font-medium shrink-0 transition-colors"
                  >
                    {currentProduct.variants?.length ? t.cta.viewVariant : t.cta.viewDetail}
                  </button>
                </div>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain p-4 space-y-3">
                <p className="text-xs font-semibold text-slate-400 tabular-nums">
                  {fy.viewerComments} ({currentCommentTotal})
                </p>
                {currentComments.map((c) => (
                  <div key={c.id} className="rounded-xl bg-[#0B0F17]/70 px-3 py-2 text-xs min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-semibold text-slate-100 truncate">{c.user}</span>
                      <span className="text-slate-500 shrink-0">·</span>
                      <span className="text-slate-400 shrink-0 tabular-nums">
                        {lang === 'en' ? (c.timeEn ?? c.time) : c.time}
                      </span>
                    </div>
                    <p className="mt-0.5 text-slate-300 leading-relaxed break-words">
                      {lang === 'en' ? (c.textEn ?? c.text) : c.text}
                    </p>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleTheaterCommentSubmit}
                className="shrink-0 p-3.5 border-t border-white/[0.08] flex items-center gap-2 bg-[#131924]"
              >
                <input
                  type="text"
                  value={theaterCommentDraft}
                  onChange={(e) => setTheaterCommentDraft(e.target.value)}
                  placeholder={fy.commentPlaceholder}
                  className="flex-1 min-w-0 min-h-[40px] rounded-xl bg-[#0B0F17] border border-white/10 px-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
                />
                <button
                  type="submit"
                  aria-label={fy.send}
                  className="min-h-[40px] min-w-[40px] px-3 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#051314] font-semibold flex items-center justify-center shrink-0 transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Share Link Copied Toast */}
      {shareToast && (
        <div
          role="status"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-teal-400 text-[#051314] text-xs font-semibold shadow-xl flex items-center gap-1.5"
        >
          <Check className="w-3.5 h-3.5 shrink-0" />
          <span>{fy.linkCopiedToast}</span>
        </div>
      )}

      {/* Mobile/Tablet Comments Bottom Sheet */}
      <CommentSheet
        lang={lang}
        open={commentsOpen}
        comments={currentComments}
        totalCount={currentCommentTotal}
        onClose={() => setCommentsOpen(false)}
        onSubmitComment={(text) => onAddComment(currentVideo.id, text)}
      />

      {/* Pinned Product Bottom Sheet / Modal */}
      <ProductDrawer
        lang={lang}
        currency={currency}
        product={drawerProduct}
        onClose={() => setDrawerProduct(null)}
        onOpenSmessaging={onOpenSmessaging}
      />
    </section>
  );
}
