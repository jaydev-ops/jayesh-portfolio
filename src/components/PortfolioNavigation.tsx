import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, Menu, X } from 'lucide-react';
import { IDENTITY, type ChapterTheme } from '../data/portfolioData';
import { DecryptedText } from './reactbits/DecryptedText';

export interface PortfolioNavigationProps {
  theme: ChapterTheme;
  route: 'main' | 'experiments' | 'not-found';
  onNavigateRoute: (path: '/' | '/experiments', hash?: string) => void;
}

const FLUID_SPRING = {
  type: 'spring' as const,
  stiffness: 250,
  damping: 30,
  mass: 0.85,
};

export function PortfolioNavigation({
  theme,
  route,
  onNavigateRoute,
}: PortfolioNavigationProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);
  const reducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Lock background scroll & close mobile drawer on Escape
  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  // Morph into a centered floating capsule as soon as we enter the Editorial Showcase (paper) section
  const isFloating = theme === 'paper' && route === 'main';
  const isLight = isFloating;

  const surfaceClass =
    route === 'experiments'
      ? 'bg-[#0b0b0c]/95 md:bg-[#0b0b0c]/85 border-b border-white/10 text-[#f4f4f2]'
      : theme === 'red'
      ? 'bg-[#F32316]/96 md:bg-[#F32316]/82 border-b border-white/20 text-white'
      : theme === 'dark'
      ? 'bg-[#080808]/95 md:bg-[#080808]/85 border-b border-white/10 text-[#f4f4f2]'
      : 'bg-[#F4F2ED]/92 md:bg-[#F4F2ED]/86 border border-black/[0.12] text-[#111111] shadow-[0_14px_38px_rgba(17,17,17,0.11),0_2px_8px_rgba(17,17,17,0.05)]';

  const linkClass = isLight
    ? 'text-[#4A4843] hover:text-[#111111] hover:bg-black/[0.05]'
    : 'text-white/75 hover:text-white hover:bg-white/[0.08]';

  const pillClasses = isLight
    ? 'bg-[#111111] text-[#F4F2ED] hover:bg-black/82'
    : theme === 'red' && route === 'main'
    ? 'bg-white text-[#111111] hover:bg-white/90'
    : 'border border-white/20 bg-white/10 text-white hover:bg-white hover:text-[#080808]';

  const transition = reducedMotion ? { duration: 0.15 } : FLUID_SPRING;

  const jump = (hash: string) => {
    setMobileOpen(false);
    onNavigateRoute('/', hash);
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex flex-col items-center pt-[env(safe-area-inset-top)]">
      {/* Tap-outside backdrop when mobile menu is open */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
            className="pointer-events-auto fixed inset-0 -z-10 bg-black/45 backdrop-blur-[2px] md:hidden"
          />
        )}
      </AnimatePresence>
      {/* Fluidly morphing navbar: Full-width docked bar <-> Centered floating capsule */}
      <motion.div
        layout={isDesktop}
        transition={transition}
        style={{ borderRadius: isFloating ? 9999 : 0 }}
        className={`pointer-events-auto transition-[width,max-width,margin-top,border-radius,background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isFloating
            ? 'backdrop-blur-md md:backdrop-blur-xl mt-3.5 sm:mt-4 w-[calc(100%-24px)] sm:w-[92vw] max-w-[690px]'
            : 'md:backdrop-blur-xl mt-0 w-full max-w-none'
        } ${surfaceClass}`}
      >
        <div
          className={`mx-auto flex w-full items-center justify-between gap-3 transition-[padding] duration-500 ${
            isFloating
              ? 'px-4 sm:px-5 py-2.5'
              : 'max-w-[1440px] px-5 sm:px-8 md:px-10 py-3.5'
          }`}
        >
          {/* Left Identity & Chapter Status */}
          <motion.div
            layout={isDesktop ? 'position' : false}
            transition={transition}
            className="flex items-center gap-3 sm:gap-3.5 min-w-0"
          >
            <a
              href="/#home"
              onClick={(e) => {
                e.preventDefault();
                onNavigateRoute('/', '#home');
              }}
              className="font-hero text-[14.5px] sm:text-[15px] font-bold tracking-[-0.04em] cursor-pointer text-current shrink-0 no-underline"
            >
              {IDENTITY.wordmark}
            </a>

            {route !== 'main' ? (
              <a
                href="/#home"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateRoute('/', '#home');
                }}
                className="inline-flex items-center gap-1.5 font-sans text-[12.5px] font-medium tracking-[-0.01em] text-white/80 hover:text-white transition-colors cursor-pointer no-underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Portfolio</span>
              </a>
            ) : (
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className={`hidden md:inline-flex items-center gap-1.5 font-sans text-[12px] font-medium tracking-[-0.01em] whitespace-nowrap ${
                    isLight ? 'text-[#515154]' : 'text-white/75'
                  }`}
                >
                  {isFloating && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[#F32316]"
                    />
                  )}
                  <span>
                    {theme === 'red'
                      ? '01 · Intro'
                      : theme === 'dark'
                      ? '02 · Work'
                      : '03 · Archive'}
                  </span>
                </motion.span>
              </AnimatePresence>
            )}
          </motion.div>

          {/* Desktop Navigation Links */}
          <motion.nav
            layout="position"
            transition={transition}
            aria-label="Primary Navigation"
            className={`hidden md:flex items-center font-sans text-[13px] font-medium tracking-[-0.01em] ${
              isFloating ? 'gap-1.5' : 'gap-4'
            }`}
          >
            <a
              href="/#home"
              onClick={(e) => {
                e.preventDefault();
                jump('#home');
              }}
              className={`rounded-full px-3 py-1 transition-colors cursor-pointer no-underline ${linkClass}`}
            >
              Home
            </a>
            <a
              href="/#work"
              onClick={(e) => {
                e.preventDefault();
                jump('#work');
              }}
              className={`rounded-full px-3 py-1 transition-colors cursor-pointer no-underline ${linkClass}`}
            >
              Work
            </a>
            <a
              href="/#reels"
              onClick={(e) => {
                e.preventDefault();
                jump('#reels');
              }}
              className={`rounded-full px-3 py-1 transition-colors cursor-pointer no-underline ${linkClass}`}
            >
              Reels
            </a>
            <a
              href="/#thinking-model"
              onClick={(e) => {
                e.preventDefault();
                jump('#thinking-model');
              }}
              className={`rounded-full px-3 py-1 transition-colors cursor-pointer no-underline ${
                isFloating
                  ? 'text-[#111111] bg-black/[0.06] font-semibold'
                  : linkClass
              }`}
            >
              About
            </a>
            <a
              href="/experiments"
              onClick={(e) => {
                e.preventDefault();
                setMobileOpen(false);
                onNavigateRoute('/experiments');
              }}
              className={`rounded-full px-3 py-1 font-sans text-[13px] font-medium tracking-[-0.01em] transition-colors cursor-pointer no-underline ${
                route === 'experiments'
                  ? 'text-white underline underline-offset-4'
                  : linkClass
              }`}
            >
              <DecryptedText text="Experiments" />
            </a>
            <a
              href="/#connect"
              onClick={(e) => {
                e.preventDefault();
                jump('#connect');
              }}
              className={`ml-1 rounded-full px-4 py-1.5 text-[13px] font-semibold tracking-[-0.01em] transition-colors cursor-pointer no-underline ${pillClasses}`}
            >
              Contact
            </a>
          </motion.nav>

          {/* Mobile Menu Trigger */}
          <motion.button
            layout={isDesktop ? 'position' : false}
            transition={transition}
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation"
            className="inline-flex md:hidden min-h-[40px] items-center gap-1.5 rounded-full px-2.5 py-1.5 font-sans text-[13px] font-medium cursor-pointer bg-transparent border-0 text-current"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            <span>Menu</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Animated Mobile Menu Panel (docks cleanly or floats as rounded card) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: -8, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -6, scale: 0.98 }
            }
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className={`pointer-events-auto md:hidden backdrop-blur-xl px-5 py-3 space-y-1 text-[15px] font-medium ${
              isFloating
                ? 'mt-2.5 w-[calc(100%-24px)] max-w-[690px] rounded-[22px] border border-black/[0.12] bg-[#F4F2ED]/95 text-[#111111] shadow-[0_18px_42px_rgba(17,17,17,0.14)]'
                : 'w-full border-b border-white/10 bg-[#0b0b0c]/95 text-[#f4f4f2]'
            }`}
          >
            <a
              href="/#home"
              onClick={(e) => {
                e.preventDefault();
                jump('#home');
              }}
              className="flex min-h-[44px] w-full items-center text-left text-current cursor-pointer no-underline"
            >
              Home
            </a>
            <a
              href="/#work"
              onClick={(e) => {
                e.preventDefault();
                jump('#work');
              }}
              className="flex min-h-[44px] w-full items-center text-left text-current cursor-pointer no-underline"
            >
              Work
            </a>
            <a
              href="/#reels"
              onClick={(e) => {
                e.preventDefault();
                jump('#reels');
              }}
              className="flex min-h-[44px] w-full items-center text-left text-current cursor-pointer no-underline"
            >
              AI Reels
            </a>
            <a
              href="/#thinking-model"
              onClick={(e) => {
                e.preventDefault();
                jump('#thinking-model');
              }}
              className="flex min-h-[44px] w-full items-center text-left text-current cursor-pointer no-underline"
            >
              About
            </a>
            <a
              href="/experiments"
              onClick={(e) => {
                e.preventDefault();
                setMobileOpen(false);
                onNavigateRoute('/experiments');
              }}
              className="flex min-h-[44px] w-full items-center text-left font-mono text-[13px] uppercase tracking-wider text-current cursor-pointer no-underline"
            >
              Experiments →
            </a>
            <a
              href="/#connect"
              onClick={(e) => {
                e.preventDefault();
                jump('#connect');
              }}
              className="flex min-h-[44px] w-full items-center text-left text-current cursor-pointer no-underline"
            >
              Contact
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
