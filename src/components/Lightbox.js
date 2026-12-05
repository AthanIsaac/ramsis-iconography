import React, { useEffect, useLayoutEffect, useRef } from 'react';
import ResponsiveImage from './ResponsiveImage';
import './Lightbox.css';

const SWIPE_MIN_PX = 50;

const slide = (el, transition, transform) => {
  if (!el) return;
  el.style.transition = transition;
  el.style.transform = transform;
};

/**
 * Fullscreen image viewer with keyboard, button and drag-swipe navigation.
 * The previous/next images sit one screen-width either side of the current one
 * so they follow the finger while swiping.
 *
 * images:   [{ src, alt }]
 * index:    currently shown image
 * onChange: (newIndex) => void
 * onClose:  () => void
 */
const Lightbox = ({ images, index, onChange, onClose }) => {
  const wrapRef = useRef(null);
  const touchStart = useRef(null);
  const dragging = useRef(false);
  const suppressClick = useRef(false);
  const timers = useRef([]);

  const hasPrev = index > 0;
  const hasNext = index < images.length - 1;

  const go = (dir) => {
    const next = index + dir;
    if (next >= 0 && next < images.length) onChange(next);
  };

  // Keyboard
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Lock page scroll while open; clear pending timers on close
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const pending = timers.current;
    return () => {
      document.body.style.overflow = '';
      pending.forEach(clearTimeout);
    };
  }, []);

  // New image is now current: drop the drag offset before the browser paints
  useLayoutEffect(() => {
    slide(wrapRef.current, 'none', '');
  }, [index]);

  // touchmove must be non-passive to stop the page scrolling during a drag
  useEffect(() => {
    const onMove = (e) => {
      if (!touchStart.current) return;
      const dx = e.touches[0].clientX - touchStart.current.x;
      const dy = e.touches[0].clientY - touchStart.current.y;
      if (!dragging.current) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        dragging.current = Math.abs(dx) >= Math.abs(dy);
      }
      if (!dragging.current) return;
      e.preventDefault();
      slide(wrapRef.current, 'none', `translateX(${dx}px)`);
    };
    window.addEventListener('touchmove', onMove, { passive: false });
    return () => window.removeEventListener('touchmove', onMove);
  }, []);

  const handleTouchStart = (e) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    dragging.current = false;
  };

  const handleTouchEnd = (e) => {
    if (!touchStart.current) return;
    const dx = e.changedTouches[0].clientX - touchStart.current.x;
    const wasDragging = dragging.current;
    touchStart.current = null;
    dragging.current = false;
    if (!wasDragging) return;

    // A drag can be followed by a synthetic click on the backdrop; ignore it briefly
    suppressClick.current = true;
    timers.current.push(setTimeout(() => { suppressClick.current = false; }, 350));

    const dir = dx < 0 ? 1 : -1;
    const target = index + dir;
    if (Math.abs(dx) > SWIPE_MIN_PX && target >= 0 && target < images.length) {
      slide(wrapRef.current, 'transform 0.2s ease-out', `translateX(${-dir * 100}vw)`);
      timers.current.push(setTimeout(() => onChange(target), 200));
    } else {
      slide(wrapRef.current, 'transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)', '');
    }
  };

  const handleOverlayClick = () => {
    if (suppressClick.current) return;
    onClose();
  };

  const chevron = (points) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points={points} />
    </svg>
  );

  return (
    <div
      className="lightbox-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
      onClick={handleOverlayClick}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <button className="lightbox-close" onClick={onClose} aria-label="Close">✕</button>
      <button
        className="lightbox-nav lightbox-prev"
        onClick={e => { e.stopPropagation(); go(-1); }}
        disabled={!hasPrev}
        aria-label="Previous image"
      >
        {chevron('15 18 9 12 15 6')}
      </button>

      <div className="lightbox-img-wrap" ref={wrapRef} onClick={e => e.stopPropagation()}>
        {hasPrev && (
          <ResponsiveImage
            className="lightbox-neighbor lightbox-neighbor-prev"
            src={images[index - 1].src}
            alt=""
            sizes="90vw"
            loading="eager"
          />
        )}
        <ResponsiveImage src={images[index].src} alt={images[index].alt} sizes="90vw" priority />
        {hasNext && (
          <ResponsiveImage
            className="lightbox-neighbor lightbox-neighbor-next"
            src={images[index + 1].src}
            alt=""
            sizes="90vw"
            loading="eager"
          />
        )}
      </div>

      <button
        className="lightbox-nav lightbox-next"
        onClick={e => { e.stopPropagation(); go(1); }}
        disabled={!hasNext}
        aria-label="Next image"
      >
        {chevron('9 18 15 12 9 6')}
      </button>
      <div className="lightbox-counter">{index + 1} / {images.length}</div>
    </div>
  );
};

export default Lightbox;
