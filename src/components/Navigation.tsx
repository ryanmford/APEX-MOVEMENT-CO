import React, { useState, useRef, useEffect, useCallback, useId, useMemo } from 'react';
import { createPortal } from 'react-dom';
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
import { buildOverlayHistoryState, useModalBehavior } from '../hooks/useModalBehavior';
import { CONFIG, ECOSYSTEM_APPS } from '../data';
import { cn, scrollToTopSafe } from '../lib/apex-utils';
import { preloadCoachRoute } from '../lib/route-preload';
import type { EcosystemAccent } from '../types';

interface NavigationProps {
  isMenuOpen: boolean;
  setIsMenuOpen: (v: boolean) => void;
}

const ACCENT_BAR_CLASS: Record<EcosystemAccent, string> = {
  neutral: 'bg-zinc-950 dark:bg-white',
  orange: 'bg-[#f4792f]',
  blue: 'bg-[#3b82f6]',
  violet: 'bg-[#a855f7]',
  amber: 'bg-amber-500',
};

function isModifiedClick(e: React.MouseEvent): boolean {
  return e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0;
}

export const Navigation = React.memo(function Navigation({
  isMenuOpen,
  setIsMenuOpen,
}: NavigationProps) {
  const { theme, toggleTheme, openModal, trackUrl } = useAppContext();
  const scrolled = useScroll(24);
  const location = useLocation();
  const navigate = useNavigate();
  const drawerHistoryId = useId();
  const pushedDrawerHistoryRef = useRef(false);

  const routeKey = `${location.pathname}${location.hash}`;
  const [openedForRoute, setOpenedForRoute] = useState<string | null>(null);
  const switcherOpen = openedForRoute === routeKey;
  const setSwitcherOpen = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      setOpenedForRoute((prev) => {
        const wasOpen = prev === routeKey;
        const shouldOpen = typeof next === 'function' ? next(wasOpen) : next;
        return shouldOpen ? routeKey : null;
      });
    },
    [routeKey],
  );
  const switcherRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  const currentView = location.pathname === '/' ? 'home' : location.pathname.replace(/^\/+/, '');
  const isCoachRoute = currentView === 'coach';

  const dismissDrawerWithoutNav = useCallback(() => {
    setIsMenuOpen(false);
  }, [setIsMenuOpen]);

  const closeDrawer = useCallback(() => {
    if (
      pushedDrawerHistoryRef.current &&
      typeof window !== 'undefined' &&
      window.history.state?.hqMobileDrawer === drawerHistoryId
    ) {
      pushedDrawerHistoryRef.current = false;
      setIsMenuOpen(false);
      window.history.back();
      return;
    }
    pushedDrawerHistoryRef.current = false;
    setIsMenuOpen(false);
  }, [drawerHistoryId, setIsMenuOpen]);

  const handleExternalDrawerClick = useCallback(() => {
    if (
      pushedDrawerHistoryRef.current &&
      typeof window !== 'undefined' &&
      window.history.state?.hqMobileDrawer === drawerHistoryId
    ) {
      const nextState = { ...window.history.state };
      delete nextState.hqMobileDrawer;
      try {
        window.history.replaceState(nextState, '');
      } catch {
        // Ignore restricted history errors
      }
    }
    pushedDrawerHistoryRef.current = false;
    setIsMenuOpen(false);
  }, [drawerHistoryId, setIsMenuOpen]);

  useModalBehavior(isMenuOpen, closeDrawer, drawerRef);

  // Intercept mobile hardware Back button so Back closes the full-screen drawer instead of leaving HQ
  useEffect(() => {
    if (!isMenuOpen || typeof window === 'undefined') return;

    try {
      window.history.pushState(
        buildOverlayHistoryState(window.history.state, { hqMobileDrawer: drawerHistoryId }),
        '',
      );
      pushedDrawerHistoryRef.current = true;
    } catch {
      pushedDrawerHistoryRef.current = false;
    }

    const handlePopState = () => {
      if (!pushedDrawerHistoryRef.current) return;
      pushedDrawerHistoryRef.current = false;
      dismissDrawerWithoutNav();
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      const shouldPop = pushedDrawerHistoryRef.current;
      pushedDrawerHistoryRef.current = false;
      if (shouldPop) {
        queueMicrotask(() => {
          if (window.history.state?.hqMobileDrawer === drawerHistoryId) {
            window.history.back();
          }
        });
      }
    };
  }, [dismissDrawerWithoutNav, drawerHistoryId, isMenuOpen]);

  useEffect(() => {
    if (!switcherOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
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

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [switcherOpen, setSwitcherOpen]);

  const handleInternalLinkClick = useCallback(
    (e: React.MouseEvent, targetPath: string) => {
      if (isModifiedClick(e)) return;
      if (location.pathname === targetPath && !location.search && !location.hash) {
        e.preventDefault();
        closeDrawer();
        setSwitcherOpen(false);
        scrollToTopSafe();
        return;
      }
      // Clean up pushed drawer history entry before pushing new route if navigating from drawer
      if (
        pushedDrawerHistoryRef.current &&
        typeof window !== 'undefined' &&
        window.history.state?.hqMobileDrawer === drawerHistoryId
      ) {
        e.preventDefault();
        pushedDrawerHistoryRef.current = false;
        setIsMenuOpen(false);
        setSwitcherOpen(false);
        navigate(targetPath, { replace: true });
        if (location.pathname === targetPath) {
          scrollToTopSafe();
        }
        return;
      }
      setIsMenuOpen(false);
      setSwitcherOpen(false);
      if (location.pathname === targetPath && (location.hash || location.search)) {
        e.preventDefault();
        navigate(targetPath);
        scrollToTopSafe();
      }
    },
    [
      closeDrawer,
      drawerHistoryId,
      location.hash,
      location.pathname,
      location.search,
      navigate,
      setIsMenuOpen,
      setSwitcherOpen,
    ],
  );

  const handleMobileOpenInquiries = useCallback(() => {
    const replacingDrawerHistory =
      pushedDrawerHistoryRef.current &&
      typeof window !== 'undefined' &&
      window.history.state?.hqMobileDrawer === drawerHistoryId;
    pushedDrawerHistoryRef.current = false;
    setIsMenuOpen(false);
    openModal('inquiries', { replace: replacingDrawerHistory });
  }, [drawerHistoryId, openModal, setIsMenuOpen]);

  const navLinks = useMemo(
    () => [
      {
        label: 'Home',
        href: '/',
        active: currentView === 'home',
        external: false,
        preload: undefined,
      },
      {
        label: 'Coach',
        href: '/coach',
        active: isCoachRoute,
        external: false,
        preload: preloadCoachRoute,
      },
      {
        label: 'Blog',
        href: trackUrl(CONFIG.blogLink, { placement: 'nav_blog', campaign: 'substack' }),
        active: false,
        external: true,
        preload: undefined,
      },
      {
        label: 'Merch',
        href: trackUrl(CONFIG.merchLink, { placement: 'nav_merch', campaign: 'merch' }),
        active: false,
        external: true,
        preload: undefined,
      },
    ],
    [currentView, isCoachRoute, trackUrl],
  );

  const coachHeaderCtaHref = trackUrl(CONFIG.calendlyLink, {
    placement: 'header_apply',
    campaign: 'coach_mentorship',
  });
  const skoolHeaderCtaHref = trackUrl(CONFIG.skoolLink, {
    placement: 'header_skool',
    campaign: 'parkour_skool',
  });

  return (
    <>
      {/* Main 3-Zone Top Bar — Solo y=0 aligned symmetrically across all 4 Apex apps */}
      <header
        className={cn(
          'fixed top-0 inset-x-0 w-full z-[300] pt-[var(--safe-top)] pr-[var(--hq-scrollbar-comp,0px)] transition-colors duration-200 border-b',
          scrolled || currentView !== 'home'
            ? 'bg-white/95 dark:bg-[#030303]/95 sm:bg-white/90 sm:dark:bg-[#030303]/90 sm:backdrop-blur-md border-zinc-200/90 dark:border-white/[0.08]'
            : 'bg-white/95 dark:bg-[#030303]/95 sm:bg-white/75 sm:dark:bg-[#030303]/75 sm:backdrop-blur-md border-zinc-200/60 dark:border-white/[0.06]',
        )}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Brand Wordmark + Borderless 4-App Apex Network Switcher */}
          <div ref={switcherRef} className="relative flex items-center gap-1.5 shrink-0">
            <Link
              to="/"
              onClick={(e) => handleInternalLinkClick(e, '/')}
              aria-label="Apex Movement CO Home"
              className="flex items-center gap-2.5 min-h-[44px] pr-1 text-zinc-950 dark:text-white hover:opacity-80 transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white rounded-lg"
            >
              <img
                src="/apexlogo.png"
                alt=""
                width={256}
                height={195}
                aria-hidden="true"
                className="h-5 sm:h-6 w-auto dark:invert transition-[filter] duration-150 shrink-0 pointer-events-none"
              />
              <span className="font-display text-sm sm:text-base font-bold uppercase tracking-tight whitespace-nowrap">
                {CONFIG.brand}
              </span>
            </Link>

            <button
              ref={triggerRef}
              type="button"
              onClick={() => setSwitcherOpen((open) => !open)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown' && !switcherOpen) {
                  e.preventDefault();
                  setSwitcherOpen(true);
                  window.requestAnimationFrame(() => {
                    menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
                  });
                }
              }}
              aria-label="Switch Apex Ecosystem app"
              aria-expanded={switcherOpen}
              aria-haspopup="menu"
              className={cn(
                'min-w-[44px] min-h-[44px] rounded-xl inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white',
                switcherOpen
                  ? 'bg-zinc-100 dark:bg-white/10 text-zinc-950 dark:text-white'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/10',
              )}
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
                aria-label="Apex Apps"
                className="hq-dialog-in absolute left-0 top-full mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#09090b] shadow-2xl p-1.5 z-[320]"
              >
                <div className="px-2.5 pt-1 pb-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
                  APEX APPS
                </div>
                {ECOSYSTEM_APPS.map((app) => {
                  const href = trackUrl(app.url, {
                    includeTheme: app.supportsThemeParam,
                    placement: `switcher_${app.id}`,
                    campaign: 'app_switcher',
                  });
                  const barClass = app.isCurrent
                    ? ACCENT_BAR_CLASS[app.accent]
                    : app.accent === 'neutral'
                      ? 'bg-zinc-400 dark:bg-zinc-500'
                      : ACCENT_BAR_CLASS[app.accent];

                  if (app.isCurrent) {
                    return (
                      <button
                        key={app.id}
                        type="button"
                        role="menuitem"
                        aria-current="page"
                        onClick={() => {
                          setSwitcherOpen(false);
                          triggerRef.current?.focus();
                        }}
                        className="w-full min-h-[44px] px-2.5 py-2 rounded-xl border border-zinc-200 dark:border-white/15 bg-zinc-100/90 dark:bg-white/[0.08] flex items-center justify-between gap-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950/30 dark:focus-visible:ring-white/30"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={cn('w-1 h-4 rounded-full shrink-0', barClass)}
                            aria-hidden="true"
                          />
                          <span className="font-display text-xs font-bold uppercase tracking-tight text-zinc-950 dark:text-white truncate">
                            {app.name}
                          </span>
                        </div>
                        <Check
                          className="w-4 h-4 text-zinc-900 dark:text-white shrink-0"
                          strokeWidth={2.5}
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
                      className="mt-0.5 w-full min-h-[44px] px-2.5 py-2 rounded-xl hover:bg-zinc-100/80 dark:hover:bg-white/[0.06] flex items-center justify-between gap-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950/30 dark:focus-visible:ring-white/30"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={cn('w-1 h-4 rounded-full shrink-0', barClass)}
                          aria-hidden="true"
                        />
                        <span className="font-display text-xs font-bold uppercase tracking-tight text-zinc-950 dark:text-white truncate">
                          {app.name}
                        </span>
                      </div>
                      <ArrowUpRight
                        className="w-3.5 h-3.5 text-zinc-400 shrink-0"
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {/* Zone 2: Clean Single-Line Nav Links (>= 44px height) */}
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
                  className="inline-flex items-center min-h-[44px] text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 relative group rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
                >
                  <span>{link.label}</span>
                  <span className="absolute left-0 right-0 bottom-2.5 h-[1.5px] bg-current scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-150" />
                </a>
              ) : (
                <Link
                  key={link.label}
                  to={link.href}
                  onPointerEnter={link.preload}
                  onFocus={link.preload}
                  onTouchStart={link.preload}
                  onClick={(e) => handleInternalLinkClick(e, link.href)}
                  aria-current={link.active ? 'page' : undefined}
                  className={cn(
                    'inline-flex items-center min-h-[44px] transition-colors whitespace-nowrap shrink-0 relative group rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white',
                    link.active
                      ? 'text-zinc-950 dark:text-white font-semibold'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white',
                  )}
                >
                  <span>{link.label}</span>
                  <span
                    className={cn(
                      'absolute left-0 right-0 bottom-2.5 h-[1.5px] bg-current origin-left transition-transform duration-150',
                      link.active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100',
                    )}
                  />
                </Link>
              ),
            )}
          </nav>

          {/* Zone 3: Contextual Primary CTA + Theme Toggle + Mobile Menu */}
          <div className="flex items-center gap-2 shrink-0">
            {isCoachRoute ? (
              <a
                href={coachHeaderCtaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden md:inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-display text-xs font-bold uppercase tracking-wider active:scale-[0.98] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-amber-400"
              >
                {CONFIG.cohort.primaryCtaLabel}
              </a>
            ) : (
              <a
                href={skoolHeaderCtaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden md:inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold tracking-wide hover:opacity-90 active:scale-[0.98] transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
              >
                Join Skool
              </a>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="min-w-[44px] min-h-[44px] rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-zinc-900/80 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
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
              className="md:hidden min-w-[44px] min-h-[44px] rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-zinc-900/80 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer — portaled to document.body so fixed overlay escapes ancestor stacking contexts */}
      {isMenuOpen &&
        (typeof document !== 'undefined'
          ? createPortal(
              <div
                ref={drawerRef}
                role="dialog"
                aria-modal="true"
                aria-label="Mobile Navigation"
                tabIndex={-1}
                className="hq-drawer-in fixed inset-0 z-[400] bg-white dark:bg-[#030303] text-zinc-950 dark:text-white flex flex-col pt-[calc(0.75rem+var(--safe-top))] pb-[calc(1rem+var(--safe-bottom))] px-5 overflow-y-auto focus:outline-none"
              >
          <div className="flex items-center justify-between pb-3.5 border-b border-zinc-200 dark:border-white/[0.08] shrink-0">
            <Link
              to="/"
              onClick={(e) => handleInternalLinkClick(e, '/')}
              className="flex items-center gap-2.5 min-h-[44px] font-display text-base font-bold uppercase tracking-tight rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
            >
              <img
                src="/apexlogo.png"
                alt=""
                width={256}
                height={195}
                aria-hidden="true"
                className="h-5 w-auto dark:invert shrink-0 pointer-events-none"
              />
              <span>{CONFIG.brand}</span>
            </Link>
            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Close menu"
              className="min-w-[44px] min-h-[44px] rounded-xl border border-zinc-200 dark:border-white/[0.08] flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <nav
            aria-label="Mobile Navigation"
            className="flex flex-col py-2 divide-y divide-zinc-200/70 dark:divide-white/[0.06]"
          >
            {navLinks.map((link) =>
              link.external ? (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleExternalDrawerClick}
                  className="flex items-center justify-between py-2.5 min-h-[46px] font-display text-xl font-bold tracking-tight text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="w-4 h-4 opacity-40" aria-hidden="true" />
                </a>
              ) : (
                <Link
                  key={link.label}
                  to={link.href}
                  onPointerEnter={link.preload}
                  onFocus={link.preload}
                  onTouchStart={link.preload}
                  onClick={(e) => handleInternalLinkClick(e, link.href)}
                  aria-current={link.active ? 'page' : undefined}
                  className={cn(
                    'flex items-center justify-between py-2.5 min-h-[46px] font-display text-xl font-bold tracking-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-950 dark:focus-visible:ring-white',
                    link.active
                      ? 'text-zinc-950 dark:text-white'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white',
                  )}
                >
                  <span>{link.label}</span>
                  <ChevronRight className="w-4 h-4 opacity-40" aria-hidden="true" />
                </Link>
              ),
            )}
            <button
              type="button"
              onClick={handleMobileOpenInquiries}
              className="w-full text-left flex items-center justify-between py-2.5 min-h-[46px] font-display text-xl font-bold tracking-tight text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
            >
              <span>Inquiries</span>
              <ChevronRight className="w-4 h-4 opacity-40" aria-hidden="true" />
            </button>
          </nav>

          <div className="pt-3.5 border-t border-zinc-200 dark:border-white/[0.08]">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400 mb-2">
              APEX APPS
            </div>
            <div className="space-y-1.5">
              {ECOSYSTEM_APPS.map((app) => {
                const href = trackUrl(app.url, {
                  includeTheme: app.supportsThemeParam,
                  placement: `mobile_switcher_${app.id}`,
                  campaign: 'app_switcher',
                });
                const barClass = app.isCurrent
                  ? ACCENT_BAR_CLASS[app.accent]
                  : app.accent === 'neutral'
                    ? 'bg-zinc-400 dark:bg-zinc-500'
                    : ACCENT_BAR_CLASS[app.accent];

                if (app.isCurrent) {
                  return (
                    <button
                      key={app.id}
                      type="button"
                      onClick={closeDrawer}
                      aria-current="page"
                      className="w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl border border-zinc-300 dark:border-white/15 bg-zinc-100/90 dark:bg-white/[0.08] min-h-[44px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={cn('w-1 h-4 rounded-full shrink-0', barClass)}
                          aria-hidden="true"
                        />
                        <span className="font-display text-xs font-bold uppercase tracking-tight truncate">
                          {app.name}
                        </span>
                      </div>
                      <Check className="w-4 h-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                    </button>
                  );
                }

                return (
                  <a
                    key={app.id}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleExternalDrawerClick}
                    className="flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-white/[0.03] min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={cn('w-1 h-4 rounded-full shrink-0', barClass)}
                        aria-hidden="true"
                      />
                      <span className="font-display text-xs font-bold uppercase tracking-tight truncate">
                        {app.name}
                      </span>
                    </div>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 opacity-50 shrink-0"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                  </a>
                );
              })}
            </div>
          </div>

          <div className="mt-auto pt-4 flex flex-col gap-2">
            {isCoachRoute ? (
              <a
                href={trackUrl(CONFIG.calendlyLink, {
                  placement: 'mobile_drawer_apply',
                  campaign: 'coach_mentorship',
                })}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleExternalDrawerClick}
                className="w-full min-h-[46px] rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-display font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-amber-400"
              >
                <span>{CONFIG.cohort.primaryCtaLabel}</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            ) : (
              <a
                href={trackUrl(CONFIG.skoolLink, {
                  placement: 'mobile_drawer_skool',
                  campaign: 'parkour_skool',
                })}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleExternalDrawerClick}
                className="w-full min-h-[46px] rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
              >
                {CONFIG.cta}
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
            <div className="flex items-center justify-center gap-4">
              {CONFIG.socials.map((s) => (
                <a
                  key={s.key}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleExternalDrawerClick}
                  aria-label={`Apex Movement on ${s.label}`}
                  className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>
              </div>,
              document.body,
            )
          : null)}
    </>
  );
});
