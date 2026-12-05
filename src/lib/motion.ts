import { useEffect, useState } from 'react';

/** Single coherent easing curve across the portfolio: fluid, slightly snappy, understated */
export const EASE_PRIMARY = [0.22, 1, 0.36, 1] as const;

export const MOTION_DURATION = {
  micro: 0.2,
  ui: 0.3,
  reveal: 0.58,
  section: 0.65,
} as const;

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.14,
} as const;

/**
 * Detects touch / coarse pointer devices so parallax and magnetic cursor effects
 * stay disabled on mobile and tablet touchscreens.
 */
export function useIsTouchDevice(): boolean {
  const [isTouch, setIsTouch] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(hover: none), (pointer: coarse)').matches;
  });

  useEffect(() => {
    const mq = window.matchMedia('(hover: none), (pointer: coarse)');
    const update = () => setIsTouch(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return isTouch;
}
