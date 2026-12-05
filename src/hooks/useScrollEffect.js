import { useEffect, useRef } from 'react';

// Runs callback on scroll (once per frame) and once on mount.
// The callback may change every render without re-subscribing.
export const useScrollEffect = (callback) => {
  const latest = useRef(callback);
  latest.current = callback;

  useEffect(() => {
    let frame = null;
    const run = () => {
      frame = null;
      latest.current();
    };
    const onScroll = () => {
      if (frame === null) frame = requestAnimationFrame(run);
    };

    run();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, []);
};
