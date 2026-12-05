import { useRef } from 'react';
import { usePreferences } from '../context/PreferencesContext';
import { getPortfolioData } from '../data/portfolio';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsapSetup';
import { LangCrossfade } from './LangCrossfade';
import { TechIcon } from './TechIcon';

/** Seconds for one full loop at rest. */
const BASE_LOOP = 34;

/**
 * Tech strip that loops on its own, then reacts to the reader: scrolling speeds
 * it up and flips its direction, with a faint skew that eases back to rest.
 * Hovering slows it to a stop so a name can be read.
 */
export function MarqueeStrip() {
  const { lang } = usePreferences();
  const items = getPortfolioData(lang).marquee;
  const repeated = [...items, ...items];
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const track = rootRef.current?.querySelector<HTMLElement>('[data-marquee="track"]');
        if (!track) return;

        const setX = gsap.quickSetter(track, 'xPercent');
        const skewTo = gsap.quickTo(track, 'skewX', { duration: 0.6, ease: 'power3.out' });
        const state = { speed: 1, hover: 1 };
        let direction = 1;
        let progress = 0;
        let settleSkew: gsap.core.Tween | null = null;

        const tick = (_time: number, deltaMs: number) => {
          progress = gsap.utils.wrap(0, 1, progress + ((deltaMs / 1000) * state.speed * state.hover * direction) / BASE_LOOP);
          setX(-50 * progress);
        };
        gsap.ticker.add(tick);

        const st = ScrollTrigger.create({
          start: 0,
          end: 'max',
          onUpdate: (self) => {
            const velocity = self.getVelocity();
            direction = self.direction;
            gsap.to(state, {
              speed: gsap.utils.clamp(1, 7, 1 + Math.abs(velocity) / 350),
              duration: 0.25,
              ease: 'power2.out',
              overwrite: true,
              onComplete: () => {
                gsap.to(state, { speed: 1, duration: 1.2, ease: 'power3.out' });
              },
            });
            skewTo(gsap.utils.clamp(-6, 6, -velocity / 300));
            settleSkew?.kill();
            settleSkew = gsap.delayedCall(0.12, () => skewTo(0));
          },
        });

        const root = rootRef.current!;
        const slow = () => gsap.to(state, { hover: 0, duration: 0.6, ease: 'power2.out', overwrite: true });
        const resume = () => gsap.to(state, { hover: 1, duration: 0.8, ease: 'power2.inOut', overwrite: true });
        root.addEventListener('pointerenter', slow);
        root.addEventListener('pointerleave', resume);

        return () => {
          gsap.ticker.remove(tick);
          settleSkew?.kill();
          st.kill();
          root.removeEventListener('pointerenter', slow);
          root.removeEventListener('pointerleave', resume);
          gsap.set(track, { clearProps: 'transform' });
        };
      });
      return () => mm.revert();
    },
    // The track is re-mounted by LangCrossfade when the language changes.
    { scope: rootRef, dependencies: [lang], revertOnUpdate: true }
  );

  return (
    <div
      ref={rootRef}
      aria-label={lang === 'en' ? 'Core technologies' : 'Technologies principales'}
      className="marquee-mask overflow-hidden border-b border-zinc-200/80 bg-white py-3.5 transition-colors duration-300 dark:border-zinc-800/80 dark:bg-[#08080A]"
    >
      <LangCrossfade>
        <div data-marquee="track" className="marquee-track items-center">
          {repeated.map((item, idx) => (
            <div key={`${item}-${idx}`} className="flex items-center gap-8 whitespace-nowrap pr-8">
              <span className="inline-flex items-center gap-2 text-xs font-medium tracking-wide text-zinc-700 dark:text-zinc-300">
                <TechIcon name={item} className="h-3.5 w-3.5 shrink-0" />
                <span>{item}</span>
              </span>
              <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
                ·
              </span>
            </div>
          ))}
        </div>
      </LangCrossfade>
    </div>
  );
}
