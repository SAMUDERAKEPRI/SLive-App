import { useState } from 'react';
import { BadgeCheck, MessageCircle, ShieldCheck, ShoppingBag } from 'lucide-react';
import { formatRupiah } from '../data/mockSliveData';
import { UI_TEXT } from '../i18n/translations';
import type { Language, UmkmProduct } from '../types/slive';

interface PinnedProductCardProps {
  lang: Language;
  product: UmkmProduct;
  variant?: 'overlay' | 'panel';
  onInspectProduct?: (product: UmkmProduct) => void;
  onOpenSmessaging?: (product: UmkmProduct) => void;
}

export function PinnedProductCard({
  lang,
  product,
  variant = 'panel',
  onInspectProduct,
  onOpenSmessaging,
}: PinnedProductCardProps) {
  const [imgError, setImgError] = useState(false);

  const isOverlay = variant === 'overlay';
  const t = UI_TEXT[lang];
  const productName = lang === 'en' ? product.nameEn : product.name;

  return (
    <div
      className={
        isOverlay
          ? 'rounded-2xl bg-[#0F1520]/90 backdrop-blur-md border border-white/15 p-3 shadow-2xl'
          : 'rounded-2xl bg-[#131924] border border-white/[0.08] p-4'
      }
    >
      <div className="flex items-start gap-3">
        {/* Product Thumbnail with Zero-Broken-Image fallback */}
        <button
          type="button"
          onClick={() => onInspectProduct?.(product)}
          className="relative w-16 h-20 shrink-0 rounded-xl overflow-hidden bg-[#1A2230] border border-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
          aria-label={productName}
        >
          {!imgError ? (
            <img
              src={product.image}
              alt={productName}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 text-teal-400">
              <ShoppingBag className="w-5 h-5" />
            </div>
          )}
        </button>

        {/* Product Info */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-xs text-slate-300">
            {product.storeAvatar && (
              <img
                src={product.storeAvatar}
                alt={product.ownerName ?? product.storeName}
                className="w-4 h-4 rounded-full object-cover object-top border border-white/20 shrink-0"
              />
            )}
            <BadgeCheck className="w-3.5 h-3.5 text-teal-400 shrink-0" aria-hidden="true" />
            <span className="truncate font-medium text-slate-200">{product.storeName}</span>
            <span className="text-slate-500 shrink-0" aria-hidden="true">
              ·
            </span>
            <span className="text-teal-300/90 shrink-0">{t.badges.verifiedStore}</span>
          </div>

          <button
            type="button"
            onClick={() => onInspectProduct?.(product)}
            className="mt-1 text-left w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded"
          >
            <h3 className="text-sm font-semibold text-white leading-snug line-clamp-2 hover:text-teal-300 transition-colors">
              {productName}
            </h3>
          </button>

          <div className="mt-1 flex items-baseline gap-2 flex-wrap">
            <span className="text-base font-bold text-teal-300 tabular-nums">
              {formatRupiah(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-xs text-slate-400 line-through tabular-nums">
                {formatRupiah(product.originalPrice)}
              </span>
            )}
            <span className="text-xs text-slate-400 tabular-nums">
              · {t.badges.stockLabel} {product.stock}
            </span>
          </div>

          {(product.halalId || product.pirtNumber) && (
            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-emerald-300/90 truncate">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {t.badges.halalIndonesia} &amp; {t.badges.pirtOfficial}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Primary CTA Button opening SMessaging */}
      <div className="mt-3 flex items-center gap-2">
        <a
          href={product.smessagingUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onOpenSmessaging?.(product)}
          className="flex-1 min-h-[44px] px-3.5 py-2.5 rounded-xl bg-teal-400 hover:bg-teal-300 active:scale-[0.98] text-[#051314] font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0F17]"
        >
          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{t.cta.buyChatSmessaging}</span>
        </a>
        {onInspectProduct && (
          <button
            type="button"
            onClick={() => onInspectProduct(product)}
            className={`min-h-[44px] px-3 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-slate-200 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
              isOverlay && !product.variants ? 'hidden' : ''
            }`}
          >
            {product.variants ? t.cta.viewVariant : t.cta.viewDetail}
          </button>
        )}
      </div>
    </div>
  );
}
