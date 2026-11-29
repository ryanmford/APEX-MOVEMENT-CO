import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
  Menu,
  Moon,
  Sun,
  X,
  ChevronDown,
  Check,
  ArrowUpRight,
  ChevronRight,
} from 'lucide-react';
import { useAppContext } from '../contexts/AppContext';
import { useScroll } from '../hooks/useScroll';
import { useModalBehavior } from '../hooks/useModalBehavior';
import { CONFIG, ECOSYSTEM_APPS } from '../data';
import { buildSisterAppUrl, cn } from '../lib/apex-utils';
import type { EcosystemAccent } from '../types';

interface NavigationProps {
  isMenuOpen: boolean;
  setIsMenuOpen: (v: boolean) => void;
}

const ACCENT_BAR_CLASS: Record<EcosystemAccent, string> = {
  neutral: 'bg-zinc-950 dark:bg-white',
  blue: 'bg-[#3b82f6]',
  violet: 'bg-[#a855f7]',
  amber: 'bg-amber-500',
};

export function Navigation({ isMenuOpen, setIsMenuOpen }: NavigationProps) {
  const { theme, toggleTheme } = useAppContext();
  const scrolled = useScroll(24);
  const location = useLocation();
  const navigate = useNavigate();

  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  const currentView = location.pathname === '/' ? 'home' : location.pathname.replace(/^\/+/, '');
  const closeDrawer = useCallback(() => setIsMenuOpen(false), [setIsMenuOpen]);

  useModalBehavior(isMenuOpen, closeDrawer, drawerRef);

  useEffect(() => {
    setSwitcherOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!switcherOpen) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (switcherRef.current && !switcherRef.current.contains(e.target as Node)) {
        setSwitcherOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setSwitcherOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (!menuRef.current) return;
      const items = Array.from(
        menuRef.current.querySelectorAll<HTMLElement>('[role="menuitem"]'),
      );
      if (items.length === 0) return;
      const currentIdx = items.indexOf(document.activeElement as HTMLElement);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        items[(currentIdx + 1) % items.length]?.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        items[currentIdx <= 0 ? items.length - 1 : currentIdx - 1]?.focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        items[0]?.focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        items[items.length - 1]?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [switcherOpen]);

  const handleNav = useCallback(
    (path: string, hash?: string) => {
      setIsMenuOpen(false);
      setSwitcherOpen(false);
      if (hash) {
        if (location.pathname === '/') {
          document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
        } else {
          navigate(`/#${hash}`);
        }
        return;
      }
      if (path === location.pathname) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        navigate(path);
      }
    },
    [location.pathname, navigate, setIsMenuOpen],
  );

  const navLinks = useMemo(
    () => [
      {
        label: 'Ecosystem',
        href: '/#ecosystem',
        active: currentView === 'home',
        external: false,
        onClick: () => handleNav('/', 'ecosystem'),
      },
      {
        label: 'Coach',
        href: '/coach',
        active: currentView === 'coach',
        external: false,
        onClick: () => handleNav('/coach'),
      },
      {
        label: 'Blog',
        href: CONFIG.blogLink,
        active: false,
        external: true,
      },
      {
        label: 'Merch',
        href: CONFIG.merchLink,
        active: false,
        external: true,
      },
    ],
    [currentView, handleNav],
  );

  return (
    <>
      {/* Single-Source Cohort Announcement Bar (CONFIG.cohort) */}
      <button
        id="top-cohort-banner"
        type="button"
        onClick={() => handleNav('/coach')}
        aria-label={CONFIG.cohort.bannerAria}
        className="fixed top-0 inset-x-0 w-full z-[310] h-[30px] md:h-[32px] flex items-center justify-center px-3 text-center font-mono text-[10px] min-[360px]:text-[11px] sm:text-xs font-bold uppercase tracking-wider whitespace-nowrap overflow-hidden bg-amber-400 hover:bg-amber-300 transition-colors cursor-pointer text-zinc-950 select-none"
      >
        <span className="hidden min-[480px]:inline truncate">{CONFIG.cohort.bannerFull}</span>
        <span className="hidden min-[350px]:inline min-[480px]:hidden truncate">
          {CONFIG.cohort.bannerMedium}
        </span>
        <span className="min-[350px]:hidden truncate">{CONFIG.cohort.bannerShort}</span>
      </button>

      {/* Main 3-Zone Top Bar */}
      <header
        className={cn(
          'fixed top-[30px] md:top-[32px] inset-x-0 w-full z-[300] transition-colors duration-200 border-b',
          scrolled || currentView !== 'home'
            ? 'bg-white/90 dark:bg-[#030303]/88 backdrop-blur-xl border-zinc-200/90 dark:border-white/[0.08]'
            : 'bg-white/65 dark:bg-[#030303]/65 backdrop-blur-md border-zinc-200/50 dark:border-white/[0.05]',
        )}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Brand Wordmark + 4-App Apex Network Switcher */}
          <div ref={switcherRef} className="relative flex items-center gap-1 shrink-0">
            <Link
              to="/"
              onClick={(e) => {
                e.preventDefault();
                handleNav('/');
              }}
              aria-label="Apex Movement Home"
              className="flex items-center gap-2.5 py-2 pr-1 text-zinc-950 dark:text-white hover:opacity-80 transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white rounded-lg"
            >
              <img
                src="/apexlogo.png"
                alt=""
                aria-hidden="true"
                className="h-5 sm:h-6 w-auto dark:invert transition-all duration-150 shrink-0 pointer-events-none"
              />
              <span className="font-display text-sm sm:text-base font-bold uppercase tracking-tight whitespace-nowrap">
                {CONFIG.brand}
              </span>
            </Link>

            <button
              ref={triggerRef}
              type="button"
              onClick={() => setSwitcherOpen((open) => !open)}
              aria-label="Switch Apex Ecosystem app"
              aria-expanded={switcherOpen}
              aria-haspopup="menu"
              className="min-w-[44px] min-h-[44px] rounded-xl inline-flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
            >
              <ChevronDown
                className={cn(
                  'w-4 h-4 transition-transform duration-150',
                  switcherOpen && 'rotate-180',
                )}
                aria-hidden="true"
              />
            </button>

            {switcherOpen && (
              <div
                ref={menuRef}
                role="menu"
                aria-label="Apex Ecosystem"
                className="hq-dialog-in absolute left-0 top-full mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-zinc-200 dark:border-white/12 bg-white dark:bg-[#09090b] shadow-2xl p-2 z-[320]"
              >
                <div className="px-2.5 pt-1 pb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-400">
                  Apex Ecosystem
                </div>
                {ECOSYSTEM_APPS.map((app) => {
                  const href = app.supportsThemeParam
                    ? buildSisterAppUrl(app.url, { theme })
                    : app.url;

                  if (app.isCurrent) {
                    return (
                      <button
                        key={app.id}
                        type="button"
                        role="menuitem"
                        onClick={() => setSwitcherOpen(false)}
                        className="w-full min-h-[52px] px-2.5 py-2 rounded-xl bg-zinc-100/90 dark:bg-white/[0.07] flex items-center justify-between gap-3 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950/30 dark:focus-visible:ring-white/30"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={cn('w-1 h-7 rounded-full shrink-0', ACCENT_BAR_CLASS[app.accent])}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <div className="font-display text-xs font-bold uppercase tracking-tight text-zinc-950 dark:text-white truncate">
                              {app.name}
                            </div>
                            <div className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                              {app.tagline}
                            </div>
                          </div>
                        </div>
                        <Check
                          className="w-4 h-4 text-zinc-950 dark:text-white shrink-0"
                          aria-hidden="true"
                        />
                      </button>
                    );
                  }

                  return (
                    <a
                      key={app.id}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      role="menuitem"
                      onClick={() => setSwitcherOpen(false)}
                      className="mt-1 w-full min-h-[52px] px-2.5 py-2 rounded-xl hover:bg-zinc-100/80 dark:hover:bg-white/[0.06] flex items-center justify-between gap-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950/30 dark:focus-visible:ring-white/30"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={cn('w-1 h-7 rounded-full shrink-0', ACCENT_BAR_CLASS[app.accent])}
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <div className="font-display text-xs font-bold uppercase tracking-tight text-zinc-950 dark:text-white truncate">
                            {app.name}
                          </div>
                          <div className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                            {app.tagline}
                          </div>
                        </div>
                      </div>
                      <ArrowUpRight
                        className="w-4 h-4 text-zinc-400 dark:text-zinc-500 shrink-0"
                        aria-hidden="true"
                      />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-medium shrink-0"
            aria-label="Primary Navigation"
          >
            {navLinks.map((link) =>
              link.external ? (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 relative group"
                >
                  {link.label}
                  <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-current scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-150" />
                </a>
              ) : (
                <Link
                  key={link.label}
                  to={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    link.onClick?.();
                  }}
                  aria-current={link.active ? 'page' : undefined}
                  className={cn(
                    'transition-colors whitespace-nowrap shrink-0 py-1 relative group',
                    link.active
                      ? 'text-zinc-950 dark:text-white font-semibold'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white',
                  )}
                >
                  {link.label}
                  <span
                    className={cn(
                      'absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-current origin-left transition-transform duration-150',
                      link.active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100',
                    )}
                  />
                </Link>
              ),
            )}
          </nav>

          {/* Zone 3: Theme Toggle + Single Primary CTA + Mobile Menu */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={CONFIG.skoolLink}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center justify-center min-h-[40px] px-4 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold tracking-wide hover:opacity-90 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
            >
              Join Skool
            </a>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="min-w-[44px] min-h-[44px] rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/80 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={isMenuOpen}
              className="md:hidden min-w-[44px] min-h-[44px] rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/80 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {isMenuOpen && (
        <div
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          tabIndex={-1}
          className="fixed inset-0 z-[400] bg-white dark:bg-[#030303] text-zinc-950 dark:text-white flex flex-col pt-[calc(1.25rem+var(--safe-top))] pb-[calc(1.5rem+var(--safe-bottom))] px-6 overflow-y-auto focus:outline-none"
        >
          <div className="flex items-center justify-between pb-6 border-b border-zinc-200 dark:border-white/10 shrink-0">
            <Link
              to="/"
              onClick={(e) => {
                e.preventDefault();
                handleNav('/');
              }}
              className="flex items-center gap-2.5 font-display text-base font-bold uppercase tracking-tight"
            >
              <img
                src="/apexlogo.png"
                alt=""
                aria-hidden="true"
                className="h-5 w-auto dark:invert shrink-0 pointer-events-none"
              />
              <span>{CONFIG.brand}</span>
            </Link>
            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Close menu"
              className="min-w-[44px] min-h-[44px] rounded-xl border border-zinc-200 dark:border-white/10 flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-col py-6 divide-y divide-zinc-200/70 dark:divide-white/[0.06]">
            {navLinks.map((link) =>
              link.external ? (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={closeDrawer}
                  className="flex items-center justify-between py-4 min-h-[56px] font-display text-2xl font-bold tracking-tight text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white transition-colors"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="w-5 h-5 opacity-40" aria-hidden="true" />
                </a>
              ) : (
                <Link
                  key={link.label}
                  to={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    link.onClick?.();
                  }}
                  className={cn(
                    'flex items-center justify-between py-4 min-h-[56px] font-display text-2xl font-bold tracking-tight transition-colors',
                    link.active
                      ? 'text-zinc-950 dark:text-white'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white',
                  )}
                >
                  <span>{link.label}</span>
                  <ChevronRight className="w-5 h-5 opacity-40" aria-hidden="true" />
                </Link>
              ),
            )}
          </div>

          <div className="mt-2 pt-6 border-t border-zinc-200 dark:border-white/10">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-400 mb-3">
              Apex Ecosystem
            </div>
            <div className="space-y-2">
              {ECOSYSTEM_APPS.filter((a) => !a.isCurrent).map((app) => (
                <a
                  key={app.id}
                  href={buildSisterAppUrl(app.url, { theme })}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={closeDrawer}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/[0.03] min-h-[52px]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={cn('w-1 h-7 rounded-full shrink-0', ACCENT_BAR_CLASS[app.accent])}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="font-display text-xs font-bold uppercase tracking-tight truncate">
                        {app.name}
                      </div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                        {app.tagline}
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 opacity-50 shrink-0" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div className="mt-auto pt-8 flex flex-col gap-5">
            <a
              href={CONFIG.skoolLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={closeDrawer}
              className="w-full min-h-[48px] rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
            >
              {CONFIG.cta}
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <div className="flex items-center justify-center gap-4">
              {CONFIG.socials.map((s) => (
                <a
                  key={s.key}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Apex Movement on ${s.label}`}
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
