import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Heart,
  MessageSquare,
  Share2,
  ShoppingBag,
  SignalLow,
  Volume2,
  VolumeX,
  Wifi,
} from 'lucide-react';
import { SHORT_VIDEOS, formatCompactNumber, getProductById } from '../data/mockSliveData';
import { UI_TEXT } from '../i18n/translations';
import type { Language, ProductVariant, UmkmProduct, VideoComment } from '../types/slive';
import { CommentSheet } from './CommentSheet';
import { ProductDrawer } from './ProductDrawer';
import { VideoCard } from './VideoCard';

interface VideoFeedProps {
  lang: Language;
  dataSaverMode: boolean;
  onToggleDataSaver: () => void;
  onOpenSmessaging: (product: UmkmProduct, variant?: ProductVariant | null) => void;
}

export function VideoFeed({
  lang,
  dataSaverMode,
  onToggleDataSaver,
  onOpenSmessaging,
}: VideoFeedProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [drawerProduct, setDrawerProduct] = useState<UmkmProduct | null>(null);
  const [commentsByVideo, setCommentsByVideo] = useState<Record<string, VideoComment[]>>(() => {
    const map: Record<string, VideoComment[]> = {};
    for (const v of SHORT_VIDEOS) {
      map[v.id] = v.initialComments;
    }
    return map;
  });

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const t = UI_TEXT[lang];
  const fy = t.forYou;

  const currentVideo = SHORT_VIDEOS[activeIndex];
  const currentProduct = getProductById(currentVideo.pinnedProductId);
  const currentComments = commentsByVideo[currentVideo.id] ?? [];
  const currentCommentTotal =
    currentVideo.commentsCount +
    (currentComments.length - currentVideo.initialComments.length);
  const isCurrentLiked = Boolean(likedIds[currentVideo.id]);
  const currentLikeTotal = currentVideo.likes + (isCurrentLiked ? 1 : 0);

  const scrollToIndex = useCallback((idx: number) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const bounded = Math.max(0, Math.min(SHORT_VIDEOS.length - 1, idx));
    setActiveIndex(bounded);
    container.scrollTo({
      top: bounded * container.clientHeight,
      behavior: 'smooth',
    });
  }, []);

  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (!container || container.clientHeight === 0) return;
    const nextIdx = Math.round(container.scrollTop / container.clientHeight);
    const bounded = Math.max(0, Math.min(SHORT_VIDEOS.length - 1, nextIdx));
    if (bounded !== activeIndex) {
      setActiveIndex(bounded);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (commentsOpen || drawerProduct) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        scrollToIndex(activeIndex + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        scrollToIndex(activeIndex - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, commentsOpen, drawerProduct, scrollToIndex]);

  const handleShare = async (videoId: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(window.location.href);
      }
    } catch {
      // Clipboard may be restricted in preview iframe
    }
    setCopiedId(videoId);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSubmitComment = (text: string) => {
    const newComment: VideoComment = {
      id: `user-${Date.now()}`,
      user: fy.guestUser,
      text,
      textEn: text,
      time: fy.justNow,
      timeEn: fy.justNow,
    };
    setCommentsByVideo((prev) => ({
      ...prev,
      [currentVideo.id]: [newComment, ...(prev[currentVideo.id] ?? [])],
    }));
  };

  return (
    <section
      aria-label={fy.sectionAria}
      className="w-full h-full flex items-center justify-center lg:px-6 lg:py-4 overflow-hidden"
    >
      <div className="w-full h-full lg:w-auto flex items-center justify-center gap-5">
        {/* Centered 9:16 Vertical Video Stage (~90dvh on Desktop, 100% height on Mobile) */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="w-full h-full lg:h-[88dvh] lg:max-h-[880px] lg:w-auto lg:aspect-[9/16] lg:max-w-[495px] lg:rounded-3xl lg:border lg:border-white/10 lg:shadow-2xl overflow-y-auto snap-y snap-mandatory no-scrollbar overscroll-y-contain bg-[#070A10]"
        >
          {SHORT_VIDEOS.map((video, idx) => {
            const product = getProductById(video.pinnedProductId);
            const vidComments = commentsByVideo[video.id] ?? [];
            const vidCommentTotal =
              video.commentsCount + (vidComments.length - video.initialComments.length);

            return (
              <div key={video.id} className="w-full h-full snap-start snap-always shrink-0">
                <VideoCard
                  lang={lang}
                  video={video}
                  product={product}
                  index={idx}
                  total={SHORT_VIDEOS.length}
                  isActive={idx === activeIndex}
                  isMuted={isMuted}
                  dataSaverMode={dataSaverMode}
                  isLiked={Boolean(likedIds[video.id])}
                  isCopied={copiedId === video.id}
                  commentCount={vidCommentTotal}
                  onToggleMute={() => setIsMuted((m) => !m)}
                  onToggleDataSaver={onToggleDataSaver}
                  onToggleLike={() =>
                    setLikedIds((prev) => ({ ...prev, [video.id]: !prev[video.id] }))
                  }
                  onOpenComments={() => {
                    setActiveIndex(idx);
                    setCommentsOpen(true);
                  }}
                  onOpenProduct={() => {
                    setActiveIndex(idx);
                    setDrawerProduct(product);
                  }}
                  onShare={() => handleShare(video.id)}
                />
              </div>
            );
          })}
        </div>

        {/* Desktop Outside-Right Control Column: Up/Down Navigation + Action Buttons */}
        <div className="hidden lg:flex flex-col items-center justify-between h-[88dvh] max-h-[880px] py-2 shrink-0 select-none">
          {/* Up / Down Video Navigation */}
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToIndex(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label={fy.prevVideo}
              className="w-11 h-11 rounded-full bg-[#131924] border border-white/10 text-white flex items-center justify-center hover:border-teal-400/50 hover:text-teal-300 disabled:opacity-35 disabled:pointer-events-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
            >
              <ChevronUp className="w-5 h-5" />
            </button>
            <span className="text-[11px] font-semibold text-slate-400 tabular-nums">
              {activeIndex + 1}/{SHORT_VIDEOS.length}
            </span>
            <button
              type="button"
              onClick={() => scrollToIndex(activeIndex + 1)}
              disabled={activeIndex === SHORT_VIDEOS.length - 1}
              aria-label={fy.nextVideo}
              className="w-11 h-11 rounded-full bg-[#131924] border border-white/10 text-white flex items-center justify-center hover:border-teal-400/50 hover:text-teal-300 disabled:opacity-35 disabled:pointer-events-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
            >
              <ChevronDown className="w-5 h-5" />
            </button>
          </div>

          {/* External Right Action Rail: Like, Komentar, Produk, Bagikan, Hemat Kuota, Mute */}
          <div className="flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() =>
                setLikedIds((prev) => ({
                  ...prev,
                  [currentVideo.id]: !prev[currentVideo.id],
                }))
              }
              aria-label={isCurrentLiked ? fy.unlike : fy.like}
              className="flex flex-col items-center text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl"
            >
              <span
                className={`w-11 h-11 rounded-full flex items-center justify-center border transition-transform active:scale-90 ${
                  isCurrentLiked
                    ? 'bg-rose-500/20 border-rose-400/60 text-rose-400'
                    : 'bg-[#131924] border-white/10 text-white hover:border-white/25'
                }`}
              >
                <Heart className={`w-5 h-5 ${isCurrentLiked ? 'fill-rose-400' : ''}`} />
              </span>
              <span className="mt-1 text-[11px] font-medium text-slate-300 tabular-nums">
                {formatCompactNumber(currentLikeTotal, lang)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCommentsOpen(true)}
              aria-label={fy.openComments}
              className="flex flex-col items-center text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl"
            >
              <span className="w-11 h-11 rounded-full bg-[#131924] border border-white/10 hover:border-white/25 flex items-center justify-center transition-transform active:scale-90">
                <MessageSquare className="w-5 h-5" />
              </span>
              <span className="mt-1 text-[11px] font-medium text-slate-300 tabular-nums">
                {formatCompactNumber(currentCommentTotal, lang)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setDrawerProduct(currentProduct)}
              aria-label={fy.pinnedButton}
              className="flex flex-col items-center text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl"
            >
              <span className="w-11 h-11 rounded-full bg-teal-400 hover:bg-teal-300 text-[#051314] border border-teal-300 flex items-center justify-center shadow-lg transition-transform active:scale-90">
                <ShoppingBag className="w-5 h-5" />
              </span>
              <span className="mt-1 text-[11px] font-semibold text-teal-300 whitespace-nowrap">
                {fy.pinnedButton}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleShare(currentVideo.id)}
              aria-label={fy.share}
              className="flex flex-col items-center text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl"
            >
              <span className="w-11 h-11 rounded-full bg-[#131924] border border-white/10 hover:border-white/25 flex items-center justify-center transition-transform active:scale-90">
                <Share2 className="w-5 h-5" />
              </span>
              <span className="mt-1 text-[11px] font-medium text-slate-300 tabular-nums">
                {copiedId === currentVideo.id
                  ? fy.copied
                  : formatCompactNumber(currentVideo.shares, lang)}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleDataSaver}
              aria-pressed={dataSaverMode}
              aria-label={t.dataSaver.fullLabel}
              title={t.dataSaver.tooltip}
              className="flex flex-col items-center text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl"
            >
              <span
                className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors ${
                  dataSaverMode
                    ? 'bg-[#06B6D4]/20 border-[#06B6D4]/60 text-[#67E8F9]'
                    : 'bg-[#131924] border-white/10 text-slate-200 hover:border-white/25'
                }`}
              >
                {dataSaverMode ? <SignalLow className="w-4 h-4" /> : <Wifi className="w-4 h-4" />}
              </span>
              <span
                className={`mt-1 text-[10px] font-semibold whitespace-nowrap ${
                  dataSaverMode ? 'text-[#67E8F9]' : 'text-slate-300'
                }`}
              >
                {fy.dataSaverShort}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              aria-label={isMuted ? fy.unmute : fy.mute}
              className="flex flex-col items-center text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl"
            >
              <span className="w-11 h-11 rounded-full bg-[#131924] border border-white/10 hover:border-white/25 flex items-center justify-center text-slate-200 transition-colors">
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Comments Bottom Sheet / Modal */}
      <CommentSheet
        lang={lang}
        open={commentsOpen}
        comments={currentComments}
        totalCount={currentCommentTotal}
        onClose={() => setCommentsOpen(false)}
        onSubmitComment={handleSubmitComment}
      />

      {/* Pinned Product Bottom Sheet / Drawer */}
      <ProductDrawer
        lang={lang}
        product={drawerProduct}
        onClose={() => setDrawerProduct(null)}
        onOpenSmessaging={onOpenSmessaging}
      />
    </section>
  );
}
