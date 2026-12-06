import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { SHORT_VIDEOS, getProductById } from '../data/mockSliveData';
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
  const currentComments = commentsByVideo[currentVideo.id] ?? [];
  const commentTotal =
    currentVideo.commentsCount +
    (currentComments.length - currentVideo.initialComments.length);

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
      className="w-full h-full flex items-center justify-center md:px-6 md:py-4 overflow-hidden"
    >
      <div className="w-full h-full md:w-auto flex items-center justify-center gap-5">
        {/* Centered 9:16 Vertical Video Snap Viewport (100% of available height on mobile) */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="w-full h-full md:h-full md:max-h-[820px] md:w-auto md:aspect-[9/16] md:max-w-[440px] md:rounded-3xl md:border md:border-white/10 md:shadow-2xl overflow-y-auto snap-y snap-mandatory no-scrollbar overscroll-y-contain bg-[#070A10]"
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

        {/* Desktop Smooth Up / Down Navigation Controls beside Centered Player */}
        <div className="hidden md:flex flex-col items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => scrollToIndex(activeIndex - 1)}
            disabled={activeIndex === 0}
            aria-label={fy.prevVideo}
            className="min-h-[48px] min-w-[48px] rounded-full bg-[#131924] border border-white/10 text-white flex items-center justify-center hover:border-teal-400/50 hover:text-teal-300 disabled:opacity-35 disabled:pointer-events-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
          >
            <ChevronUp className="w-5 h-5" />
          </button>

          <span className="text-xs font-semibold text-slate-400 tabular-nums select-none">
            {activeIndex + 1} / {SHORT_VIDEOS.length}
          </span>

          <button
            type="button"
            onClick={() => scrollToIndex(activeIndex + 1)}
            disabled={activeIndex === SHORT_VIDEOS.length - 1}
            aria-label={fy.nextVideo}
            className="min-h-[48px] min-w-[48px] rounded-full bg-[#131924] border border-white/10 text-white flex items-center justify-center hover:border-teal-400/50 hover:text-teal-300 disabled:opacity-35 disabled:pointer-events-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
          >
            <ChevronDown className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Comments Bottom Sheet / Modal */}
      <CommentSheet
        lang={lang}
        open={commentsOpen}
        comments={currentComments}
        totalCount={commentTotal}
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
