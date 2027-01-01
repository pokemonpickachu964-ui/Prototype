import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Route-change scroll behaviour:
 * - no hash: scroll to the top of the new page (footer links sit at the
 *   bottom of the viewport, so without this you'd land stranded there)
 * - with hash: scroll to the target, offset for the sticky header
 * Page-specific effects (e.g. ServicesPage focus management) still run;
 * this component only owns positioning. Instant/scroll-free respecting
 * reduced-motion by never animating.
 */
export function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      const raf = requestAnimationFrame(() => {
        const el = document.getElementById(id);
        if (!el) return;
        const headerH =
          document.querySelector('.site-header')?.getBoundingClientRect().height ?? 0;
        const y = el.getBoundingClientRect().top + window.scrollY - headerH - 12;
        window.scrollTo({ top: Math.max(0, y), behavior: 'auto' });
      });
      return () => cancelAnimationFrame(raf);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    return undefined;
  }, [pathname, hash]);

  return null;
}
