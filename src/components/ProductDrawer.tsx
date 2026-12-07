import { useEffect, useState } from 'react';
import {
  BadgeCheck,
  Check,
  Globe,
  MapPin,
  MessageCircle,
  Package,
  Share2,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import {
  buildSmessagingMessage,
  buildSmessagingUrl,
  formatCompactNumber,
  formatCurrency,
  formatRupiah,
} from '../data/mockSliveData';
import { CATEGORY_LABELS, UI_TEXT } from '../i18n/translations';
import type { CurrencyCode, Language, ProductVariant, UmkmProduct } from '../types/slive';
import { SafeImage } from './SafeImage';

interface ProductDrawerProps {
  lang: Language;
  currency: CurrencyCode;
  product: UmkmProduct | null;
  basketProducts?: UmkmProduct[];
  onSelectProduct?: (product: UmkmProduct) => void;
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

export function ProductDrawer({
  lang,
  currency,
  product,
  basketProducts,
  onSelectProduct,
  onClose,
  onOpenSmessaging,
}: ProductDrawerProps) {
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  useEffect(() => {
    setSelectedVariant(getDefaultVariant(product));
    setCopiedShare(false);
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
  const targetUrl = buildSmessagingUrl(product, selectedVariant, lang);

  const shippingLabel =
    lang === 'en'
      ? product.shippingScopeEn ?? product.shippingScope ?? t.badges.shippingDefault
      : product.shippingScope ?? t.badges.shippingDefault;

  const handleCtaClick = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(autoMessage);
      }
    } catch {
      // Clipboard fallback may be blocked in sandboxed frames
    }
    onOpenSmessaging?.(product, selectedVariant);
  };

  const handleShareProduct = async () => {
    const shareText = `${productName} (${formatCurrency(displayPrice, currency)}) — ${product.storeName} di SLive`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: productName,
          text: shareText,
          url: window.location.href,
        });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(window.location.href);
      }
    } catch {
      // Ignore clipboard restriction
    }
    setCopiedShare(true);
    window.setTimeout(() => setCopiedShare(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-product-title"
    >
      <div
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#131924] border border-white/10 shadow-2xl max-h-[88dvh] flex flex-col overflow-hidden pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Handle (Mobile) & Top Bar */}
        <div className="shrink-0 px-4 pt-3 pb-3 border-b border-white/[0.08]">
          <div className="sm:hidden w-10 h-1.5 bg-slate-700 rounded-full mx-auto mb-2.5" />
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-teal-300 truncate min-w-0">
              {product.isPilotUmkm ? `${t.badges.pilotUmkmFull} · ` : ''}
              {categoryLabel}
            </p>
            <div className="flex items-center gap-1 shrink-0 -mr-2">
              <button
                type="button"
                onClick={() => void handleShareProduct()}
                aria-label={t.forYou.share}
                className="min-h-[40px] px-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.06] inline-flex items-center gap-1 text-xs transition-colors"
              >
                {copiedShare ? (
                  <>
                    <Check className="w-4 h-4 text-teal-400" />
                    <span className="text-teal-300 font-medium">{t.forYou.copied}</span>
                  </>
                ) : (
                  <Share2 className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.cta.closeDetail}
                className="min-h-[44px] min-w-[44px] rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.06] flex items-center justify-center shrink-0 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain p-4 sm:p-5 space-y-4">
          {/* Optional Live Stream Basket Switcher */}
          {basketProducts && basketProducts.length > 1 && onSelectProduct && (
            <div>
              <p className="text-xs font-semibold text-slate-300 mb-2">{mt.basketSwitchLabel}</p>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {basketProducts.map((item) => {
                  const isActive = item.id === product.id;
                  const itemLabel = lang === 'en' ? item.nameEn : item.name;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectProduct(item)}
                      className={`min-h-[44px] px-2.5 py-1.5 rounded-xl border flex items-center gap-2 shrink-0 max-w-[200px] transition-colors ${
                        isActive
                          ? 'bg-teal-400/15 border-teal-400 text-white'
                          : 'bg-[#0B0F17] border-white/10 text-slate-300 hover:border-white/25'
                      }`}
                    >
                      <SafeImage
                        src={item.image}
                        alt={itemLabel}
                        fallbackLabel={itemLabel}
                        className="w-8 h-8 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0 text-left">
                        <p className="text-xs font-medium truncate">{itemLabel}</p>
                        <p className="text-[11px] font-bold text-teal-300 tabular-nums">
                          {formatCurrency(item.price, currency)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Product Summary Header */}
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-[#0B0F17] border border-white/10 shrink-0">
              <SafeImage
                src={displayImage}
                alt={productName}
                fallbackLabel={productName}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <h2
                id="drawer-product-title"
                className="text-base sm:text-lg font-bold text-white leading-snug line-clamp-2"
              >
                {productName}
              </h2>

              <div className="mt-1.5 flex items-baseline gap-2 flex-wrap">
                <span className="text-xl font-bold text-teal-300 tabular-nums">
                  {formatCurrency(displayPrice, currency)}
                </span>
                {currency !== 'IDR' && (
                  <span className="text-xs text-slate-400 tabular-nums">
                    ({formatRupiah(displayPrice)})
                  </span>
                )}
                {!selectedVariant && product.originalPrice && (
                  <span className="text-xs text-slate-500 line-through tabular-nums">
                    {formatCurrency(product.originalPrice, currency)}
                  </span>
                )}
              </div>

              <div className="mt-1.5 flex items-center gap-3 text-xs text-slate-400 tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
                  <span className="text-slate-200 font-medium">{product.rating}</span>
                </span>
                <span>·</span>
                <span>
                  {formatCompactNumber(product.soldCount, lang)} {t.badges.soldLabel}
                </span>
              </div>
            </div>
          </div>

          {/* Trust Passport: Verified Legalitas, Export-Ready, Halal, P-IRT & Shipping Scope */}
          <div className="rounded-xl bg-[#0B0F17]/75 border border-emerald-400/20 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.badges.exportReady}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-[#67E8F9] font-medium">
                <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{shippingLabel}</span>
              </span>
            </div>

            {(product.halalVerified === true ||
              (product.halalVerified !== false && (product.halalId || displayPirt))) && (
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                {(product.halalId || product.halalVerified === true) && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 font-medium">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {product.halalId
                        ? `${t.badges.halalIndonesia} (${product.halalId})`
                        : lang === 'en'
                        ? 'Halal / P-IRT Verified by SLive'
                        : 'Halal & P-IRT Terverifikasi SLive'}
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
          </div>

          {/* Flavor / Weight Variant Selector */}
          {product.variants && product.variants.length > 0 && (
            <div className="pt-3 border-t border-white/[0.08]">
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
                      className={`min-h-[48px] text-left px-3 py-2 rounded-xl border text-xs transition-colors min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                        isSelected
                          ? 'bg-teal-400/15 border-teal-400 text-white'
                          : 'bg-[#0B0F17] border-white/10 text-slate-300 hover:border-white/25'
                      }`}
                    >
                      <p className="font-semibold truncate">{variantLabel}</p>
                      <p className="text-[11px] text-teal-300 tabular-nums mt-0.5">
                        {formatCurrency(variant.price, currency)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Verified Store Info */}
          <div className="pt-3 border-t border-white/[0.08] flex items-center gap-3 min-w-0">
            <SafeImage
              src={product.storeAvatar}
              alt={product.ownerName ?? product.storeName}
              fallbackLabel={product.storeName}
              fallbackVariant="avatar"
              className="w-10 h-10 rounded-full object-cover object-top border border-teal-400/40 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-white min-w-0">
                <BadgeCheck className="w-4 h-4 text-teal-400 shrink-0" />
                <span className="truncate">
                  {product.storeName}
                  {product.ownerName ? ` (${product.ownerName})` : ''}
                </span>
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400 min-w-0">
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{locationText}</span>
              </div>
            </div>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">{productDesc}</p>

          <div className="flex items-center gap-3 text-xs text-slate-400 tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
              {mt.weightLabel} {displayWeight}
            </span>
            <span>·</span>
            <span>
              {mt.availableLabel} {product.stock} {mt.unitLabel}
            </span>
          </div>

          {/* Pre-redirect Auto-Message Preview */}
          <div className="rounded-xl bg-[#0B0F17] border border-white/[0.08] p-3">
            <p className="text-[11px] font-semibold text-[#06B6D4]">{mt.previewHeader}</p>
            <p className="mt-1 text-xs text-slate-300 leading-relaxed break-words">
              &ldquo;{autoMessage}&rdquo;
            </p>
          </div>
        </div>

        {/* Sticky Bottom CTA */}
        <div className="shrink-0 p-4 border-t border-white/[0.08] bg-[#131924]">
          <a
            href={targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleCtaClick}
            className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-teal-400 hover:bg-teal-300 active:scale-[0.99] text-[#051314] font-semibold text-sm flex items-center justify-center gap-2 transition-all"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{t.cta.buyChatSmessaging}</span>
          </a>
          <p className="mt-2 text-center text-[11px] text-slate-400 truncate">{mt.redirectNote}</p>
        </div>
      </div>
    </div>
  );
}
