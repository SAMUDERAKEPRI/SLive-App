import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackClassName?: string;
  fallbackLabel?: string;
  fallbackVariant?: 'media' | 'avatar';
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackClassName = '',
  fallbackLabel,
  fallbackVariant = 'media',
}: SafeImageProps) {
  const [hasError, setHasError] = useState(!src);

  useEffect(() => {
    setHasError(!src);
  }, [src]);

  if (!src || hasError) {
    if (fallbackVariant === 'avatar') {
      const initial = (fallbackLabel || alt || 'S').trim().charAt(0).toUpperCase();
      return (
        <div
          role="img"
          aria-label={alt}
          className={`flex items-center justify-center bg-gradient-to-br from-teal-500/30 to-cyan-600/30 text-teal-200 font-bold select-none ${fallbackClassName || className}`}
        >
          <span className="text-xs leading-none">{initial}</span>
        </div>
      );
    }

    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#121A26] via-[#0E1520] to-[#09121B] text-slate-400 p-4 text-center select-none ${fallbackClassName || className}`}
      >
        <ImageOff className="w-6 h-6 text-teal-400/70 shrink-0" aria-hidden="true" />
        {fallbackLabel && (
          <span className="text-xs font-medium text-slate-300 line-clamp-2 max-w-[180px]">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
