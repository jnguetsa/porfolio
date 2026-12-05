import { useLayoutEffect, useRef, useState } from 'react';
import { LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { Flip, gsap, prefersReducedMotion as isReducedMotionNow, ScrollTrigger } from '../lib/gsapSetup';
import { usePreferences } from '../context/PreferencesContext';
import { getPortfolioData } from '../data/portfolio';
import { EASE_PRIMARY } from '../lib/motion';
import { LangCrossfade } from './LangCrossfade';
import { TechIcon } from './TechIcon';

export function SkillsSection() {
  const [selectedDomain, setSelectedDomain] = useState<string>('all');
  const prefersReducedMotion = useReducedMotion();
  const { lang } = usePreferences();
  const sectionData = getPortfolioData(lang).skillsSection;
  const domains = sectionData.domains;

  const matrixRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<{ state: Flip.FlipState; height: number } | null>(null);

  // Same language as the projects filter: snapshot, re-render, then glide.
  const selectDomain = (id: string) => {
    if (id === selectedDomain) return;
    const matrix = matrixRef.current;
    if (matrix && !isReducedMotionNow()) {
      flipRef.current = {
        state: Flip.getState(matrix.querySelectorAll('[data-skill-row]')),
        height: matrix.offsetHeight,
      };
    }
    setSelectedDomain(id);
  };

  useLayoutEffect(() => {
    const pending = flipRef.current;
    const matrix = matrixRef.current;
    if (!pending || !matrix) return;
    flipRef.current = null;
    gsap.fromTo(
      matrix,
      { height: pending.height, overflow: 'hidden' },
      {
        height: matrix.offsetHeight,
        duration: 0.7,
        ease: 'power3.inOut',
        clearProps: 'height,overflow',
        onComplete: () => ScrollTrigger.refresh(),
      }
    );
    Flip.from(pending.state, {
      duration: 0.7,
      ease: 'power3.inOut',
      scale: false,
      simple: true,
      onEnter: (rows) =>
        gsap.fromTo(
          rows,
          { autoAlpha: 0, y: 24 },
          { autoAlpha: 1, y: 0, duration: 0.6, delay: 0.2, stagger: 0.06, clearProps: 'transform' }
        ),
    });
  }, [selectedDomain]);

  const visibleDomains =
    selectedDomain === 'all'
      ? domains
      : domains.filter((domain) => domain.id === selectedDomain);

  return (
    <section
      id="competences"
      className="border-b border-zinc-200/80 py-20 dark:border-zinc-800/80 md:py-24"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div
          className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <LangCrossfade className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-blue-600 dark:text-blue-400">
              {sectionData.kicker}
            </p>
            <h2 data-gsap="title" className="font-display mt-2 text-balance text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
              {sectionData.title}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">
              {sectionData.subtitle}
            </p>
          </LangCrossfade>

          <LayoutGroup id="skills-filter-tabs">
            <div
              role="tablist"
              aria-label={sectionData.title}
              className="flex flex-wrap items-center gap-1 self-start rounded-xl border border-zinc-200 bg-white p-1.5 dark:border-zinc-800/90 dark:bg-[#0A0A0D] lg:self-auto"
            >
              <motion.button
                type="button"
                role="tab"
                aria-selected={selectedDomain === 'all'}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                onClick={() => selectDomain('all')}
                className={`relative shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  selectedDomain === 'all'
                    ? 'text-white'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {selectedDomain === 'all' && (
                  <motion.span
                    layoutId="skills-filter-active"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.15 }
                        : { duration: 0.25, ease: EASE_PRIMARY }
                    }
                    className="absolute inset-0 rounded-lg bg-blue-600"
                    aria-hidden="true"
                  />
                )}
                <LangCrossfade as="span" className="relative z-10">
                  {sectionData.allTab}
                </LangCrossfade>
              </motion.button>
              {domains.map((domain) => {
                const isActive = selectedDomain === domain.id;
                return (
                  <motion.button
                    key={domain.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                    onClick={() => selectDomain(domain.id)}
                    className={`relative shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      isActive
                        ? 'text-white'
                        : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="skills-filter-active"
                        transition={
                          prefersReducedMotion
                            ? { duration: 0.15 }
                            : { duration: 0.25, ease: EASE_PRIMARY }
                        }
                        className="absolute inset-0 rounded-lg bg-blue-600"
                        aria-hidden="true"
                      />
                    )}
                    <LangCrossfade as="span" className="relative z-10">
                      {domain.title}
                    </LangCrossfade>
                  </motion.button>
                );
              })}
            </div>
          </LayoutGroup>
        </div>

        {/* Clean Hairline-Divided Engineering Matrix with Technology Icons */}
        <div
          ref={matrixRef}
          className="mt-10 divide-y divide-zinc-200/80 rounded-2xl border border-zinc-200/90 bg-white dark:divide-zinc-800/80 dark:border-zinc-800/80 dark:bg-[#09090C]"
        >
            {visibleDomains.map((domain) => (
              <div
                key={domain.id}
                data-skill-row
                data-flip-id={`skill-${domain.id}`}
                data-gsap="reveal"
                className="grid grid-cols-1 gap-6 p-6 md:grid-cols-12 md:items-start md:p-8"
              >
                <LangCrossfade className="md:col-span-5">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs tabular-nums text-zinc-400 dark:text-zinc-500">
                      {domain.index}.
                    </span>
                    <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                      {domain.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {domain.focus}
                  </p>
                </LangCrossfade>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:col-span-7 lg:grid-cols-3">
                  {domain.tools.map((tool) => (
                    <div
                      key={tool.name}
                      className="group flex items-start gap-3 border-b border-zinc-200/70 pb-3 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 dark:border-zinc-800/60 sm:border-b-0 sm:pb-0"
                    >
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 transition-colors duration-150 group-hover:border-blue-500/40 group-hover:bg-blue-50/50 dark:border-zinc-800/90 dark:bg-[#0D0D12] dark:group-hover:bg-[#11131B]">
                        <TechIcon name={tool.name} className="h-4 w-4" />
                      </div>
                      <LangCrossfade className="min-w-0">
                        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          {tool.name}
                        </p>
                        {tool.note && (
                          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                            {tool.note}
                          </p>
                        )}
                      </LangCrossfade>
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </div>
      </div>
    </section>
  );
}
