import { useEffect, useState } from 'react';
import { BadgeCheck, Check, Copy, ExternalLink, MessageCircle, X } from 'lucide-react';
import {
  buildSmessagingMessage,
  buildSmessagingUrl,
  formatCurrency,
} from '../data/mockSliveData';
import { UI_TEXT } from '../i18n/translations';
import type { CurrencyCode, Language, ProductVariant, UmkmProduct } from '../types/slive';
import { SafeImage } from './SafeImage';

interface SmessagingPreviewToastProps {
  lang: Language;
  currency: CurrencyCode;
  product: UmkmProduct | null;
  variant?: ProductVariant | null;
  visible: boolean;
  onClose: () => void;
}

export function SmessagingPreviewToast({
  lang,
  currency,
  product,
  variant,
  visible,
  onClose,
}: SmessagingPreviewToastProps) {
  const [copied, setCopied] = useState(false);
  const t = UI_TEXT[lang].smessagingToast;

  useEffect(() => {
    setCopied(false);
  }, [product?.id, variant?.id, visible]);

  if (!visible) return null;

  const autoMessage = buildSmessagingMessage(product, variant, lang);
  const targetUrl = buildSmessagingUrl(product, variant, lang);
  const displayPrice = variant ? variant.price : product?.price;
  const variantLabel = variant ? (lang === 'en' ? variant.labelEn : variant.label) : null;

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(autoMessage);
      }
    } catch {
      // Clipboard might be restricted in preview iframe
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] md:bottom-6 right-3 left-3 sm:left-auto sm:w-[420px] z-50 rounded-2xl bg-[#131924]/95 backdrop-blur-md border border-[#06B6D4]/40 p-4 shadow-2xl"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#06B6D4] min-w-0">
          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{t.title}</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.closeLabel}
          className="text-slate-400 hover:text-white p-1 -mt-1 -mr-1 rounded-lg shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {product && (
        <div className="mt-2 flex items-center gap-2 text-xs text-slate-300 min-w-0">
          <SafeImage
            src={product.storeAvatar}
            alt={product.ownerName ?? product.storeName}
            fallbackLabel={product.storeName}
            fallbackVariant="avatar"
            className="w-5 h-5 rounded-full object-cover object-top border border-white/20 shrink-0"
          />
          <BadgeCheck className="w-3.5 h-3.5 text-teal-400 shrink-0" aria-hidden="true" />
          <span className="font-medium text-white truncate">
            {product.storeName}
            {product.ownerName ? ` · ${product.ownerName}` : ''}
          </span>
          {displayPrice !== undefined && (
            <>
              <span className="text-slate-500">·</span>
              <span className="text-teal-300 font-semibold tabular-nums shrink-0">
                {formatCurrency(displayPrice, currency)}
              </span>
            </>
          )}
        </div>
      )}

      {variantLabel && (
        <p className="mt-1 text-[11px] font-medium text-[#67E8F9]">
          {t.selectedVariant} {variantLabel}
        </p>
      )}

      <div className="mt-2.5 rounded-xl bg-[#0B0F17] border border-white/[0.08] p-3 text-xs text-slate-200 leading-relaxed">
        {autoMessage}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-slate-100 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-teal-400" aria-hidden="true" />
              <span>{t.copied}</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.copyMessage}</span>
            </>
          )}
        </button>

        <a
          href={targetUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleCopy}
          className="flex-1 min-h-[40px] px-3.5 py-2 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#051314] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
        >
          <span>{t.openUrl}</span>
          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
