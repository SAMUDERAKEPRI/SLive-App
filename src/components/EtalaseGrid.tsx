import { useMemo, useState } from 'react';
import {
  BadgeCheck,
  MessageCircle,
  Search,
  ShieldCheck,
  ShoppingBag,
  Star,
} from 'lucide-react';
import {
  PRODUCT_CATEGORIES,
  UMKM_PRODUCTS,
  buildSmessagingMessage,
  buildSmessagingUrl,
  formatCompactNumber,
  formatRupiah,
} from '../data/mockSliveData';
import { CATEGORY_LABELS, UI_TEXT } from '../i18n/translations';
import type { Language, ProductCategory, ProductVariant, UmkmProduct } from '../types/slive';
import { SafeImage } from './SafeImage';

interface EtalaseGridProps {
  lang: Language;
  onInspectProduct: (product: UmkmProduct) => void;
  onOpenSmessaging: (product: UmkmProduct, variant?: ProductVariant | null) => void;
}

export function EtalaseGrid({ lang, onInspectProduct, onOpenSmessaging }: EtalaseGridProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  const t = UI_TEXT[lang];
  const et = t.etalase;
  const catLabels = CATEGORY_LABELS[lang];

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return UMKM_PRODUCTS.filter((item) => {
      const matchCategory = selectedCategory === 'Semua' || item.category === selectedCategory;
      const matchQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.nameEn.toLowerCase().includes(q) ||
        item.storeName.toLowerCase().includes(q) ||
        (item.ownerName && item.ownerName.toLowerCase().includes(q)) ||
        item.storeLocation.toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });
  }, [selectedCategory, searchQuery]);

  const handleBuyClick = async (product: UmkmProduct) => {
    const autoMessage = buildSmessagingMessage(product, null, lang);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(autoMessage);
      }
    } catch {
      // Clipboard may be restricted in sandboxed frames
    }
    onOpenSmessaging(product, null);
  };

  return (
    <section
      aria-label={et.sectionAria}
      className="w-full max-w-6xl mx-auto px-4 lg:px-6 py-5 lg:py-8 overflow-x-hidden"
    >
      {/* Storefront Header & Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-white/[0.08] min-w-0">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#06B6D4] truncate">{et.kicker}</p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
            {et.title}
          </h1>
          <p className="mt-1.5 text-sm text-slate-400 max-w-xl">{et.subtitle}</p>
        </div>

        <div className="w-full md:w-72 shrink-0">
          <label htmlFor="etalase-search" className="sr-only">
            {et.searchLabel}
          </label>
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="etalase-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={et.searchPlaceholder}
              className="w-full min-h-[44px] rounded-xl bg-[#131924] border border-white/10 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
            />
          </div>
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="mt-5 w-full max-w-full overflow-x-auto no-scrollbar pb-1">
        <div className="flex items-center gap-2 w-max">
          {PRODUCT_CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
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

      {/* Product Grid */}
      {filteredProducts.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
          {filteredProducts.map((product) => {
            const productName = lang === 'en' ? product.nameEn : product.name;
            const locationText =
              lang === 'en'
                ? (product.storeLocationEn ?? product.storeLocation)
                : product.storeLocation;

            return (
              <article
                key={product.id}
                className="group rounded-2xl bg-[#131924] border border-white/[0.08] overflow-hidden flex flex-col hover:border-white/20 transition-all min-w-0"
              >
                {/* Product Image */}
                <button
                  type="button"
                  onClick={() => onInspectProduct(product)}
                  className="relative aspect-square w-full overflow-hidden bg-[#0F1520] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                  aria-label={productName}
                >
                  <SafeImage
                    src={product.image}
                    alt={productName}
                    fallbackLabel={productName}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#131924] via-[#131924]/35 to-transparent"
                    aria-hidden="true"
                  />
                </button>

                {/* Card Body */}
                <div className="p-4 pt-2 flex-1 flex flex-col justify-between gap-4 min-w-0">
                  <div className="min-w-0">
                    {/* Clean Unboxed Metadata */}
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 min-w-0">
                      {product.isPilotUmkm && (
                        <>
                          <span className="font-semibold text-[#06B6D4] shrink-0 whitespace-nowrap">
                            {t.badges.pilotUmkm}
                          </span>
                          <span aria-hidden="true" className="shrink-0">
                            ·
                          </span>
                        </>
                      )}
                      <span className="truncate">{locationText}</span>
                    </div>

                    {/* Verified Store with Profile Avatar */}
                    <div className="mt-2 flex items-center gap-2 text-xs text-slate-300 min-w-0">
                      <SafeImage
                        src={product.storeAvatar}
                        alt={product.ownerName ?? product.storeName}
                        fallbackLabel={product.storeName}
                        fallbackVariant="avatar"
                        className="w-6 h-6 rounded-full object-cover object-top border border-white/20 shrink-0"
                      />
                      <div className="min-w-0 flex items-center gap-1.5 flex-1">
                        <BadgeCheck className="w-3.5 h-3.5 text-teal-400 shrink-0" aria-hidden="true" />
                        <span className="truncate font-semibold text-slate-100">
                          {product.storeName}
                          {product.ownerName ? ` · ${product.ownerName}` : ''}
                        </span>
                      </div>
                    </div>

                    {/* Title */}
                    <button
                      type="button"
                      onClick={() => onInspectProduct(product)}
                      className="mt-2 text-left w-full focus-visible:outline-none min-w-0"
                    >
                      <h2 className="text-base font-semibold text-white leading-snug line-clamp-2 group-hover:text-teal-300 transition-colors break-words">
                        {productName}
                      </h2>
                    </button>

                    {/* Legalitas Badges: Halal Indonesia & P-IRT Resmi */}
                    {(product.halalId || product.pirtNumber) && (
                      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] min-w-0">
                        {product.halalId && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 font-medium max-w-full min-w-0">
                            <ShieldCheck className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span className="truncate">
                              {t.badges.halalPrefix} ({product.halalId})
                            </span>
                          </span>
                        )}
                        {product.pirtNumber && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-400/25 text-cyan-200 font-medium shrink-0">
                            <span>{t.badges.pirtOfficial}</span>
                          </span>
                        )}
                      </div>
                    )}

                    {/* Price & Sales */}
                    <div className="mt-2.5 flex items-baseline justify-between gap-2 min-w-0">
                      <div className="flex items-baseline gap-2 min-w-0">
                        <span className="text-lg font-bold text-teal-300 tabular-nums shrink-0">
                          {formatRupiah(product.price)}
                        </span>
                        {product.originalPrice && (
                          <span className="text-xs text-slate-500 line-through tabular-nums truncate">
                            {formatRupiah(product.originalPrice)}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-400 tabular-nums shrink-0">
                        <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" aria-hidden="true" />
                        <span className="text-slate-200 font-medium">{product.rating}</span>
                        <span className="whitespace-nowrap">
                          · {formatCompactNumber(product.soldCount, lang)} {t.badges.soldLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="flex items-center gap-2 pt-2 border-t border-white/[0.06] min-w-0">
                    <a
                      href={buildSmessagingUrl(product, null, lang)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => handleBuyClick(product)}
                      className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-teal-400 hover:bg-teal-300 active:scale-[0.98] text-[#051314] font-semibold text-xs flex items-center justify-center gap-1.5 transition-all whitespace-nowrap min-w-0"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{t.cta.buyChatSmessaging}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => onInspectProduct(product)}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
                    >
                      {product.variants ? t.cta.viewVariantDetail : t.cta.viewDetail}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl bg-[#131924] border border-white/[0.08] p-10 text-center">
          <ShoppingBag className="w-8 h-8 text-slate-500 mx-auto" aria-hidden="true" />
          <h2 className="mt-3 text-base font-semibold text-white">{et.emptyTitle}</h2>
          <p className="mt-1 text-sm text-slate-400">{et.emptySubtitle}</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('Semua');
              setSearchQuery('');
            }}
            className="mt-4 min-h-[44px] px-5 py-2 rounded-xl bg-teal-400 text-[#051314] text-sm font-semibold hover:bg-teal-300 transition-colors"
          >
            {et.resetFilter}
          </button>
        </div>
      )}
    </section>
  );
}
