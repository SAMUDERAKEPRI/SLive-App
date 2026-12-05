import { useEffect, useRef, useState } from 'react';
import {
  BadgeCheck,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Heart,
  MessageSquare,
  Pause,
  Play,
  Send,
  Share2,
  SignalLow,
  Volume2,
  VolumeX,
  Wifi,
  X,
} from 'lucide-react';
import {
  SHORT_VIDEOS,
  formatCompactNumber,
  getProductById,
} from '../data/mockSliveData';
import { UI_TEXT } from '../i18n/translations';
import type { Language, UmkmProduct, VideoComment } from '../types/slive';
import { PinnedProductCard } from './PinnedProductCard';

interface ForYouViewProps {
  lang: Language;
  onInspectProduct: (product: UmkmProduct) => void;
  onOpenSmessaging: (product: UmkmProduct) => void;
  dataSaverMode: boolean;
  onToggleDataSaver: () => void;
}

export function ForYouView({
  lang,
  onInspectProduct,
  onOpenSmessaging,
  dataSaverMode,
  onToggleDataSaver,
}: ForYouViewProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [mobileCommentsOpen, setMobileCommentsOpen] = useState(false);
  const [commentDraft, setCommentDraft] = useState('');
  const [commentsByVideo, setCommentsByVideo] = useState<Record<string, VideoComment[]>>(() => {
    const map: Record<string, VideoComment[]> = {};
    for (const v of SHORT_VIDEOS) {
      map[v.id] = v.initialComments;
    }
    return map;
  });

  const touchStartY = useRef<number | null>(null);
  const t = UI_TEXT[lang];
  const fy = t.forYou;

  const currentVideo = SHORT_VIDEOS[activeIndex];
  const pinnedProduct = getProductById(currentVideo.pinnedProductId);
  const isLiked = Boolean(likedIds[currentVideo.id]);
  const isSaved = Boolean(savedIds[currentVideo.id]);
  const currentComments = commentsByVideo[currentVideo.id] ?? [];

  const videoTitle = lang === 'en' ? currentVideo.titleEn : currentVideo.title;
  const videoCaption = lang === 'en' ? currentVideo.captionEn : currentVideo.caption;

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % SHORT_VIDEOS.length);
    setProgress(0);
    setIsPlaying(true);
  };

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + SHORT_VIDEOS.length) % SHORT_VIDEOS.length);
    setProgress(0);
    setIsPlaying(true);
  };

  useEffect(() => {
    if (!isPlaying) return;
    const intervalMs = 150;
    const step = (intervalMs / (currentVideo.durationSec * 1000)) * 100;
    const id = window.setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 100) {
          return 0;
        }
        return prev + step;
      });
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [isPlaying, currentVideo.durationSec, activeIndex]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        goPrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const handleToggleLike = () => {
    setLikedIds((prev) => ({ ...prev, [currentVideo.id]: !prev[currentVideo.id] }));
  };

  const handleToggleSave = () => {
    setSavedIds((prev) => ({ ...prev, [currentVideo.id]: !prev[currentVideo.id] }));
  };

  const handleShare = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(window.location.href);
      }
    } catch {
      // Clipboard may be restricted in sandboxed preview
    }
    setCopiedId(currentVideo.id);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentDraft.trim();
    if (!trimmed) return;
    const newComment: VideoComment = {
      id: `user-${Date.now()}`,
      user: fy.guestUser,
      text: trimmed,
      textEn: trimmed,
      time: fy.justNow,
      timeEn: fy.justNow,
    };
    setCommentsByVideo((prev) => ({
      ...prev,
      [currentVideo.id]: [newComment, ...(prev[currentVideo.id] ?? [])],
    }));
    setCommentDraft('');
  };

  const likeTotal = currentVideo.likes + (isLiked ? 1 : 0);
  const commentTotal =
    currentVideo.commentsCount +
    (currentComments.length - currentVideo.initialComments.length);

  return (
    <section aria-label={fy.sectionAria} className="w-full max-w-6xl mx-auto lg:px-6 lg:py-6">
      <div className="grid grid-cols-1 lg:grid-cols-[400px_minmax(0,1fr)] gap-6 lg:gap-8 items-start">
        {/* Vertical Video Stage */}
        <div
          className="relative w-full h-[calc(100dvh-120px)] min-h-[540px] max-h-[780px] lg:h-[710px] lg:rounded-3xl overflow-hidden bg-[#070A10] lg:border lg:border-white/10 shadow-2xl select-none"
          onTouchStart={(e) => {
            touchStartY.current = e.touches[0].clientY;
          }}
          onTouchEnd={(e) => {
            if (touchStartY.current === null) return;
            const deltaY = touchStartY.current - e.changedTouches[0].clientY;
            if (deltaY > 48) goNext();
            else if (deltaY < -48) goPrev();
            touchStartY.current = null;
          }}
        >
          {/* Simulated Video Layer */}
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? fy.pauseVideo : fy.playVideo}
            className="absolute inset-0 w-full h-full focus-visible:outline-none"
          >
            <img
              key={currentVideo.id}
              src={currentVideo.posterImage}
              alt={videoTitle}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover ${
                isPlaying && !dataSaverMode ? 'animate-ken-burns' : 'animate-ken-burns-paused'
              }`}
            />
          </button>

          {/* Measured Gradient Scrim for 4.5:1 Contrast */}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/35 to-black/40"
            aria-hidden="true"
          />

          {/* Top Bar Inside Player */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
            <div className="flex items-center gap-1.5 text-xs text-slate-200 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 min-w-0">
              <span className="font-medium tabular-nums shrink-0">
                {activeIndex + 1}/{SHORT_VIDEOS.length}
              </span>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span className="truncate">{currentVideo.location}</span>
              <span aria-hidden="true" className="text-slate-400 hidden sm:inline">
                ·
              </span>
              <span className="hidden sm:inline text-[#06B6D4] font-medium shrink-0">
                {dataSaverMode ? t.dataSaver.compactOn : t.dataSaver.compactOff}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onToggleDataSaver}
                aria-pressed={dataSaverMode}
                title={t.dataSaver.tooltip}
                className={`min-h-[40px] px-2.5 py-1.5 rounded-full backdrop-blur-md border text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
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
                <span>{t.dataSaver.shortLabel}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                aria-label={isMuted ? fy.unmute : fy.mute}
                className="min-h-[40px] min-w-[40px] lg:min-h-[44px] lg:min-w-[44px] rounded-full bg-black/50 backdrop-blur-md border border-white/10 text-white flex items-center justify-center hover:bg-black/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Center Play/Pause Indicator when paused */}
          {!isPlaying && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-10">
              <div className="w-16 h-16 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white">
                <Play className="w-7 h-7 fill-white ml-0.5" />
              </div>
            </div>
          )}

          {/* Right Vertical Engagement Rail — raised above floating PinnedProductCard on mobile */}
          <div className="absolute right-2.5 bottom-[228px] lg:right-3 lg:bottom-20 z-20 flex flex-col items-center gap-1.5 lg:gap-2.5">
            <button
              type="button"
              onClick={goPrev}
              aria-label={fy.prevVideo}
              className="min-h-[40px] min-w-[40px] lg:min-h-[44px] lg:min-w-[44px] rounded-full bg-black/50 backdrop-blur-md border border-white/10 text-white flex items-center justify-center hover:bg-black/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
            >
              <ChevronUp className="w-4 h-4 lg:w-5 lg:h-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label={fy.nextVideo}
              className="min-h-[40px] min-w-[40px] lg:min-h-[44px] lg:min-w-[44px] rounded-full bg-black/50 backdrop-blur-md border border-white/10 text-white flex items-center justify-center hover:bg-black/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
            >
              <ChevronDown className="w-4 h-4 lg:w-5 lg:h-5" />
            </button>

            <div className="w-5 h-px bg-white/20 my-0.5" aria-hidden="true" />

            <button
              type="button"
              onClick={handleToggleLike}
              aria-label={isLiked ? fy.unlike : fy.like}
              className="min-h-[40px] min-w-[40px] lg:min-h-[44px] lg:min-w-[44px] flex flex-col items-center justify-center text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl"
            >
              <span
                className={`w-9 h-9 lg:w-10 lg:h-10 rounded-full flex items-center justify-center backdrop-blur-md border transition-transform active:scale-90 ${
                  isLiked
                    ? 'bg-rose-500/25 border-rose-400/50 text-rose-400'
                    : 'bg-black/50 border-white/10 text-white hover:bg-black/65'
                }`}
              >
                <Heart className={`w-4 h-4 lg:w-5 lg:h-5 ${isLiked ? 'fill-rose-400' : ''}`} />
              </span>
              <span className="mt-0.5 lg:mt-1 text-[10px] lg:text-[11px] font-medium tabular-nums drop-shadow">
                {formatCompactNumber(likeTotal, lang)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileCommentsOpen(true)}
              aria-label={fy.openComments}
              className="lg:hidden min-h-[40px] min-w-[40px] flex flex-col items-center justify-center text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl"
            >
              <span className="w-9 h-9 rounded-full bg-black/50 backdrop-blur-md border border-white/10 flex items-center justify-center hover:bg-black/65">
                <MessageSquare className="w-4 h-4" />
              </span>
              <span className="mt-0.5 text-[10px] font-medium tabular-nums drop-shadow">
                {commentTotal}
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleSave}
              aria-label={isSaved ? fy.unsave : fy.save}
              className="min-h-[40px] min-w-[40px] lg:min-h-[44px] lg:min-w-[44px] flex flex-col items-center justify-center text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl"
            >
              <span
                className={`w-9 h-9 lg:w-10 lg:h-10 rounded-full flex items-center justify-center backdrop-blur-md border transition-transform active:scale-90 ${
                  isSaved
                    ? 'bg-amber-400/20 border-amber-300/50 text-amber-300'
                    : 'bg-black/50 border-white/10 text-white hover:bg-black/65'
                }`}
              >
                <Bookmark className={`w-4 h-4 lg:w-5 lg:h-5 ${isSaved ? 'fill-amber-300' : ''}`} />
              </span>
              <span className="mt-0.5 lg:mt-1 text-[10px] lg:text-[11px] font-medium drop-shadow">
                {fy.save}
              </span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              aria-label={fy.share}
              className="min-h-[40px] min-w-[40px] lg:min-h-[44px] lg:min-w-[44px] flex flex-col items-center justify-center text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl"
            >
              <span className="w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-black/50 backdrop-blur-md border border-white/10 flex items-center justify-center hover:bg-black/65">
                <Share2 className="w-4 h-4 lg:w-5 lg:h-5" />
              </span>
              <span className="mt-0.5 lg:mt-1 text-[10px] lg:text-[11px] font-medium tabular-nums drop-shadow">
                {copiedId === currentVideo.id ? fy.copied : formatCompactNumber(currentVideo.shares, lang)}
              </span>
            </button>
          </div>

          {/* Bottom Creator Caption + Mobile Pinned Product */}
          <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-col gap-2.5">
            <div className="pr-16">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                {currentVideo.storeAvatar && (
                  <img
                    src={currentVideo.storeAvatar}
                    alt={currentVideo.ownerName ?? currentVideo.storeName}
                    className="w-6 h-6 rounded-full object-cover object-top border border-teal-400/50 shrink-0"
                  />
                )}
                <span className="truncate">{currentVideo.creatorHandle}</span>
                {currentVideo.verified && (
                  <BadgeCheck className="w-4 h-4 text-teal-400 shrink-0" aria-label={t.badges.verifiedStore} />
                )}
                {currentVideo.isPilotUmkm && (
                  <span className="text-[11px] font-medium text-[#67E8F9] shrink-0">
                    · {t.badges.pilotUmkm}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs sm:text-sm text-slate-200 leading-relaxed line-clamp-2">
                {videoCaption}
              </p>
            </div>

            {/* Pinned Product Card inside Mobile Frame (hidden on lg where side panel renders it) */}
            <div className="lg:hidden">
              <PinnedProductCard
                lang={lang}
                product={pinnedProduct}
                variant="overlay"
                onInspectProduct={onInspectProduct}
                onOpenSmessaging={onOpenSmessaging}
              />
            </div>

            {/* Scrub Progress Bar */}
            <div className="flex items-center gap-2.5 pt-0.5">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? fy.pauseVideo : fy.playVideo}
                className="text-white/90 hover:text-white p-1"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <div className="flex-1 h-1 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-teal-400 rounded-full transition-[width] duration-150 ease-linear"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="text-[11px] text-slate-300 tabular-nums">
                0:{currentVideo.durationSec.toString().padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>

        {/* Desktop Right Panel: Feed Selector, Pinned Product, & Interactive Comments */}
        <div className="hidden lg:flex flex-col gap-5">
          {/* Quick Video Switcher */}
          <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-white">{fy.queueTitle}</h2>
              <span className="text-xs text-slate-400">{fy.queueHint}</span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {SHORT_VIDEOS.map((vid, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={vid.id}
                    type="button"
                    onClick={() => {
                      setActiveIndex(idx);
                      setProgress(0);
                      setIsPlaying(true);
                    }}
                    className={`group text-left rounded-xl overflow-hidden border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                      isActive
                        ? 'border-teal-400 bg-teal-400/10'
                        : 'border-white/[0.08] bg-[#1A2230]/60 hover:border-white/20'
                    }`}
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-slate-900">
                      <img
                        src={vid.posterImage}
                        alt={lang === 'en' ? vid.titleEn : vid.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-2">
                      <p className="text-xs font-medium text-white truncate">{vid.storeName}</p>
                      <p className="text-[11px] text-slate-400 truncate">{vid.location}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Creator & Video Context */}
          <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                {currentVideo.storeAvatar && (
                  <img
                    src={currentVideo.storeAvatar}
                    alt={currentVideo.ownerName ?? currentVideo.storeName}
                    className="w-10 h-10 rounded-full object-cover object-top border border-teal-400/40 shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-white">
                    <span className="truncate">
                      {currentVideo.storeName}
                      {currentVideo.ownerName ? ` · ${currentVideo.ownerName}` : ''}
                    </span>
                    <BadgeCheck className="w-4 h-4 text-teal-400 shrink-0" />
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 truncate">
                    {currentVideo.creatorHandle} · {currentVideo.location}
                  </p>
                </div>
              </div>
              <div className="text-xs text-slate-300 tabular-nums shrink-0">
                {formatCompactNumber(likeTotal, lang)} {fy.likesWord} · {commentTotal} {fy.commentsWord}
              </div>
            </div>
            <h1 className="mt-3 text-lg font-semibold text-white leading-snug text-balance">
              {videoTitle}
            </h1>
            <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">{videoCaption}</p>
          </div>

          {/* Desktop Pinned Product Card */}
          <div>
            <p className="text-xs font-medium text-slate-400 mb-2">{fy.pinnedHeading}</p>
            <PinnedProductCard
              lang={lang}
              product={pinnedProduct}
              variant="panel"
              onInspectProduct={onInspectProduct}
              onOpenSmessaging={onOpenSmessaging}
            />
          </div>

          {/* Interactive Comments Panel */}
          <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-5">
            <h3 className="text-sm font-semibold text-white mb-3">
              {fy.viewerComments} ({commentTotal})
            </h3>
            <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
              {currentComments.map((c) => (
                <div key={c.id} className="text-sm">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-200">{c.user}</span>
                    <span className="text-slate-500" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-slate-400">
                      {lang === 'en' ? (c.timeEn ?? c.time) : c.time}
                    </span>
                  </div>
                  <p className="mt-0.5 text-slate-300 leading-relaxed">
                    {lang === 'en' ? (c.textEn ?? c.text) : c.text}
                  </p>
                </div>
              ))}
            </div>

            <form onSubmit={handlePostComment} className="mt-4 flex items-center gap-2">
              <input
                type="text"
                value={commentDraft}
                onChange={(e) => setCommentDraft(e.target.value)}
                placeholder={fy.commentPlaceholder}
                className="flex-1 min-h-[44px] rounded-xl bg-[#0B0F17] border border-white/10 px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
              />
              <button
                type="submit"
                aria-label={fy.send}
                className="min-h-[44px] min-w-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-medium flex items-center justify-center gap-1.5 transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>{fy.send}</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Mobile Comments Bottom Sheet */}
      {mobileCommentsOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end"
          onClick={() => setMobileCommentsOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-[#131924] border-t border-white/10 p-4 pb-6 max-h-[75vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-slate-700 rounded-full mx-auto mb-3" />
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <h3 className="text-sm font-semibold text-white">
                {fy.viewerComments} ({commentTotal})
              </h3>
              <button
                type="button"
                onClick={() => setMobileCommentsOpen(false)}
                aria-label={t.cta.closeDetail}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-3 space-y-3">
              {currentComments.map((c) => (
                <div key={c.id} className="text-sm">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-200">{c.user}</span>
                    <span className="text-slate-500">·</span>
                    <span className="text-slate-400">
                      {lang === 'en' ? (c.timeEn ?? c.time) : c.time}
                    </span>
                  </div>
                  <p className="mt-0.5 text-slate-300">
                    {lang === 'en' ? (c.textEn ?? c.text) : c.text}
                  </p>
                </div>
              ))}
            </div>

            <form onSubmit={handlePostComment} className="pt-3 border-t border-white/[0.08] flex gap-2">
              <input
                type="text"
                value={commentDraft}
                onChange={(e) => setCommentDraft(e.target.value)}
                placeholder={fy.commentPlaceholder}
                className="flex-1 min-h-[44px] rounded-xl bg-[#0B0F17] border border-white/10 px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
              />
              <button
                type="submit"
                aria-label={fy.send}
                className="min-h-[44px] min-w-[44px] px-4 rounded-xl bg-teal-400 text-[#051314] font-semibold text-sm flex items-center justify-center"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
