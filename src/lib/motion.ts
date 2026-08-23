'use client';

import { useReducedMotion, Variants } from 'framer-motion';
import { useEffect, useState } from 'react';

/**
 * Custom hook to detect mobile screen width (< 768px)
 * for conditional low-overhead animations.
 */
export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile, { passive: true });
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return isMobile;
}

/**
 * Mobile-Optimized Animation Variants
 * Uses GPU-accelerated transforms (opacity & translate) to prevent layout shifts.
 */
export const fadeUpVariant: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
    willChange: 'transform, opacity',
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 150,
      damping: 20,
    },
  },
};

export const staggerContainerVariant: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

export const scaleRevealVariant: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { type: 'spring', stiffness: 200, damping: 25 },
  },
};
