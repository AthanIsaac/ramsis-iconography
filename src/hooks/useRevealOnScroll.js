import { useEffect } from 'react';

// Adds the "visible" class to every .animate-in element as it scrolls into view.
// Pass deps that change when new .animate-in elements are rendered (e.g. loaded data).
export const useRevealOnScroll = (deps = []) => {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }),
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );
    document.querySelectorAll('.animate-in').forEach(el => observer.observe(el));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
};
