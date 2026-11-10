'use client';

import { useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';

/**
 * Subscribes to a media query. Always starts `false` so the server-rendered
 * markup and the first client render agree; the real value lands in the
 * layout effect immediately after hydration.
 */
function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;

    const list = window.matchMedia(query);
    setMatches(list.matches);

    const onChange = (event: MediaQueryListEvent) => setMatches(event.matches);
    list.addEventListener('change', onChange);
    return () => list.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

/** Viewport narrower than the `md` breakpoint. */
export function useIsMobile(): boolean {
  // matchMedia beats a resize listener: no per-pixel callback storm while the
  // Android URL bar collapses, which fires `resize` continuously mid-scroll.
  return useMediaQuery('(max-width: 767px)');
}

/**
 * True when scroll-linked parallax should be skipped entirely.
 *
 * Two independent reasons, both real on this project:
 *  - the visitor asked for reduced motion, and
 *  - the device drives the page with a finger, where every scroll-linked
 *    transform runs on the same main thread that is already handling touch,
 *    so the parallax is exactly what makes the page feel like it is lagging.
 */
export function usePrefersLightMotion(): boolean {
  const reducedMotion = useReducedMotion();
  const coarsePointer = useMediaQuery('(pointer: coarse)');
  return Boolean(reducedMotion) || coarsePointer;
}
