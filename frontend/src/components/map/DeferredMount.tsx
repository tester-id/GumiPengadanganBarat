'use client';

import React, { useEffect, useRef, useState } from 'react';

interface DeferredMountProps {
  children: React.ReactNode;
  /** Rendered until the block is close enough to the viewport to be worth loading. */
  placeholder: React.ReactNode;
  /** How many pixels ahead of the viewport to start loading. */
  rootMargin?: number;
  /** Reserves layout height so revealing the child never shifts the page (CLS). */
  minHeight?: string;
}

/**
 * Mounts its children only once they approach the viewport.
 *
 * `next/dynamic({ ssr: false })` defers *rendering* but still schedules the
 * chunk during hydration, so the homepage was downloading and parsing Leaflet
 * (~145 KB gzipped, plus react-leaflet and the cluster plugin) before the
 * visitor had scrolled anywhere near the map. On a mid-range Android that is
 * roughly half a second of main-thread parse competing with the hero paint.
 *
 * Gating the dynamic import moves that cost to the moment it is needed. The
 * placeholder reserves the final height, so the reveal costs no layout shift.
 *
 * **Two independent triggers, on purpose.** IntersectionObserver is the cheap
 * path, but it only reports on frames the browser actually composites - inside
 * a background tab, an offscreen webview, or an embedded pane that is not being
 * painted, it can stay silent indefinitely, and the map would then never appear
 * at all. So a plain `getBoundingClientRect()` check runs on mount and on a
 * passive scroll/resize listener as well. Whichever fires first wins, and both
 * are torn down immediately after.
 */
export default function DeferredMount({
  children,
  placeholder,
  rootMargin = 300,
  minHeight = '520px',
}: DeferredMountProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [shouldMount, setShouldMount] = useState(false);

  useEffect(() => {
    if (shouldMount) return;

    const node = ref.current;
    if (!node) return;

    let done = false;
    let observer: IntersectionObserver | null = null;

    const activate = () => {
      if (done) return;
      done = true;
      observer?.disconnect();
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
      setShouldMount(true);
    };

    function check() {
      if (done) return;
      const rect = node!.getBoundingClientRect();
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
      if (rect.top - rootMargin < viewportHeight && rect.bottom + rootMargin > 0) {
        activate();
      }
    }

    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) activate();
        },
        { rootMargin: `${rootMargin}px 0px` }
      );
      observer.observe(node);
    }

    // Covers the "already in view on load" case without waiting a frame.
    check();

    // `passive` so the listener can never delay the scroll it is watching.
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check, { passive: true });

    return () => {
      done = true;
      observer?.disconnect();
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [rootMargin, shouldMount]);

  return (
    <div ref={ref} style={{ minHeight: shouldMount ? undefined : minHeight }}>
      {shouldMount ? children : placeholder}
    </div>
  );
}
