import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsapSetup';

const INTRO_SEEN_KEY = 'jn-intro-seen';

function hasSeenIntro(): boolean {
  try {
    return window.sessionStorage.getItem(INTRO_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function markIntroSeen(): void {
  try {
    window.sessionStorage.setItem(INTRO_SEEN_KEY, '1');
  } catch {
    /* storage unavailable (private mode): the intro simply plays again next time */
  }
}

interface IntroLoaderProps {
  onFinish?: () => void;
}

/**
 * Initials draw themselves (DrawSVG), then the overlay lifts away and the hero
 * takes over. Plays once per session, never with reduced motion, and can be
 * skipped with Escape / Enter / Space or a click.
 */
export function IntroLoader({ onFinish }: IntroLoaderProps) {
  const [visible, setVisible] = useState(() => !prefersReducedMotion() && !hasSeenIntro());
  const rootRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const exitingRef = useRef(false);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  const runExit = useCallback((fast: boolean) => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    markIntroSeen();
    timelineRef.current?.kill();
    // The hero starts as soon as the overlay begins to lift.
    onFinishRef.current?.();
    if (!rootRef.current) {
      setVisible(false);
      return;
    }
    gsap.to(rootRef.current, {
      clipPath: 'inset(0% 0% 100% 0%)',
      duration: fast ? 0.35 : 0.7,
      ease: 'power3.inOut',
      onComplete: () => setVisible(false),
    });
  }, []);

  // Nothing to show (reduced motion, or already seen this session).
  useEffect(() => {
    if (!visible && !exitingRef.current) {
      exitingRef.current = true;
      onFinishRef.current?.();
    }
  }, [visible]);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const paths = root.querySelectorAll('[data-intro="stroke"]');
      const dot = root.querySelector('[data-intro="dot"]');

      gsap.set(root, { clipPath: 'inset(0% 0% 0% 0%)' });
      const tl = gsap.timeline();
      tl.fromTo(
        paths,
        { drawSVG: '0%' },
        { drawSVG: '100%', duration: 0.7, ease: 'power2.inOut', stagger: 0.14 }
      )
        .fromTo(
          dot,
          { scale: 0, transformOrigin: '50% 50%' },
          { scale: 1, duration: 0.3, ease: 'power3.out' },
          '-=0.2'
        )
        .add(() => runExit(false), '+=0.12');
      timelineRef.current = tl;
    },
    { scope: rootRef, dependencies: [visible] }
  );

  useEffect(() => {
    if (!visible) return;
    const handleSkip = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') runExit(true);
    };
    window.addEventListener('keydown', handleSkip);
    return () => window.removeEventListener('keydown', handleSkip);
  }, [visible, runExit]);

  if (!visible) return null;

  return (
    <div
      ref={rootRef}
      onClick={() => runExit(true)}
      role="presentation"
      className="fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-[#F8F9FB] dark:bg-[#050505]"
    >
      <svg
        width="88"
        height="52"
        viewBox="0 0 88 52"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="text-zinc-950 dark:text-white"
      >
        <path
          data-intro="stroke"
          d="M28 10 V32 C28 38.6 23.4 42 17.5 42 C12.4 42 9 39.2 8 35"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          data-intro="stroke"
          d="M44 42 V10 L70 42 V10"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle data-intro="dot" cx="79" cy="39.5" r="2.6" fill="#2563EB" />
      </svg>
    </div>
  );
}
