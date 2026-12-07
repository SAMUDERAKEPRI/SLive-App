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
  buildSmessagingMessage,
  buildSmessagingUrl,
  formatCompactNumber,
  formatCurrency,
} from '../data/mockSliveData';
import { CATEGORY_LABELS, UI_TEXT } from '../i18n/translations';
import type {
  CurrencyCode,
  Language,
  ProductCategory,
  ProductVariant,
  UmkmProduct,
} from '../types/slive';
import { SafeImage } from './SafeImage';

interface EtalaseGridProps {
  lang: Language;
  currency: CurrencyCode;
  products: UmkmProduct[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onInspectProduct: (product: UmkmProduct) => void;
  onOpenSmessaging: (product: UmkmProduct, variant?: ProductVariant | null) => void;
}

export function EtalaseGrid({
  lang,
  currency,
  products,
  searchQuery,
  onSearchChange,
  onInspectProduct,
  onOpenSmessaging,
}: EtalaseGridProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('Semua');

  const t = UI_TEXT[lang];
  const et = t.etalase;
  const catLabels = CATEGORY_LABELS[lang];

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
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
  }, [products, selectedCategory, searchQuery]);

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
      className="w-full max-w-6xl mx-auto px-3 sm:px-4 lg:px-6 py-3 md:py-5 lg:py-8 overflow-x-hidden"
    >
      {/* Storefront Header (hidden on Mobile <768px for ultra-clean compact top) & Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 md:pb-5 md:border-b md:border-white/[0.08] min-w-0">
        <div className="hidden md:block min-w-0">
          <p className="text-xs font-semibold text-[#06B6D4] truncate">{et.kicker}</p>
          <h1 className="mt-1 text-2xl lg:text-3xl font-bold text-white tracking-tight text-balance">
            {et.title}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-400 max-w-xl line-clamp-2">
            {et.subtitle}
          </p>
        </div>

        <div className="w-full md:w-64 shrink-0">
          <label htmlFor="etalase-search" className="sr-only">
            {et.searchLabel}
          </label>
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="etalase-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={et.searchPlaceholder}
              className="w-full min-h-[42px] rounded-xl bg-[#131924] border border-white/10 pl-9 pr-3 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
            />
          </div>
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="mt-3 md:mt-4 w-full max-w-full overflow-x-auto no-scrollbar pb-1">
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

      {/* Dense Responsive Product Grid: 2 Columns Mobile, 3 Tablet, 4 Desktop */}
      {filteredProducts.length > 0 ? (
        <div className="mt-5 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-5">
          {filteredProducts.map((product) => {
            const productName = lang === 'en' ? product.nameEn : product.name;

            return (
              <article
                key={product.id}
                className="group rounded-2xl bg-[#131924] border border-white/[0.08] overflow-hidden flex flex-col hover:border-white/20 transition-all min-w-0"
              >
                {/* 1:1 Square Product Image */}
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
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#131924] via-[#131924]/25 to-transparent"
                    aria-hidden="true"
                  />
                  {product.featured && (
                    <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-400 text-[#051314] text-[10px] font-bold shadow">
                      <Star className="w-2.5 h-2.5 fill-[#051314] shrink-0" aria-hidden="true" />
                      <span>{lang === 'en' ? 'Featured' : 'Unggulan'}</span>
                    </span>
                  )}
                </button>

                {/* Compact Card Body */}
                <div className="p-2.5 sm:p-3.5 pt-1 flex-1 flex flex-col justify-between gap-2.5 min-w-0">
                  <div className="min-w-0">
                    {/* Verified Store Line */}
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-300 min-w-0">
                      <SafeImage
                        src={product.storeAvatar}
                        alt={product.ownerName ?? product.storeName}
                        fallbackLabel={product.storeName}
                        fallbackVariant="avatar"
                        className="w-4 h-4 sm:w-5 sm:h-5 rounded-full object-cover object-top border border-white/20 shrink-0"
                      />
                      <BadgeCheck
                        className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-teal-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="truncate font-medium text-slate-200">
                        {product.storeName}
                      </span>
                    </div>

                    {/* Product Title (Max 2 Lines) */}
                    <button
                      type="button"
                      onClick={() => onInspectProduct(product)}
                      className="mt-1.5 text-left w-full focus-visible:outline-none min-w-0"
                    >
                      <h2 className="text-xs sm:text-sm font-semibold text-white leading-snug line-clamp-2 group-hover:text-teal-300 transition-colors break-words">
                        {productName}
                      </h2>
                    </button>

                    {/* Compact Legal Marker */}
                    {(product.halalVerified === true ||
                      (product.halalVerified !== false &&
                        (product.halalId || product.pirtNumber))) && (
                      <div className="mt-1 flex items-center gap-1 text-[10px] text-emerald-300/90 min-w-0">
                        <ShieldCheck className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          {t.badges.halalPrefix} &amp; {t.badges.pirtOfficial}
                        </span>
                      </div>
                    )}

                    {/* Price & Rating Row */}
                    <div className="mt-2 flex flex-col gap-0.5 min-w-0">
                      <span className="text-sm sm:text-base font-bold text-teal-300 tabular-nums truncate">
                        {formatCurrency(product.price, currency)}
                      </span>
                      <div className="flex items-center gap-1 text-[10px] sm:text-[11px] text-slate-400 tabular-nums min-w-0">
                        <Star
                          className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="text-slate-200 font-medium">{product.rating}</span>
                        <span className="truncate">
                          · {formatCompactNumber(product.soldCount, lang)} {t.badges.soldLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Compact Action Row (Fits 143px card cleanly on 360px phones) */}
                  <div className="flex items-center gap-1.5 pt-2 border-t border-white/[0.06] min-w-0">
                    <a
                      href={buildSmessagingUrl(product, null, lang)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => handleBuyClick(product)}
                      className="flex-1 min-h-[40px] px-2 sm:px-2.5 py-1.5 rounded-xl bg-teal-400 hover:bg-teal-300 active:scale-[0.98] text-[#051314] font-semibold text-[11px] sm:text-xs flex items-center justify-center gap-1 transition-all whitespace-nowrap min-w-0"
                    >
                      <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="sm:hidden">{t.cta.buyShort}</span>
                      <span className="hidden sm:inline truncate">{t.cta.buyChatShort}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => onInspectProduct(product)}
                      className="min-h-[40px] px-2.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0"
                    >
                      {t.cta.viewDetail}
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
              onSearchChange('');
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
