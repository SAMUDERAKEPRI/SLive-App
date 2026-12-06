import { useEffect, useState } from 'react';
import {
  BadgeCheck,
  Heart,
  MessageSquare,
  Pause,
  Play,
  Share2,
  ShoppingBag,
  SignalLow,
  Volume2,
  VolumeX,
  Wifi,
} from 'lucide-react';
import { formatCompactNumber, formatRupiah } from '../data/mockSliveData';
import { UI_TEXT } from '../i18n/translations';
import type { Language, ShortVideoItem, UmkmProduct } from '../types/slive';
import { SafeImage } from './SafeImage';

interface VideoCardProps {
  lang: Language;
  video: ShortVideoItem;
  product: UmkmProduct;
  index: number;
  total: number;
  isActive: boolean;
  isMuted: boolean;
  dataSaverMode: boolean;
  isLiked: boolean;
  isCopied: boolean;
  commentCount: number;
  onToggleMute: () => void;
  onToggleDataSaver: () => void;
  onToggleLike: () => void;
  onOpenComments: () => void;
  onOpenProduct: () => void;
  onShare: () => void;
}

export function VideoCard({
  lang,
  video,
  product,
  index,
  total,
  isActive,
  isMuted,
  dataSaverMode,
  isLiked,
  isCopied,
  commentCount,
  onToggleMute,
  onToggleDataSaver,
  onToggleLike,
  onOpenComments,
  onOpenProduct,
  onShare,
}: VideoCardProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  const t = UI_TEXT[lang];
  const fy = t.forYou;

  const videoTitle = lang === 'en' ? video.titleEn : video.title;
  const videoCaption = lang === 'en' ? video.captionEn : video.caption;
  const productName = lang === 'en' ? product.nameEn : product.name;
  const likeTotal = video.likes + (isLiked ? 1 : 0);

  useEffect(() => {
    if (isActive) {
      setProgress(0);
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
    }
  }, [isActive]);

  useEffect(() => {
    if (!isActive || !isPlaying) return;
    const intervalMs = 150;
    const step = (intervalMs / (video.durationSec * 1000)) * 100;
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev + step >= 100 ? 0 : prev + step));
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isActive, isPlaying, video.durationSec]);

  return (
    <article className="relative w-full h-full bg-[#070A10] select-none overflow-hidden">
      {/* Tap-to-Play/Pause Full Video Backdrop */}
      <button
        type="button"
        onClick={() => setIsPlaying((p) => !p)}
        aria-label={isPlaying ? fy.pauseVideo : fy.playVideo}
        className="absolute inset-0 w-full h-full focus-visible:outline-none"
      >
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
      </button>

      {/* Measured Contrast Scrim */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/45"
        aria-hidden="true"
      />

      {/* Top Overlay: Compact Index + Location + Resolution & Audio Mute */}
      <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-1.5 text-xs text-slate-200 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 min-w-0 max-w-[75%]">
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
          <span className="text-[#06B6D4] font-semibold tabular-nums shrink-0">
            {dataSaverMode ? t.dataSaver.compactOn : t.dataSaver.compactOff}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? fy.unmute : fy.mute}
          className="min-h-[44px] min-w-[44px] rounded-full bg-black/50 backdrop-blur-md border border-white/10 text-white flex items-center justify-center hover:bg-black/70 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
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

      {/* Bottom-Right Floating Action Column: Like, Komentar, Produk Tersemat, Bagikan, Hemat Kuota */}
      <div className="absolute right-2.5 bottom-12 z-20 flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={onToggleLike}
          aria-label={isLiked ? fy.unlike : fy.like}
          className="min-h-[44px] min-w-[44px] flex flex-col items-center justify-center text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl"
        >
          <span
            className={`w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-md border transition-transform active:scale-90 ${
              isLiked
                ? 'bg-rose-500/25 border-rose-400/60 text-rose-400'
                : 'bg-black/50 border-white/15 text-white hover:bg-black/70'
            }`}
          >
            <Heart className={`w-5 h-5 ${isLiked ? 'fill-rose-400' : ''}`} />
          </span>
          <span className="mt-0.5 text-[11px] font-medium tabular-nums drop-shadow">
            {formatCompactNumber(likeTotal, lang)}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenComments}
          aria-label={fy.openComments}
          className="min-h-[44px] min-w-[44px] flex flex-col items-center justify-center text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl"
        >
          <span className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-md border border-white/15 flex items-center justify-center hover:bg-black/70 transition-transform active:scale-90">
            <MessageSquare className="w-5 h-5" />
          </span>
          <span className="mt-0.5 text-[11px] font-medium tabular-nums drop-shadow">
            {formatCompactNumber(commentCount, lang)}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenProduct}
          aria-label={fy.pinnedButton}
          className="min-h-[44px] min-w-[44px] flex flex-col items-center justify-center text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl"
        >
          <span className="w-10 h-10 rounded-full bg-teal-400 text-[#051314] border border-teal-300 flex items-center justify-center shadow-lg hover:bg-teal-300 transition-transform active:scale-90">
            <ShoppingBag className="w-5 h-5" />
          </span>
          <span className="mt-0.5 text-[11px] font-semibold text-teal-300 drop-shadow whitespace-nowrap">
            {fy.pinnedButton}
          </span>
        </button>

        <button
          type="button"
          onClick={onShare}
          aria-label={fy.share}
          className="min-h-[44px] min-w-[44px] flex flex-col items-center justify-center text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl"
        >
          <span className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-md border border-white/15 flex items-center justify-center hover:bg-black/70 transition-transform active:scale-90">
            <Share2 className="w-5 h-5" />
          </span>
          <span className="mt-0.5 text-[11px] font-medium tabular-nums drop-shadow">
            {isCopied ? fy.copied : formatCompactNumber(video.shares, lang)}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleDataSaver}
          aria-pressed={dataSaverMode}
          aria-label={t.dataSaver.fullLabel}
          title={t.dataSaver.tooltip}
          className="min-h-[44px] min-w-[44px] flex flex-col items-center justify-center text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-xl"
        >
          <span
            className={`w-10 h-10 rounded-full backdrop-blur-md border flex items-center justify-center transition-colors ${
              dataSaverMode
                ? 'bg-[#06B6D4]/25 border-[#06B6D4]/70 text-[#67E8F9]'
                : 'bg-black/50 border-white/15 text-slate-200 hover:bg-black/70'
            }`}
          >
            {dataSaverMode ? <SignalLow className="w-4 h-4" /> : <Wifi className="w-4 h-4" />}
          </span>
          <span
            className={`mt-0.5 text-[10px] font-semibold drop-shadow whitespace-nowrap ${
              dataSaverMode ? 'text-[#67E8F9]' : 'text-slate-200'
            }`}
          >
            {fy.dataSaverShort}
          </span>
        </button>
      </div>

      {/* Bottom-Left Brief Creator Info & Max 2-Line Caption + Compact Pinned Trigger */}
      <div className="absolute bottom-10 left-3.5 right-16 z-10 min-w-0">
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

        <p className="mt-2 text-xs sm:text-sm text-slate-100 leading-snug line-clamp-2 break-words">
          {videoCaption}
        </p>

        {/* Compact Single-Line Pinned Product Trigger */}
        <button
          type="button"
          onClick={onOpenProduct}
          className="mt-2.5 inline-flex items-center gap-2 max-w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-black/60 backdrop-blur-md border border-white/15 hover:border-teal-400/60 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
        >
          <ShoppingBag className="w-3.5 h-3.5 text-teal-300 shrink-0" aria-hidden="true" />
          <span className="text-xs font-medium text-white truncate min-w-0">{productName}</span>
          <span className="text-xs font-bold text-teal-300 tabular-nums shrink-0">
            {formatRupiah(product.price)}
          </span>
        </button>
      </div>

      {/* Bottom Progress Bar */}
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
            className="h-full bg-teal-400 rounded-full transition-[width] duration-150 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-[11px] text-slate-300 tabular-nums shrink-0">
          0:{video.durationSec.toString().padStart(2, '0')}
        </span>
      </div>
    </article>
  );
}
