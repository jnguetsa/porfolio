import { useEffect, useRef } from 'react';
import { usePreferences } from '../context/PreferencesContext';
import { gsap, ScrollTrigger, SplitText, useGSAP } from '../lib/gsapSetup';

interface GsapMotionProps {
  /** Becomes true when the intro overlay starts lifting. */
  introReady: boolean;
}

/**
 * Page-level choreography, driven entirely by data-gsap attributes.
 * Restraint is the point: one orchestrated moment (the hero), then only
 * headings, images and hairline rules move. Body text never animates.
 *
 *   data-gsap="hero-line"   masked line of the hero name (split into chars)
 *   data-gsap="hero-media"  hero portrait frame (clip-path reveal)
 *   data-gsap="hero-img"    hero portrait image (settle + parallax)
 *   data-gsap="fade"        hero supporting content (single grouped fade)
 *   data-gsap="title"       section heading (SplitText line reveal + kicker slide)
 *   data-gsap="media"       image frame (clip-path reveal)
 *   data-gsap="parallax"    wrapper inside a media frame (scrubbed drift)
 *   data-gsap="rule"        hairline that draws itself
 *   data-gsap="hero-copy"   hero text column (scrubbed drift + dim on scroll-out)
 *   data-gsap="hero-metric" hero key-figure cell (staggered rise)
 *   data-gsap="count"       number that counts up once
 *   data-gsap="reveal"      card (batched staggered rise)
 *   data-gsap="progress"    scroll progress hairline
 */
export function GsapMotion({ introReady }: GsapMotionProps) {
  const { lang } = usePreferences();
  const introReadyRef = useRef(introReady);
  const heroTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const heroDoneRef = useRef(false);
  const hasRunRef = useRef(false);

  introReadyRef.current = introReady;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          motion: '(prefers-reduced-motion: no-preference)',
          fine: '(hover: hover) and (pointer: fine)',
        },
        (context) => {
          const { motion, fine } = context.conditions as { motion: boolean; fine: boolean };
          // Reduced motion: leave every element in its final, visible state.
          if (!motion) return;

          const $ = <T extends Element>(selector: string) =>
            gsap.utils.toArray<T>(document.querySelectorAll(selector));

          // On a re-run (language switch) only what the reader has not reached yet
          // gets an entrance again; what is already on screen just crossfades.
          const isRerun = hasRunRef.current;
          hasRunRef.current = true;
          const shouldEnter = (el: Element) =>
            !isRerun || el.getBoundingClientRect().top > window.innerHeight;

          /* ---------- Hero: the one signature moment ---------- */
          const counters = $<HTMLElement>('[data-gsap="count"]');
          const countUp = (el: HTMLElement) => {
            const target = Number(el.dataset.target ?? 0);
            const pad = Number(el.dataset.pad ?? 0);
            const prefix = el.dataset.prefix ?? '';
            const suffix = el.dataset.suffix ?? '';
            const state = { value: 0 };
            const render = () => {
              const n = String(Math.round(state.value));
              el.textContent = prefix + (pad > 0 ? n.padStart(pad, '0') : n) + suffix;
            };
            render();
            return gsap.to(state, { value: target, duration: 1.6, ease: 'power3.out', onUpdate: render });
          };

          if (!heroDoneRef.current) {
            const lines = $<HTMLElement>('[data-gsap="hero-line"]');
            const media = $('[data-gsap="hero-media"]');
            const heroImg = $('[data-gsap="hero-img"]');
            const fades = $('[data-gsap="fade"]');
            const metrics = $('[data-gsap="hero-metric"]');

            // Characters rise out of each line's mask with a slight tilt that settles:
            // more presence than a block slide, still one gesture.
            const chars = lines.flatMap(
              (line) => SplitText.create(line, { type: 'words,chars', charsClass: 'hero-char' }).chars
            );

            // from() instead of set() + to(): reverting a from() (language switch)
            // restores the untouched element, never the hidden start state.
            const tl = gsap.timeline({
              paused: true,
              onComplete: () => {
                heroDoneRef.current = true;
              },
            });
            tl.from(chars, { yPercent: 115, rotate: 7, transformOrigin: '0% 100%', duration: 1.15, ease: 'expo.out', stagger: 0.022 }, 0)
              .fromTo(media, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut' }, 0.05)
              .fromTo(heroImg, { scale: 1.12, transformOrigin: '50% 0%' }, { scale: 1, duration: 1.6, ease: 'expo.out' }, 0.05)
              .from(fades, { autoAlpha: 0, y: 14, duration: 0.9, stagger: 0.07, ease: 'power3.out' }, 0.55)
              .from(metrics, { autoAlpha: 0, y: 24, duration: 0.9, stagger: 0.08, ease: 'power3.out' }, 0.8);

            // Figures already on screen count as part of the entrance; the others wait for scroll.
            counters.forEach((el) => {
              if (el.getBoundingClientRect().top < window.innerHeight) {
                tl.add(countUp(el), 0.9);
              } else {
                ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => countUp(el) });
              }
            });

            heroTimelineRef.current = tl;
            if (introReadyRef.current) tl.play();
          }

          if (fine) {
            const heroImg = $('[data-gsap="hero-img"]');
            if (heroImg.length) {
              gsap.fromTo(
                heroImg,
                { scale: 1, transformOrigin: '50% 0%' },
                {
                  scale: 1.06,
                  ease: 'none',
                  immediateRender: false,
                  scrollTrigger: { trigger: '#profil', start: 'top top', end: 'bottom top', scrub: true },
                }
              );
            }
            // As the hero leaves, the copy drifts up a little slower than the page and dims:
            // depth without hijacking the scroll.
            const copy = $('[data-gsap="hero-copy"]');
            if (copy.length) {
              gsap.to(copy, {
                yPercent: -12,
                opacity: 0.25,
                ease: 'none',
                scrollTrigger: { trigger: '#profil', start: 'top top', end: 'bottom top', scrub: 0.4 },
              });
            }
          }

          /* ---------- Section titles: masked line reveal ---------- */
          $<HTMLElement>('[data-gsap="title"]').filter(shouldEnter).forEach((el) => {
            SplitText.create(el, {
              type: 'lines',
              mask: 'lines',
              autoSplit: true,
              onSplit(self) {
                // Room for descenders inside the clipping mask.
                self.masks.forEach((m) => {
                  (m as HTMLElement).style.paddingBottom = '0.14em';
                  (m as HTMLElement).style.marginBottom = '-0.14em';
                });
                const tl = gsap.timeline({
                  scrollTrigger: { trigger: el, start: 'top 88%', once: true },
                });
                tl.from(self.lines, { yPercent: 110, rotate: 2, transformOrigin: '0% 100%', duration: 1.1, ease: 'expo.out', stagger: 0.1 }, 0);
                // The small kicker above the heading slides in just ahead of it.
                const kicker = el.previousElementSibling;
                if (kicker instanceof HTMLParagraphElement) {
                  tl.from(kicker, { autoAlpha: 0, x: -16, duration: 0.8, ease: 'power3.out' }, 0);
                }
                return tl;
              },
            });
          });

          /* ---------- Hairlines draw themselves ---------- */
          $<HTMLElement>('[data-gsap="rule"]').filter(shouldEnter).forEach((el) => {
            gsap.from(el, {
              scaleX: 0,
              transformOrigin: 'left center',
              duration: 1.2,
              ease: 'power3.inOut',
              scrollTrigger: { trigger: el, start: 'top 92%', once: true },
            });
          });

          /* ---------- Image frames: reveal, then a slow drift ---------- */
          $<HTMLElement>('[data-gsap="media"]').forEach((frame) => {
            const drift = frame.querySelector<HTMLElement>('[data-gsap="parallax"]');
            if (shouldEnter(frame)) gsap.from(frame, {
              clipPath: 'inset(0% 0% 100% 0%)',
              duration: 1.1,
              ease: 'power3.inOut',
              scrollTrigger: { trigger: frame, start: 'top 88%', once: true },
            });
            if (drift) {
              gsap.set(drift, { scale: 1.12 });
              if (fine) {
                gsap.fromTo(
                  drift,
                  { yPercent: -5 },
                  {
                    yPercent: 5,
                    ease: 'none',
                    scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
                  }
                );
              }
            }
          });

          /* ---------- Cards: batched rise, staggered per row ---------- */
          const reveals = $<HTMLElement>('[data-gsap="reveal"]').filter(shouldEnter);
          if (reveals.length) {
            // Hidden through CSS while pending, so a revert can never strand a card invisible.
            reveals.forEach((el) => el.setAttribute('data-reveal-pending', ''));
            ScrollTrigger.batch(reveals, {
              start: 'top 90%',
              once: true,
              onEnter: (batch) => {
                batch.forEach((el) => el.removeAttribute('data-reveal-pending'));
                gsap.fromTo(
                  batch,
                  { autoAlpha: 0, y: 48 },
                  {
                    autoAlpha: 1,
                    y: 0,
                    duration: 1,
                    ease: 'power3.out',
                    stagger: 0.1,
                    overwrite: true,
                    // Hand the transform back to CSS hover and to Flip once settled.
                    clearProps: 'transform',
                  }
                );
              },
            });
          }

          /* ---------- Scroll progress hairline ---------- */
          const progress = $('[data-gsap="progress"]');
          if (progress.length) {
            gsap.fromTo(
              progress,
              { scaleX: 0 },
              {
                scaleX: 1,
                ease: 'none',
                scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
              }
            );
          }

          return () => {
            reveals.forEach((el) => el.removeAttribute('data-reveal-pending'));
            counters.forEach((el) => {
              el.textContent = el.dataset.final ?? el.textContent;
            });
          };
        }
      );

      // Web fonts change line breaks: measure again once they are in.
      document.fonts?.ready.then(() => ScrollTrigger.refresh());

      return () => mm.revert();
    },
    { dependencies: [lang], revertOnUpdate: true }
  );

  useEffect(() => {
    if (introReady) heroTimelineRef.current?.play();
  }, [introReady]);

  return null;
}
