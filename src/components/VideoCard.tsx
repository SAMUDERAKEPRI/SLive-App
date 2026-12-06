import { useEffect, useRef, useState } from 'react';
import {
  BadgeCheck,
  Bookmark,
  Heart,
  MessageSquare,
  Pause,
  Play,
  Share2,
  ShoppingBag,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatCompactNumber, formatCurrency } from '../data/mockSliveData';
import { UI_TEXT } from '../i18n/translations';
import type { CurrencyCode, Language, ShortVideoItem, UmkmProduct } from '../types/slive';
import { SafeImage } from './SafeImage';

interface VideoCardProps {
  lang: Language;
  currency: CurrencyCode;
  video: ShortVideoItem;
  product: UmkmProduct;
  index: number;
  total: number;
  isActive: boolean;
  isMuted: boolean;
  autoPlayEnabled: boolean;
  dataSaverMode: boolean;
  isLiked: boolean;
  isSaved: boolean;
  isCopied: boolean;
  commentCount: number;
  onToggleMute: () => void;
  onToggleLike: () => void;
  onToggleSave: () => void;
  onOpenComments: () => void;
  onOpenProduct: () => void;
  onShare: () => void;
}

export function VideoCard({
  lang,
  currency,
  video,
  product,
  index,
  total,
  isActive,
  isMuted,
  autoPlayEnabled,
  dataSaverMode,
  isLiked,
  isSaved,
  isCopied,
  commentCount,
  onToggleMute,
  onToggleLike,
  onToggleSave,
  onOpenComments,
  onOpenProduct,
  onShare,
}: VideoCardProps) {
  const [isPlaying, setIsPlaying] = useState(autoPlayEnabled);
  const [progress, setProgress] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);
  const [autoplayMutedFallback, setAutoplayMutedFallback] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);

  const t = UI_TEXT[lang];
  const fy = t.forYou;

  const videoTitle = lang === 'en' ? video.titleEn : video.title;
  const videoCaption = lang === 'en' ? video.captionEn : video.caption;
  const productName = lang === 'en' ? product.nameEn : product.name;
  const likeTotal = video.likes + (isLiked ? 1 : 0);
  const effectiveMuted = isMuted || autoplayMutedFallback;

  useEffect(() => {
    setVideoFailed(false);
  }, [video.videoUrl]);

  useEffect(() => {
    if (isActive) {
      setProgress(0);
      setIsPlaying(autoPlayEnabled);
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
      }
    } else {
      setIsPlaying(false);
    }
  }, [isActive, autoPlayEnabled]);

  // Real HTML5 <video> playback & safe autoplay sound policy handling
  useEffect(() => {
    const el = videoRef.current;
    if (!el || videoFailed) return;

    el.muted = isMuted || autoplayMutedFallback;

    if (!isActive || !isPlaying) {
      el.pause();
      return;
    }

    let cancelled = false;
    const startPlayback = async () => {
      try {
        el.muted = isMuted || autoplayMutedFallback;
        await el.play();
      } catch {
        if (cancelled) return;
        // Browser/WebView blocked unmuted autoplay prior to user interaction -> play muted temporarily
        if (!el.muted) {
          setAutoplayMutedFallback(true);
          el.muted = true;
          try {
            await el.play();
          } catch {
            // Keep clean poster state if device strictly blocks autoplay
          }
        }
      }
    };

    void startPlayback();
    return () => {
      cancelled = true;
    };
  }, [isActive, isPlaying, isMuted, autoplayMutedFallback, videoFailed]);

  // Automatically restore unmuted audio on the very first user gesture anywhere in the app
  useEffect(() => {
    if (!autoplayMutedFallback || !isActive) return;

    const unlockSound = () => {
      setAutoplayMutedFallback(false);
      const el = videoRef.current;
      if (el && !isMuted) {
        el.muted = false;
        void el.play().catch(() => {});
      }
    };

    window.addEventListener('pointerdown', unlockSound, { once: true, passive: true });
    window.addEventListener('keydown', unlockSound, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockSound);
      window.removeEventListener('keydown', unlockSound);
    };
  }, [autoplayMutedFallback, isActive, isMuted]);

  // Fallback timer ONLY if <video> fails to decode on a constrained device (keeps 5s progress smooth)
  useEffect(() => {
    if (!videoFailed || !isActive || !isPlaying) return;
    const intervalMs = 100;
    const step = (intervalMs / 5000) * 100;
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev + step >= 100 ? 0 : prev + step));
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [videoFailed, isActive, isPlaying]);

  const handleVideoTimeUpdate = () => {
    const el = videoRef.current;
    if (!el) return;
    const dur = el.duration && Number.isFinite(el.duration) ? el.duration : 5;
    setProgress(Math.min(100, (el.currentTime / dur) * 100));
  };

  const handleMuteButtonClick = () => {
    if (autoplayMutedFallback) {
      setAutoplayMutedFallback(false);
      const el = videoRef.current;
      if (el) {
        el.muted = false;
        void el.play().catch(() => {});
      }
      if (isMuted) {
        onToggleMute();
      }
      return;
    }
    onToggleMute();
  };

  return (
    <article className="relative w-full h-full bg-[#070A10] select-none overflow-hidden">
      {/* Tap-to-Play/Pause Full Video Backdrop */}
      <button
        type="button"
        onClick={() => setIsPlaying((p) => !p)}
        aria-label={isPlaying ? fy.pauseVideo : fy.playVideo}
        className="absolute inset-0 w-full h-full focus-visible:outline-none"
      >
        {!videoFailed ? (
          <video
            ref={videoRef}
            src={video.videoUrl}
            poster={video.posterImage}
            playsInline
            loop
            autoPlay={isActive && autoPlayEnabled}
            muted={effectiveMuted}
            preload="auto"
            onTimeUpdate={handleVideoTimeUpdate}
            onError={() => setVideoFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <SafeImage
            src={video.posterImage}
            alt={videoTitle}
            fallbackLabel={videoTitle}
            className={`w-full h-full object-cover ${
              isActive && isPlaying && !dataSaverMode
                ? 'animate-ken-burns'
                : 'animate-ken-burns-paused'
            }`}
          />
        )}
      </button>

      {/* Measured Contrast Scrim */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-black/40"
        aria-hidden="true"
      />

      {/* Top Slim Pill Overlay (Index · Location · Quality) + Mute Indicator */}
      <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2 min-w-0">
        <div className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-black/45 backdrop-blur-md border border-white/10 text-[11px] text-slate-200 min-w-0 max-w-[calc(100%-3.5rem)] lg:max-w-full">
          <span className="font-semibold tabular-nums shrink-0">
            {index + 1}/{total}
          </span>
          <span aria-hidden="true" className="text-slate-400 shrink-0">
            ·
          </span>
          <span className="truncate">{video.location}</span>
          <span aria-hidden="true" className="text-slate-400 shrink-0">
            ·
          </span>
          <span className="text-[#06B6D4] font-semibold tabular-nums whitespace-nowrap shrink-0">
            {dataSaverMode ? t.dataSaver.compactOn : t.dataSaver.compactOff}
          </span>
        </div>

        {/* Audio Status Button (shows clear tap-for-sound pill if browser blocked autoplay sound) */}
        <button
          type="button"
          onClick={handleMuteButtonClick}
          aria-label={effectiveMuted ? fy.unmute : fy.mute}
          className="lg:hidden min-h-[40px] rounded-full flex items-center gap-1.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
        >
          {autoplayMutedFallback && (
            <span className="px-2.5 py-1 rounded-full bg-[#06B6D4]/90 text-[#051314] text-[10px] font-bold whitespace-nowrap shadow">
              {fy.tapForSound}
            </span>
          )}
          <span className="w-8 h-8 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-white flex items-center justify-center">
            {effectiveMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </span>
        </button>
      </div>

      {/* Center Play Indicator when Paused */}
      {!isPlaying && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-10">
          <div className="w-16 h-16 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white">
            <Play className="w-7 h-7 fill-white ml-0.5" />
          </div>
        </div>
      )}

      {/* Mobile Bottom-Right Floating Actions */}
      <div className="lg:hidden absolute right-2 bottom-10 z-20 flex flex-col items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleLike}
          aria-label={isLiked ? fy.unlike : fy.like}
          className="min-h-[42px] min-w-[44px] flex flex-col items-center justify-center text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl"
        >
          <span
            className={`w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-md border transition-transform active:scale-90 ${
              isLiked
                ? 'bg-rose-500/25 border-rose-400/60 text-rose-400'
                : 'bg-black/45 border-white/15 text-white'
            }`}
          >
            <Heart className={`w-5 h-5 ${isLiked ? 'fill-rose-400' : ''}`} />
          </span>
          <span className="mt-0.5 text-[10px] font-medium tabular-nums drop-shadow">
            {formatCompactNumber(likeTotal, lang)}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenComments}
          aria-label={fy.openComments}
          className="min-h-[42px] min-w-[44px] flex flex-col items-center justify-center text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl"
        >
          <span className="w-10 h-10 rounded-full bg-black/45 backdrop-blur-md border border-white/15 flex items-center justify-center transition-transform active:scale-90">
            <MessageSquare className="w-5 h-5" />
          </span>
          <span className="mt-0.5 text-[10px] font-medium tabular-nums drop-shadow">
            {formatCompactNumber(commentCount, lang)}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleSave}
          aria-label={isSaved ? fy.unsave : fy.save}
          className="min-h-[42px] min-w-[44px] flex flex-col items-center justify-center text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl"
        >
          <span
            className={`w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-md border transition-transform active:scale-90 ${
              isSaved
                ? 'bg-amber-400/25 border-amber-300/70 text-amber-300'
                : 'bg-black/45 border-white/15 text-white'
            }`}
          >
            <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-amber-300' : ''}`} />
          </span>
          <span className="mt-0.5 text-[10px] font-medium drop-shadow whitespace-nowrap">
            {fy.save}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenProduct}
          aria-label={fy.pinnedButton}
          className="min-h-[42px] min-w-[44px] flex flex-col items-center justify-center text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl"
        >
          <span className="w-10 h-10 rounded-full bg-teal-400 text-[#051314] border border-teal-300 flex items-center justify-center shadow-lg transition-transform active:scale-90">
            <ShoppingBag className="w-5 h-5" />
          </span>
          <span className="mt-0.5 text-[10px] font-semibold text-teal-300 drop-shadow whitespace-nowrap">
            {fy.pinnedButton}
          </span>
        </button>

        <button
          type="button"
          onClick={onShare}
          aria-label={fy.share}
          className="min-h-[42px] min-w-[44px] flex flex-col items-center justify-center text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl"
        >
          <span className="w-10 h-10 rounded-full bg-black/45 backdrop-blur-md border border-white/15 flex items-center justify-center transition-transform active:scale-90">
            <Share2 className="w-5 h-5" />
          </span>
          <span className="mt-0.5 text-[10px] font-medium tabular-nums drop-shadow">
            {isCopied ? fy.copied : formatCompactNumber(video.shares, lang)}
          </span>
        </button>
      </div>

      {/* Bottom-Left Creator Info, 2-Line Caption, & Compact 1-Line Product Pill */}
      <div className="absolute bottom-9 left-3.5 right-16 lg:right-4 z-10 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <SafeImage
            src={video.storeAvatar}
            alt={video.ownerName ?? video.storeName}
            fallbackLabel={video.storeName}
            fallbackVariant="avatar"
            className="w-8 h-8 rounded-full object-cover object-top border border-teal-400/60 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-sm font-semibold text-white min-w-0">
              <span className="truncate">{video.storeName}</span>
              {video.verified && (
                <BadgeCheck
                  className="w-4 h-4 text-teal-400 shrink-0"
                  aria-label={t.badges.verifiedStore}
                />
              )}
              {video.isPilotUmkm && (
                <span className="text-[11px] font-medium text-[#67E8F9] shrink-0 whitespace-nowrap">
                  · {t.badges.pilotUmkm}
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-300 truncate">{video.creatorHandle}</p>
          </div>
        </div>

        <p className="mt-1.5 text-xs sm:text-sm text-slate-100 leading-snug line-clamp-2 break-words">
          {videoCaption}
        </p>

        {/* Compact 1-Line Pinned Product Pill (Thumbnail + Truncated Name + Currency Price) */}
        <button
          type="button"
          onClick={onOpenProduct}
          className="mt-2 inline-flex items-center gap-2 max-w-full min-h-[36px] pl-1 pr-3 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/15 hover:border-teal-400/60 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
        >
          <SafeImage
            src={product.image}
            alt={productName}
            fallbackLabel={productName}
            className="w-6 h-6 rounded-full object-cover shrink-0 border border-white/15"
          />
          <span className="text-xs font-medium text-white truncate min-w-0">{productName}</span>
          <span className="text-xs font-bold text-teal-300 tabular-nums shrink-0 whitespace-nowrap">
            {formatCurrency(product.price, currency)}
          </span>
        </button>
      </div>

      {/* Bottom 5-Second Progress Bar */}
      <div className="absolute bottom-2.5 left-3.5 right-3.5 z-10 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => setIsPlaying((p) => !p)}
          aria-label={isPlaying ? fy.pauseVideo : fy.playVideo}
          className="text-white/90 hover:text-white p-1 shrink-0"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        </button>
        <div className="flex-1 h-1 bg-white/20 rounded-full overflow-hidden">
          <div
            className="h-full bg-teal-400 rounded-full transition-[width] duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-[11px] text-slate-300 tabular-nums shrink-0">0:05</span>
      </div>
    </article>
  );
}
