import React, { useState } from 'react';

// optimize-images.js generates these next to every upload: name-800.webp, name-1600.webp
const WIDTHS = [800, 1600];

const variantUrl = (src, width) => src.replace(/\.[^.]+$/, `-${width}.webp`);

/**
 * <picture> with WebP variants and the original as fallback. If a variant is
 * missing (browsers do NOT fall back to <img src> when a <source> 404s), it
 * re-renders as a plain <img> pointing at the original.
 */
const ResponsiveImage = ({
  src,
  alt,
  sizes = '100vw',
  className,
  style,
  priority = false,
  loading,
  onLoad,
  onError,
}) => {
  const [failedSrc, setFailedSrc] = useState(null);
  const useOriginal = failedSrc === src;

  const handleError = () => {
    if (useOriginal) onError?.();
    else setFailedSrc(src);
  };

  const img = (
    <img
      src={src}
      alt={alt}
      className={className}
      style={style}
      loading={loading ?? (priority ? 'eager' : 'lazy')}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      onLoad={onLoad}
      onError={handleError}
    />
  );

  if (useOriginal) return img;

  const srcSet = WIDTHS.map(w => `${variantUrl(src, w)} ${w}w`).join(', ');
  return (
    <picture>
      <source type="image/webp" srcSet={srcSet} sizes={sizes} />
      {img}
    </picture>
  );
};

export default ResponsiveImage;
