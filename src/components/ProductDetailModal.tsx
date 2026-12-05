import { useEffect, useState } from 'react';
import {
  BadgeCheck,
  MapPin,
  MessageCircle,
  Package,
  ShieldCheck,
  ShoppingBag,
  Star,
  X,
} from 'lucide-react';
import {
  buildSmessagingMessage,
  formatCompactNumber,
  formatRupiah,
} from '../data/mockSliveData';
import { CATEGORY_LABELS, UI_TEXT } from '../i18n/translations';
import type { Language, ProductVariant, UmkmProduct } from '../types/slive';

interface ProductDetailModalProps {
  lang: Language;
  product: UmkmProduct | null;
  onClose: () => void;
  onOpenSmessaging?: (product: UmkmProduct, variant?: ProductVariant | null) => void;
}

function getDefaultVariant(product: UmkmProduct | null): ProductVariant | null {
  if (!product?.variants?.length) return null;
  if (product.id === 'prod-vinana-asin-500') {
    return product.variants.find((v) => v.id === 'var-asin-500') ?? product.variants[0];
  }
  if (product.id === 'prod-vinana-manis-250') {
    return product.variants.find((v) => v.id === 'var-manis-250') ?? product.variants[0];
  }
  if (product.id === 'prod-vinana-manis-500') {
    return product.variants.find((v) => v.id === 'var-manis-500') ?? product.variants[0];
  }
  if (product.id === 'prod-vinana-paket-1kg') {
    return product.variants.find((v) => v.id === 'var-hemat-1kg-asin') ?? product.variants[0];
  }
  return product.variants[0];
}

export function ProductDetailModal({
  lang,
  product,
  onClose,
  onOpenSmessaging,
}: ProductDetailModalProps) {
  const [imgError, setImgError] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);

  useEffect(() => {
    setImgError(false);
    setSelectedVariant(getDefaultVariant(product));
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [product, onClose]);

  if (!product) return null;

  const t = UI_TEXT[lang];
  const mt = t.modal;
  const productName = lang === 'en' ? product.nameEn : product.name;
  const productDesc = lang === 'en' ? product.descriptionEn : product.description;
  const locationText =
    lang === 'en' ? (product.storeLocationEn ?? product.storeLocation) : product.storeLocation;
  const categoryLabel = CATEGORY_LABELS[lang][product.category];

  const displayImage = selectedVariant?.image ?? product.image;
  const displayPrice = selectedVariant?.price ?? product.price;
  const displayWeight = selectedVariant?.weight ?? product.weight;
  const displayPirt = selectedVariant?.pirtNumber ?? product.pirtNumber;
  const autoMessage = buildSmessagingMessage(product, selectedVariant, lang);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
    >
      <div
        className="w-full sm:max-w-3xl rounded-t-3xl sm:rounded-3xl bg-[#131924] border border-white/10 overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab bar */}
        <div className="sm:hidden w-10 h-1.5 bg-slate-700 rounded-full mx-auto mt-3" />

        <div className="grid grid-cols-1 sm:grid-cols-2 overflow-y-auto">
          {/* Product Photo */}
          <div className="relative aspect-square sm:aspect-auto sm:h-full bg-[#0B0F17]">
            {!imgError ? (
              <img
                src={displayImage}
                alt={productName}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full min-h-[240px] flex items-center justify-center text-teal-400">
                <ShoppingBag className="w-10 h-10" />
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t.cta.closeDetail}
              className="sm:hidden absolute top-3 right-3 min-h-[44px] min-w-[44px] rounded-full bg-black/60 backdrop-blur-md text-white flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Product Details */}
          <div className="p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="text-xs text-slate-400">
                  {product.isPilotUmkm ? `${t.badges.pilotUmkmFull} · ` : ''}
                  {categoryLabel}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.cta.closeDetail}
                  className="hidden sm:flex min-h-[40px] min-w-[40px] -mt-2 -mr-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.06] items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <h2
                id="modal-product-title"
                className="mt-1.5 text-xl font-bold text-white leading-snug"
              >
                {productName}
              </h2>

              <div className="mt-2.5 flex items-baseline gap-2.5">
                <span className="text-2xl font-bold text-teal-300 tabular-nums">
                  {formatRupiah(displayPrice)}
                </span>
                {!selectedVariant && product.originalPrice && (
                  <span className="text-sm text-slate-500 line-through tabular-nums">
                    {formatRupiah(product.originalPrice)}
                  </span>
                )}
              </div>

              {/* Legalitas Halal & P-IRT */}
              {(product.halalId || displayPirt) && (
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                  {product.halalId && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 font-medium">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {t.badges.halalIndonesia} ({product.halalId})
                      </span>
                    </span>
                  )}
                  {displayPirt && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-cyan-500/10 border border-cyan-400/25 text-cyan-200 font-medium">
                      <span>P-IRT {displayPirt}</span>
                    </span>
                  )}
                </div>
              )}

              {/* Variant Selector (Rasa / Berat) */}
              {product.variants && product.variants.length > 0 && (
                <div className="mt-4 pt-3.5 border-t border-white/[0.08]">
                  <p className="text-xs font-semibold text-slate-200 mb-2">{mt.selectVariant}</p>
                  <div className="grid grid-cols-2 gap-2">
                    {product.variants.map((variant) => {
                      const isSelected = selectedVariant?.id === variant.id;
                      const variantLabel = lang === 'en' ? variant.labelEn : variant.label;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => setSelectedVariant(variant)}
                          className={`text-left px-3 py-2 rounded-xl border text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                            isSelected
                              ? 'bg-teal-400/15 border-teal-400 text-white'
                              : 'bg-[#0B0F17] border-white/10 text-slate-300 hover:border-white/25'
                          }`}
                        >
                          <p className="font-semibold truncate">{variantLabel}</p>
                          <p className="text-[11px] text-teal-300 tabular-nums mt-0.5">
                            {formatRupiah(variant.price)}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Verified Store with Profile Avatar */}
              <div className="mt-4 pt-4 border-t border-white/[0.08] flex items-center gap-3">
                {product.storeAvatar && (
                  <img
                    src={product.storeAvatar}
                    alt={product.ownerName ?? product.storeName}
                    className="w-10 h-10 rounded-full object-cover object-top border border-teal-400/40 shrink-0"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-white">
                    <BadgeCheck className="w-4 h-4 text-teal-400 shrink-0" />
                    <span className="truncate">
                      {product.storeName}
                      {product.ownerName ? ` (${product.ownerName})` : ''}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{locationText}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" aria-hidden="true" />
                      {product.rating} ({formatCompactNumber(product.soldCount, lang)}{' '}
                      {t.badges.soldLabel})
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-3.5 text-sm text-slate-300 leading-relaxed">{productDesc}</p>

              <div className="mt-3 flex items-center gap-4 text-xs text-slate-400 tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  {mt.weightLabel} {displayWeight}
                </span>
                <span>·</span>
                <span>
                  {mt.availableLabel} {product.stock} {mt.unitLabel}
                </span>
              </div>

              {/* Pre-redirect Auto Message Preview */}
              <div className="mt-3.5 rounded-xl bg-[#0B0F17] border border-white/[0.08] p-3">
                <p className="text-[11px] font-semibold text-[#06B6D4]">{mt.previewHeader}</p>
                <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                  &ldquo;{autoMessage}&rdquo;
                </p>
              </div>
            </div>

            <div className="pt-1">
              <a
                href={product.smessagingUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onOpenSmessaging?.(product, selectedVariant)}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-teal-400 hover:bg-teal-300 active:scale-[0.98] text-[#051314] font-semibold text-sm flex items-center justify-center gap-2 transition-all"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.cta.buyChatSmessaging}</span>
              </a>
              <p className="mt-2 text-center text-[11px] text-slate-400">{mt.redirectNote}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
