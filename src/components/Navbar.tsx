import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Download, Menu, Moon, Sun, X } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { getPortfolioData, PROFILE_STATIC } from '../data/portfolio';
import { downloadPortfolioCvPdf } from '../lib/cvPdf';
import { Flip, prefersReducedMotion as isReducedMotionNow } from '../lib/gsapSetup';
import { LangCrossfade } from './LangCrossfade';
import { MagneticAnchor } from './MagneticButton';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState('#profil');
  const { theme, toggleTheme, lang, setLang } = usePreferences();
  const data = getPortfolioData(lang);
  const prefersReducedMotion = useReducedMotion();

  const navRef = useRef<HTMLElement>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);
  const activeRef = useRef(activeHref);
  activeRef.current = activeHref;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Remember where the underline is, then let Flip slide it to the new link.
  const selectLink = useCallback((href: string) => {
    if (href === activeRef.current) return;
    if (!isReducedMotionNow() && navRef.current) {
      flipStateRef.current = Flip.getState(
        navRef.current.querySelectorAll('[data-flip-id="nav-underline"]')
      );
    }
    setActiveHref(href);
  }, []);

  useLayoutEffect(() => {
    const state = flipStateRef.current;
    if (!state) return;
    flipStateRef.current = null;
    Flip.from(state, { duration: 0.5, ease: 'power3.inOut' });
  }, [activeHref]);

  useEffect(() => {
    const sectionIds = ['profil', 'architecture-3d', 'projets', 'competences', 'parcours'];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // Pick the intersecting section closest to top viewport band
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top));
        if (visible.length > 0 && visible[0].target.id) {
          selectLink(`#${visible[0].target.id}`);
        }
      },
      {
        rootMargin: '-28% 0px -55% 0px',
        threshold: [0, 0.15, 0.4],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        scrolled
          ? 'border-zinc-200/90 bg-[#F8F9FB]/92 shadow-[0_6px_24px_-12px_rgba(15,23,42,0.12)] backdrop-blur-lg dark:border-zinc-800/90 dark:bg-[#050505]/92 dark:shadow-[0_10px_30px_-14px_rgba(0,0,0,0.85)]'
          : 'border-zinc-200/70 bg-[#F8F9FB]/80 backdrop-blur-sm dark:border-zinc-800/70 dark:bg-[#050505]/80'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#profil"
          onClick={() => selectLink('#profil')}
          className="font-display shrink-0 whitespace-nowrap text-lg font-semibold tracking-tight text-zinc-900 transition-colors duration-200 hover:text-blue-600 dark:text-zinc-100 dark:hover:text-white"
        >
          {PROFILE_STATIC.shortName}
        </a>

        {/* Zone 2: 5 concise single-line navigation links with sliding active underline */}
                  <nav ref={navRef} aria-label="Navigation principale" className="hidden items-center gap-7 md:flex">
            {data.nav.links.map((link) => {
              const isActive = activeHref === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => selectLink(link.href)}
                  className={`group relative shrink-0 whitespace-nowrap py-1.5 text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? 'text-zinc-950 dark:text-white'
                      : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  <LangCrossfade as="span">{link.label}</LangCrossfade>
                  {isActive && (
                    <span data-flip-id="nav-underline" aria-hidden="true" className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-blue-600 dark:bg-blue-500" />
                  )}
                </a>
              );
            })}
          </nav>

        {/* Zone 3: CV Download + Primary Magnetic CTA + Mobile Drawer Trigger */}
        <div className="flex shrink-0 items-center gap-2.5">
          <motion.button
            type="button"
            whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
            onClick={() => downloadPortfolioCvPdf(lang)}
            className="hidden shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition-colors duration-150 hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-[#0D0D10] dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:text-white sm:inline-flex"
          >
            <Download className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <LangCrossfade as="span">{data.nav.downloadCv}</LangCrossfade>
          </motion.button>

          <MagneticAnchor
            href="#contact"
            className="hidden shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-blue-500 sm:inline-flex"
          >
            <LangCrossfade as="span">{data.nav.cta}</LangCrossfade>
          </MagneticAnchor>

          <motion.button
            type="button"
            whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? data.nav.closeMenu : data.nav.openMenu}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition-colors duration-200 hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-white md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </motion.button>
        </div>
      </div>

      {/* Scroll-driven 2px top progress hairline (transform-only 60fps) */}
      <div
        data-gsap="progress"
        aria-hidden="true"
        style={{ transform: 'scaleX(0)', transformOrigin: '0% 50%' }}
        className="h-[2px] w-full bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400 will-change-transform"
      />

      {mobileOpen && (
        <div className="border-t border-zinc-200 bg-[#F8F9FB] px-6 py-4 dark:border-zinc-800/80 dark:bg-[#050505] md:hidden">
          <nav aria-label="Navigation mobile" className="flex flex-col gap-3">
            {data.nav.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => {
                  selectLink(link.href);
                  setMobileOpen(false);
                }}
                className={`py-2 text-sm font-medium transition-colors ${
                  activeHref === link.href
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white'
                }`}
              >
                {link.label}
              </a>
            ))}

            <div className="mt-2 flex items-center justify-between gap-3 border-t border-zinc-200 pt-3 dark:border-zinc-800/80">
              <div
                role="group"
                aria-label={data.preferences.langAria}
                className="inline-flex items-center rounded-lg border border-zinc-200 bg-white p-0.5 dark:border-zinc-800 dark:bg-[#0D0D10]"
              >
                <button
                  type="button"
                  onClick={() => setLang('fr')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    lang === 'fr'
                      ? 'bg-blue-600 text-white'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                  }`}
                >
                  FR
                </button>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    lang === 'en'
                      ? 'bg-blue-600 text-white'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                  }`}
                >
                  EN
                </button>
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={data.preferences.themeAria}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-[#0D0D10] dark:text-zinc-200"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                    <span>{data.preferences.lightLabel}</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                    <span>{data.preferences.darkLabel}</span>
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                downloadPortfolioCvPdf(lang);
                setMobileOpen(false);
              }}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-[#0D0D10] dark:text-zinc-200"
            >
              <Download className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <span>{data.hero.downloadCv}</span>
            </button>

            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-transform duration-150 hover:bg-blue-500 active:scale-[0.97]"
            >
              {data.nav.cta}
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
