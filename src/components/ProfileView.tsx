import { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  BarChart3,
  Bookmark,
  CheckCircle2,
  Heart,
  LogOut,
  MapPin,
  Plus,
  ShoppingBag,
  Sparkles,
  Tv,
  X,
} from 'lucide-react';
import { PRODUCT_CATEGORIES, formatCompactNumber, formatCurrency } from '../data/mockSliveData';
import { CATEGORY_LABELS, UI_TEXT } from '../i18n/translations';
import { showRewardVideoAd } from '../services/admobService';
import type {
  CurrencyCode,
  Language,
  NewProductVideoInput,
  ProductCategory,
  ShortVideoItem,
  SliveUser,
  UmkmProduct,
} from '../types/slive';
import { SafeImage } from './SafeImage';

interface ProfileViewProps {
  lang: Language;
  currency: CurrencyCode;
  user: SliveUser;
  products: UmkmProduct[];
  videos: ShortVideoItem[];
  likedIds: Record<string, boolean>;
  savedIds: Record<string, boolean>;
  boostedProductIds?: Record<string, boolean>;
  onBack: () => void;
  onOpenAnalytics: () => void;
  onOpenStudio?: () => void;
  onLogout: () => void;
  onInspectProduct: (product: UmkmProduct) => void;
  onJumpToForYou: () => void;
  onAddProductVideo: (input: NewProductVideoInput) => Promise<void>;
  onBoostProducts?: (productIds: string[]) => void;
}

const IMAGE_PRESETS = [
  { label: 'VINANA Asin', url: '/products/1.jpg' },
  { label: 'VINANA Manis', url: '/products/3.jpg' },
  { label: 'Sambal Kepri', url: '/src/assets/images/umkm_sambal_gonggong_1796462497916.jpg' },
  { label: 'Kopi Pelantar', url: '/src/assets/images/umkm_kopi_tanjungpinang_1796462499249.jpg' },
];

export function ProfileView({
  lang,
  currency,
  user,
  products,
  videos,
  likedIds,
  savedIds,
  boostedProductIds = {},
  onBack,
  onOpenAnalytics,
  onOpenStudio,
  onLogout,
  onInspectProduct,
  onJumpToForYou,
  onAddProductVideo,
  onBoostProducts,
}: ProfileViewProps) {
  const [subTab, setSubTab] = useState<'saved' | 'liked' | 'products'>('products');
  const [showAddForm, setShowAddForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);
  const [loadingRewardedAd, setLoadingRewardedAd] = useState(false);
  const [boostSuccessMsg, setBoostSuccessMsg] = useState(false);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<Exclude<ProductCategory, 'Semua'>>('Kuliner Kepri');
  const [priceIdr, setPriceIdr] = useState('35000');
  const [stock, setStock] = useState('25');
  const [halalId, setHalalId] = useState('ID21110021064571224');
  const [pirtNumber, setPirtNumber] = useState('2.14.21.72.01.0659-26');
  const [imageUrl, setImageUrl] = useState(IMAGE_PRESETS[0].url);
  const [shippingScope, setShippingScope] = useState('Kepri · Nasional · Batam–Singapura');
  const [smessagingHandle, setSmessagingHandle] = useState('');
  const [caption, setCaption] = useState('');

  const t = UI_TEXT[lang];
  const pt = t.profile;
  const catLabels = CATEGORY_LABELS[lang];

  const savedVideos = videos.filter((v) => savedIds[v.id]);
  const likedVideos = videos.filter((v) => likedIds[v.id]);
  const myProducts = products.filter(
    (p) => p.createdByUserId === user.id || (user.role === 'seller' && p.isPilotUmkm)
  );

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      await onAddProductVideo(
        {
          name,
          category,
          priceIdr: Number(priceIdr) || 25000,
          stock: Number(stock) || 20,
          halalId,
          pirtNumber,
          imageUrl,
          shippingScope,
          smessagingHandle,
          caption,
          videoTitle: name,
        }
      );
      setName('');
      setSmessagingHandle('');
      setCaption('');
      setShowAddForm(false);
      setSubTab('products');
      setSuccessMsg(true);
      window.setTimeout(() => setSuccessMsg(false), 3000);
    } finally {
      setSubmitting(false);
    }
  };

  const handleWatchRewardedAd = async () => {
    if (loadingRewardedAd) return;
    setLoadingRewardedAd(true);
    try {
      const result = await showRewardVideoAd();
      if (result.rewarded) {
        onBoostProducts?.(myProducts.map((p) => p.id));
        setBoostSuccessMsg(true);
        window.setTimeout(() => setBoostSuccessMsg(false), 5000);
      }
    } finally {
      setLoadingRewardedAd(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] px-3 rounded-xl bg-[#131924] border border-white/10 text-xs font-semibold text-slate-200 hover:text-white inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.settings.backButton}</span>
        </button>

        <button
          type="button"
          onClick={onLogout}
          className="min-h-[40px] px-3 rounded-xl bg-rose-500/10 border border-rose-400/25 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 inline-flex items-center gap-1.5"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{t.auth.logout}</span>
        </button>
      </div>

      {/* Profile Header Card */}
      <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <SafeImage
              src={user.avatar}
              alt={user.name}
              fallbackLabel={user.name}
              fallbackVariant="avatar"
              className="w-16 h-16 rounded-full object-cover object-top border-2 border-teal-400/60 shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className="text-lg font-bold text-white truncate">{user.name}</h2>
                {user.verified && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-teal-400/15 border border-teal-400/30 text-[11px] font-semibold text-teal-300 shrink-0">
                    <BadgeCheck className="w-3.5 h-3.5" />
                    {t.badges.verifiedUmkm}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#06B6D4] font-medium truncate">{user.username}</p>
              <p className="mt-1 flex items-center gap-1 text-xs text-slate-400 truncate">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>{user.city}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenStudio && (
              <button
                type="button"
                onClick={onOpenStudio}
                className="min-h-[42px] px-4 rounded-xl bg-[#10B981] hover:bg-[#34D399] text-[#051314] text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>+ Buat / SLive Studio</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="min-h-[42px] px-3.5 rounded-xl bg-teal-400/15 border border-teal-400/40 hover:bg-teal-400/25 text-teal-300 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>{pt.addBtn.replace(/^\+\s*/, '')}</span>
            </button>
            <button
              type="button"
              onClick={onOpenAnalytics}
              className="min-h-[42px] px-3.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <BarChart3 className="w-4 h-4 text-[#06B6D4] shrink-0" />
              <span>{pt.openAnalytics}</span>
            </button>
          </div>
        </div>

        {/* Stats Row (tabular-nums) */}
        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/[0.08] text-center">
          <div className="rounded-xl bg-[#0B0F17]/70 p-2.5">
            <p className="text-base sm:text-lg font-bold text-white tabular-nums">
              {formatCompactNumber(user.following, lang)}
            </p>
            <p className="text-[11px] text-slate-400">{pt.following}</p>
          </div>
          <div className="rounded-xl bg-[#0B0F17]/70 p-2.5">
            <p className="text-base sm:text-lg font-bold text-white tabular-nums">
              {formatCompactNumber(user.followers, lang)}
            </p>
            <p className="text-[11px] text-slate-400">{pt.followers}</p>
          </div>
          <div className="rounded-xl bg-[#0B0F17]/70 p-2.5">
            <p className="text-base sm:text-lg font-bold text-teal-300 tabular-nums">
              {formatCompactNumber(user.totalLikes + likedVideos.length, lang)}
            </p>
            <p className="text-[11px] text-slate-400">{pt.likes}</p>
          </div>
        </div>
      </div>

      {successMsg && (
        <div
          role="status"
          className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-4 py-3 text-xs font-semibold text-emerald-300 flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{pt.formSuccess}</span>
        </div>
      )}

      {/* Self-Service Add Product & Video Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmitForm}
          className="rounded-2xl bg-[#131924] border border-teal-400/35 p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/[0.08]">
            <h3 className="text-sm sm:text-base font-bold text-white">{pt.formTitle}</h3>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-slate-400 hover:text-white p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                {pt.formName}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Keripik Pisang Tanduk Spesial 250g"
                className="w-full min-h-[42px] rounded-xl bg-[#0B0F17] border border-white/10 px-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                {pt.formCategory}
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as Exclude<ProductCategory, 'Semua'>)
                }
                className="w-full min-h-[42px] rounded-xl bg-[#0B0F17] border border-white/10 px-3 text-sm text-white focus:outline-none focus:border-teal-400"
              >
                {PRODUCT_CATEGORIES.filter(
                  (c): c is Exclude<ProductCategory, 'Semua'> => c !== 'Semua'
                ).map((cat) => (
                  <option key={cat} value={cat}>
                    {catLabels[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                {pt.formPrice}
              </label>
              <input
                type="number"
                required
                min={1000}
                step={500}
                value={priceIdr}
                onChange={(e) => setPriceIdr(e.target.value)}
                className="w-full min-h-[42px] rounded-xl bg-[#0B0F17] border border-white/10 px-3 text-sm text-white tabular-nums focus:outline-none focus:border-teal-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                {pt.formStock}
              </label>
              <input
                type="number"
                required
                min={1}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full min-h-[42px] rounded-xl bg-[#0B0F17] border border-white/10 px-3 text-sm text-white tabular-nums focus:outline-none focus:border-teal-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                {pt.formHalal}
              </label>
              <input
                type="text"
                value={halalId}
                onChange={(e) => setHalalId(e.target.value)}
                className="w-full min-h-[42px] rounded-xl bg-[#0B0F17] border border-white/10 px-3 text-xs text-white focus:outline-none focus:border-teal-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                {pt.formPirt}
              </label>
              <input
                type="text"
                value={pirtNumber}
                onChange={(e) => setPirtNumber(e.target.value)}
                className="w-full min-h-[42px] rounded-xl bg-[#0B0F17] border border-white/10 px-3 text-xs text-white focus:outline-none focus:border-teal-400"
              />
            </div>
          </div>

          {/* Image URL + Quick Presets */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-300">{pt.formImage}</label>
            <div className="flex items-center gap-3">
              <SafeImage
                src={imageUrl}
                alt="Preview"
                fallbackLabel="SL"
                className="w-12 h-12 rounded-xl object-cover border border-white/15 shrink-0"
              />
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="flex-1 min-w-0 min-h-[42px] rounded-xl bg-[#0B0F17] border border-white/10 px-3 text-xs text-white focus:outline-none focus:border-teal-400"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {IMAGE_PRESETS.map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => setImageUrl(preset.url)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] transition-colors ${
                    imageUrl === preset.url
                      ? 'bg-teal-400/15 border-teal-400 text-teal-300'
                      : 'bg-[#0B0F17] border-white/10 text-slate-300'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                {pt.formShipping}
              </label>
              <input
                type="text"
                value={shippingScope}
                onChange={(e) => setShippingScope(e.target.value)}
                className="w-full min-h-[42px] rounded-xl bg-[#0B0F17] border border-white/10 px-3 text-xs text-white focus:outline-none focus:border-teal-400"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                {pt.formHandle}
              </label>
              <input
                type="text"
                value={smessagingHandle}
                onChange={(e) => setSmessagingHandle(e.target.value)}
                placeholder={pt.formHandlePlaceholder}
                className="w-full min-h-[42px] rounded-xl bg-[#0B0F17] border border-white/10 px-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              {pt.formCaption}
            </label>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Renyaaaah gurih siap kirim Batam & Singapura..."
              className="w-full min-h-[42px] rounded-xl bg-[#0B0F17] border border-white/10 px-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[44px] rounded-xl bg-teal-400 hover:bg-teal-300 text-[#051314] font-bold text-sm transition-colors"
          >
            {pt.formSubmit}
          </button>
        </form>
      )}

      {/* 3 Sub-Tabs: Video Disimpan | Disukai | Produk Saya */}
      <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#131924] p-1 border border-white/[0.08]">
        <button
          type="button"
          onClick={() => setSubTab('saved')}
          className={`min-h-[40px] px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
            subTab === 'saved' ? 'bg-teal-400 text-[#051314]' : 'text-slate-300 hover:text-white'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{pt.tabSaved}</span>
          <span className="tabular-nums opacity-80">({savedVideos.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('liked')}
          className={`min-h-[40px] px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
            subTab === 'liked' ? 'bg-teal-400 text-[#051314]' : 'text-slate-300 hover:text-white'
          }`}
        >
          <Heart className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{pt.tabLiked}</span>
          <span className="tabular-nums opacity-80">({likedVideos.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('products')}
          className={`min-h-[40px] px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
            subTab === 'products'
              ? 'bg-teal-400 text-[#051314]'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{pt.tabMyProducts}</span>
          <span className="tabular-nums opacity-80">({myProducts.length})</span>
        </button>
      </div>

      {/* Sub-Tab Contents */}
      {subTab === 'products' && (
        <div className="space-y-4">
          {/* AdMob Rewarded Ad Boost Banner for MSMEs */}
          <div className="rounded-2xl bg-gradient-to-r from-[#132032] via-[#131924] to-[#132032] border border-amber-400/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>AdMob Rewarded · SLive UMKM Boost</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{t.ads.boostHint}</p>
            </div>

            <button
              type="button"
              onClick={() => void handleWatchRewardedAd()}
              disabled={loadingRewardedAd}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-70 text-[#111827] text-xs font-bold inline-flex items-center justify-center gap-2 shrink-0 transition-colors"
            >
              <Tv className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{loadingRewardedAd ? t.ads.boostLoading : t.ads.boostBtn}</span>
            </button>
          </div>

          {boostSuccessMsg && (
            <div
              role="status"
              className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-4 py-3 text-xs font-semibold text-emerald-300 flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.ads.boostSuccess}</span>
            </div>
          )}

          {myProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {myProducts.map((p) => {
                const isBoosted = Boolean(boostedProductIds[p.id]);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onInspectProduct(p)}
                    className={`rounded-2xl bg-[#131924] border overflow-hidden text-left transition-colors ${
                      isBoosted
                        ? 'border-amber-400/60 ring-1 ring-amber-400/20'
                        : 'border-white/[0.08] hover:border-teal-400/50'
                    }`}
                  >
                    <div className="relative aspect-square w-full bg-[#0B0F17]">
                      <SafeImage
                        src={p.image}
                        alt={lang === 'en' ? p.nameEn : p.name}
                        fallbackLabel={p.name}
                        className="w-full h-full object-cover"
                      />
                      {isBoosted && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-amber-400 text-[#111827] text-[10px] font-bold">
                          {t.ads.boostedBadge}
                        </span>
                      )}
                    </div>
                    <div className="p-3 min-w-0">
                      <p className="text-xs font-semibold text-white line-clamp-2">
                        {lang === 'en' ? p.nameEn : p.name}
                      </p>
                      <p className="mt-1 text-xs font-bold text-teal-300 tabular-nums">
                        {formatCurrency(p.price, currency)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-8 text-center text-xs text-slate-400">
              {pt.emptyMyProducts}
            </div>
          )}
        </div>
      )}

      {subTab === 'saved' &&
        (savedVideos.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {savedVideos.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={onJumpToForYou}
                className="relative aspect-[9/14] rounded-2xl overflow-hidden bg-[#070A10] border border-white/10 text-left"
              >
                <SafeImage
                  src={v.posterImage}
                  alt={lang === 'en' ? v.titleEn : v.title}
                  fallbackLabel={v.storeName}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
                <div className="absolute bottom-2.5 left-2.5 right-2.5">
                  <p className="text-[11px] font-semibold text-teal-300 truncate">{v.storeName}</p>
                  <p className="text-xs text-white line-clamp-2">
                    {lang === 'en' ? v.titleEn : v.title}
                  </p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-8 text-center text-xs text-slate-400">
            {pt.emptySaved}
          </div>
        ))}

      {subTab === 'liked' &&
        (likedVideos.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {likedVideos.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={onJumpToForYou}
                className="relative aspect-[9/14] rounded-2xl overflow-hidden bg-[#070A10] border border-white/10 text-left"
              >
                <SafeImage
                  src={v.posterImage}
                  alt={lang === 'en' ? v.titleEn : v.title}
                  fallbackLabel={v.storeName}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
                <div className="absolute bottom-2.5 left-2.5 right-2.5">
                  <p className="text-[11px] font-semibold text-teal-300 truncate">{v.storeName}</p>
                  <p className="text-xs text-white line-clamp-2">
                    {lang === 'en' ? v.titleEn : v.title}
                  </p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-[#131924] border border-white/[0.08] p-8 text-center text-xs text-slate-400">
            {pt.emptyLiked}
          </div>
        ))}
    </div>
  );
}
