import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { usePreferences } from '../context/PreferencesContext';
import { EASE_PRIMARY, MOTION_DURATION } from '../lib/motion';

interface LangCrossfadeProps {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'span';
}

/**
 * Provides a clean 300ms opacity crossfade when switching between FR and EN
 * without triggering an entrance flicker on initial mount or unmounting sibling 3D canvases.
 */
export function LangCrossfade({
  children,
  className,
  as = 'div',
}: LangCrossfadeProps) {
  const { langVersion } = usePreferences();
  const prefersReducedMotion = useReducedMotion();

  const Component = as === 'span' ? motion.span : motion.div;

  if (langVersion === 0) {
    return as === 'span' ? (
      <span className={className}>{children}</span>
    ) : (
      <div className={className}>{children}</div>
    );
  }

  return (
    <Component
      key={langVersion}
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: MOTION_DURATION.ui, ease: EASE_PRIMARY }}
      className={className}
    >
      {children}
    </Component>
  );
}
