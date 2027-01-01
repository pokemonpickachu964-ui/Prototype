import { useState, type ImgHTMLAttributes } from 'react';

const FALLBACK = '/images/placeholder-fallback.svg';

interface SmartImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string;
  alt: string;
  /** Loads eagerly (default lazy). Use eager only for above-the-fold imagery. */
  eager?: boolean;
  width?: number;
  height?: number;
}

/**
 * Image with a designed fallback: if the source fails to load, a branded
 * gradient placeholder is shown instead — never a broken-image icon.
 */
export function SmartImage({ src, alt, eager = false, ...rest }: SmartImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src);

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : 'auto'}
      onError={() => {
        if (currentSrc !== FALLBACK) setCurrentSrc(FALLBACK);
      }}
      {...rest}
    />
  );
}
