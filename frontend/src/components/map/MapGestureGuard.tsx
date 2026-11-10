'use client';

import React, { useEffect, useState } from 'react';
import { useMap } from 'react-leaflet';
import { Hand } from 'lucide-react';

/**
 * Stops the map from hijacking the page scroll, on both touch and desktop.
 *
 * The previous map mounted with `scrollWheelZoom` on and full drag enabled. On
 * a phone that means a vertical swipe that starts anywhere inside the 520 px
 * map pans the map instead of the page - the visitor gets stuck at the map
 * section and reads it as the site freezing. On desktop, scrolling past the
 * map zoomed it instead.
 *
 * So the map starts inert and announces how to activate it: one tap (or one
 * click) hands over the gestures. Two-finger pinch-zoom is left enabled
 * throughout, because it can never be confused with a scroll.
 */
export default function MapGestureGuard({ enabled = true }: { enabled?: boolean }) {
  const map = useMap();
  const [active, setActive] = useState(!enabled);

  useEffect(() => {
    if (!enabled) return;

    // Keep a handle on the container so the cleanup below cannot read a
    // different element if the map is torn down mid-effect.
    const container = map.getContainer();

    if (!active) {
      map.dragging.disable();
      map.scrollWheelZoom.disable();
      map.doubleClickZoom.disable();
      container.classList.add('map-gesture-locked');
    } else {
      map.dragging.enable();
      map.scrollWheelZoom.enable();
      map.doubleClickZoom.enable();
      container.classList.remove('map-gesture-locked');
    }

    return () => {
      container.classList.remove('map-gesture-locked');
    };
  }, [active, enabled, map]);

  if (active) return null;

  return (
    <button
      type="button"
      onClick={() => setActive(true)}
      // Pointer-up rather than click so a touch activates on the first tap
      // instead of waiting out the browser's click-delay heuristics.
      onPointerUp={() => setActive(true)}
      className="absolute inset-0 z-[500] flex items-center justify-center bg-slate-950/35 text-center transition-colors hover:bg-slate-950/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
      aria-label="Aktifkan interaksi peta"
    >
      <span className="flex items-center gap-2 rounded-2xl border border-slate-700/80 bg-slate-950/90 px-4 py-2.5 text-xs font-bold text-slate-100 shadow-xl sm:text-sm">
        <Hand className="h-4 w-4 text-emerald-400" aria-hidden="true" />
        Ketuk untuk menggeser &amp; memperbesar peta
      </span>
    </button>
  );
}
