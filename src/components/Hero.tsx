import { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowDownRight, ArrowUpRight, Download, Moon, Sun, Terminal } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { getPortfolioData, PROFILE_STATIC } from '../data/portfolio';
import { downloadPortfolioCvPdf } from '../lib/cvPdf';
import { EASE_PRIMARY } from '../lib/motion';
import { LangCrossfade } from './LangCrossfade';
import { MagneticAnchor } from './MagneticButton';
import { SocialIcon } from './TechIcon';

function parseMetricDisplay(raw: string): {
  prefix: string;
  target: number;
  suffix: string;
  padZero: number;
} {
  const match = raw.match(/^([^\d]*)(\d+)(.*)$/);
  if (!match) {
    return { prefix: '', target: 0, suffix: raw, padZero: 0 };
  }
  const digits = match[2];
  return {
    prefix: match[1],
    target: Number(digits),
    suffix: match[3],
    padZero: digits.startsWith('0') && digits.length > 1 ? digits.length : 0,
  };
}

function StatValue({ value }: { value: string }) {
  const parsed = parseMetricDisplay(value);
  const digits =
    parsed.padZero > 0 ? String(parsed.target).padStart(parsed.padZero, '0') : String(parsed.target);
  const finalText = `${parsed.prefix}${digits}${parsed.suffix}`;
  // Only plain numbers count up ("250+", "04"); labels such as "ING4" stay still.
  const countable = parsed.prefix === '' && parsed.target > 0;
  const countProps = countable
    ? {
        'data-gsap': 'count',
        'data-target': String(parsed.target),
        'data-pad': String(parsed.padZero),
        'data-prefix': parsed.prefix,
        'data-suffix': parsed.suffix,
        'data-final': finalText,
      }
    : {};

  return (
    <div
      {...countProps}
      className="font-mono text-2xl font-medium tracking-tight text-zinc-950 tabular-nums dark:text-white sm:text-3xl"
    >
      {finalText}
    </div>
  );
}

export function Hero() {
  const [imgError, setImgError] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { theme, toggleTheme, lang, setLang } = usePreferences();
  const data = getPortfolioData(lang);

  const nameLines = ['Junior Noumedem', 'Nguetsa'];

  return (
    <section
      ref={sectionRef}
      id="profil"
      className="border-b border-zinc-200/80 dark:border-zinc-800/80"
    >
      <div className="mx-auto max-w-6xl px-6 pt-8 pb-12 md:pt-12 md:pb-16">
        {/* Step 0: Hero Toolbar (Location badge + Language / Theme Controls) */}
        <div data-gsap="fade"
          className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200/80 pb-4 dark:border-zinc-800/80"
        >
          <LangCrossfade as="span">
            <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
              {data.hero.roleKicker}
            </p>
          </LangCrossfade>

          <div className="flex items-center gap-2.5">
            {/* Language Switcher */}
            <div
              role="group"
              aria-label={data.preferences.langAria}
              className="inline-flex items-center rounded-lg border border-zinc-200 bg-white p-0.5 dark:border-zinc-800 dark:bg-[#0D0D10]"
            >
              <motion.button
                type="button"
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                onClick={() => setLang('fr')}
                aria-pressed={lang === 'fr'}
                className={`shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold transition-colors duration-200 ${
                  lang === 'fr'
                    ? 'bg-blue-600 text-white'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                FR
              </motion.button>
              <motion.button
                type="button"
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
                className={`shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold transition-colors duration-200 ${
                  lang === 'en'
                    ? 'bg-blue-600 text-white'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                EN
              </motion.button>
            </div>

            {/* Light / Dark Mode Switch */}
            <motion.button
              type="button"
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              onClick={toggleTheme}
              aria-label={data.preferences.themeAria}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors duration-200 hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-[#0D0D10] dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:text-white"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                  <LangCrossfade as="span">{data.preferences.lightLabel}</LangCrossfade>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                  <LangCrossfade as="span">{data.preferences.darkLabel}</LangCrossfade>
                </>
              )}
            </motion.button>
          </div>
        </div>

        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Editorial Typographic Hierarchy */}
          <div data-gsap="hero-copy" className="flex flex-col justify-between lg:col-span-7">
            <div>
              {/* Step 1: Title line-by-line masked slide-up */}
              <h1
                aria-label={PROFILE_STATIC.fullName}
                className="font-display text-balance text-4xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]"
              >
                {nameLines.map((line) => (
                  <span key={line} className="block overflow-hidden pb-0.5" aria-hidden="true">
                    <span data-gsap="hero-line" className="block">
                      {line}
                    </span>
                  </span>
                ))}
              </h1>

              {/* Step 2: Subtitle */}
              <div data-gsap="fade" >
                <LangCrossfade>
                  <p className="font-display mt-3 text-balance text-xl font-medium text-zinc-700 dark:text-zinc-300 sm:text-2xl">
                    {data.hero.headline}
                  </p>
                </LangCrossfade>
              </div>

              {/* Step 3: Paragraph */}
              <div data-gsap="fade" >
                <LangCrossfade>
                  <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-base">
                    {data.hero.summary}
                  </p>
                </LangCrossfade>
              </div>
            </div>

            {/* Step 4: Action Buttons + Socials */}
            <div className="mt-8 flex flex-col gap-6 pt-4">
              <div data-gsap="fade"  className="flex flex-wrap items-center gap-4">
                <motion.a
                  href="#projets"
                  whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                  transition={{ duration: 0.18, ease: EASE_PRIMARY }}
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-500"
                >
                  <LangCrossfade as="span">{data.hero.ctaPrimary}</LangCrossfade>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </motion.a>

                <MagneticAnchor
                  href="#contact"
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-zinc-200 bg-white px-5 py-3 text-sm font-medium text-zinc-800 transition-colors duration-150 hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 dark:border-zinc-800 dark:bg-[#0D0D10] dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-white"
                >
                  <LangCrossfade as="span">{data.hero.ctaSecondary}</LangCrossfade>
                </MagneticAnchor>

                <motion.button
                  type="button"
                  onClick={() => downloadPortfolioCvPdf(lang)}
                  whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                  transition={{ duration: 0.18, ease: EASE_PRIMARY }}
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-zinc-200 bg-white px-4 py-3 text-sm font-medium text-zinc-800 transition-colors duration-150 hover:border-blue-500/50 hover:bg-blue-50/50 hover:text-blue-700 dark:border-zinc-800 dark:bg-[#0D0D10] dark:text-zinc-200 dark:hover:border-blue-500/50 dark:hover:bg-blue-950/30 dark:hover:text-blue-300"
                >
                  <Download className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <LangCrossfade as="span">{data.hero.downloadCv}</LangCrossfade>
                </motion.button>
              </div>

              <div data-gsap="fade"
                className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-zinc-600 dark:text-zinc-400"
              >
                <a
                  href={PROFILE_STATIC.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-zinc-950 dark:hover:text-white"
                >
                  <SocialIcon
                    network="github"
                    className="h-3.5 w-3.5 text-zinc-800 dark:text-zinc-300"
                  />
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" aria-hidden="true" />
                </a>
                <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">·</span>
                <a
                  href={PROFILE_STATIC.socials.gitlab}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-zinc-950 dark:hover:text-white"
                >
                  <SocialIcon network="gitlab" className="h-3.5 w-3.5" />
                  <span>GitLab</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" aria-hidden="true" />
                </a>
                <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">·</span>
                <a
                  href={PROFILE_STATIC.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-zinc-950 dark:hover:text-white"
                >
                  <SocialIcon network="linkedin" className="h-3.5 w-3.5 text-[#0A66C2]" />
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" aria-hidden="true" />
                </a>
                <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">·</span>
                <LangCrossfade as="span">{data.hero.seekingTag}</LangCrossfade>
              </div>
            </div>
          </div>

          {/* Right Column: Portrait Visual (fixed natural aspect ratio, top-anchored) */}
          <div className="lg:col-span-5">
            <div data-gsap="hero-media"
              className="relative mx-auto aspect-[1166/1349] w-full max-w-[440px] overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-[#0D0D10] lg:max-w-none"
            >
              {!imgError ? (
                <img data-gsap="hero-img"
                  src={PROFILE_STATIC.heroImage}
                  alt={data.hero.heroImageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full origin-top object-cover object-top will-change-transform"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-zinc-200 to-zinc-100 p-6 text-center dark:from-zinc-900 dark:to-[#050505]">
                  <Terminal className="h-8 w-8 text-blue-600 dark:text-blue-500" aria-hidden="true" />
                  <p className="font-display text-base font-medium text-zinc-900 dark:text-zinc-200">
                    {PROFILE_STATIC.fullName}
                  </p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">Backend · IA · DevOps</p>
                </div>
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent"
              />

              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="text-xs font-medium text-white">
                  {PROFILE_STATIC.fullName}
                </p>
                <p className="mt-0.5 text-xs text-zinc-200">
                  NestJS · Spring Boot · PostgreSQL / pgvector · Docker
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Key Metrics Strip with One-Shot Animated Counters */}
        <div className="mt-12 grid grid-cols-2 divide-y divide-zinc-200/80 rounded-2xl border border-zinc-200/90 bg-white dark:divide-zinc-800/80 dark:border-zinc-800/80 dark:bg-[#0A0A0D] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {data.hero.metrics.map((metric) => (
            <div
              key={metric.value}
              data-gsap="hero-metric"
              className="p-5 transition-colors duration-200 hover:bg-zinc-50 dark:hover:bg-[#0E0E13] sm:p-6"
            >
              <StatValue value={metric.value} />
              <LangCrossfade>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {metric.label}
                </p>
              </LangCrossfade>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
