import { useRef, type PointerEvent, type ReactNode } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { EASE_PRIMARY, useIsTouchDevice } from '../lib/motion';

interface MagneticAnchorProps {
  href: string;
  className?: string;
  children: ReactNode;
  maxOffset?: number;
  ariaLabel?: string;
}

/**
 * Interactive anchor with subtle cursor magnetic attraction (<= 8px) and tactile 0.97 press scale.
 * Automatically disables magnetic pull on touchscreens and when reduced motion is enabled.
 */
export function MagneticAnchor({
  href,
  className = '',
  children,
  maxOffset = 8,
  ariaLabel,
}: MagneticAnchorProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const isTouch = useIsTouchDevice();
  const prefersReducedMotion = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const springConfig = { stiffness: 320, damping: 24, mass: 0.45 };
  const x = useSpring(rawX, springConfig);
  const y = useSpring(rawY, springConfig);

  const magneticDisabled = isTouch || Boolean(prefersReducedMotion);

  const handlePointerMove = (event: PointerEvent<HTMLAnchorElement>) => {
    if (magneticDisabled || event.pointerType !== 'mouse' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    const clampedX = Math.max(-1, Math.min(1, relX)) * maxOffset;
    const clampedY = Math.max(-1, Math.min(1, relY)) * maxOffset;
    rawX.set(clampedX);
    rawY.set(clampedY);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.a
      ref={ref}
      href={href}
      aria-label={ariaLabel}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={magneticDisabled ? undefined : { x, y }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.15, ease: EASE_PRIMARY }}
      className={className}
    >
      {children}
    </motion.a>
  );
}
