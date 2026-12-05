import { useEffect } from 'react';

// Drives the --scroll-offset CSS variable used by the page hero backgrounds.
// Throttled to one update per frame; disabled for users who prefer reduced motion.
export const useParallax = () => {
  useEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.style.setProperty('--scroll-offset', '0px');
      return;
    }

    let frame = null;
    const update = () => {
      frame = null;
      root.style.setProperty('--scroll-offset', `${window.pageYOffset * -0.1}px`);
    };
    const onScroll = () => {
      if (frame === null) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, []);
};
