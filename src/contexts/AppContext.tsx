import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { isGlobalModalType } from '../lib/apex-utils';
import {
  getInitialTheme,
  syncThemeDom,
  THEME_STORAGE_KEY,
  type ThemeMode,
} from '../lib/theme';
import { buildTrackedUrl, captureSessionUtms } from '../lib/urls';
import type { GlobalModalType, UtmParams } from '../types';

export interface TrackUrlOptions {
  path?: string;
  includeTheme?: boolean;
  placement?: string;
  campaign?: string;
}

interface OpenModalOptions {
  replace?: boolean;
  inheritHistoryPush?: boolean;
}

interface AppContextType {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  activeModal: GlobalModalType | null;
  openModal: (modal: GlobalModalType, options?: OpenModalOptions) => void;
  closeModal: () => void;
  sessionUtms: UtmParams;
  trackUrl: (baseUrl: string, options?: TrackUrlOptions) => string;
}

interface ModalHistoryState {
  hqModalOpened?: boolean;
}

const AppContext = createContext<AppContextType | null>(null);

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
};

function parseModalFromSearch(search: string): GlobalModalType | null {
  if (!search) return null;
  try {
    const param = new URLSearchParams(search).get('modal');
    return isGlobalModalType(param) ? param : null;
  } catch {
    return null;
  }
}

const emptySubscribe = () => () => {};
const EMPTY_UTMS: UtmParams = {};

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [storedTheme, setThemeState] = useState<ThemeMode>(getInitialTheme);
  const [initialUtms] = useState<UtmParams>(captureSessionUtms);

  // Track modal history entries pushed during *this* runtime session only, so reloading
  // or restoring a tab on `/?modal=...` never calls `navigate(-1)` and exits the site.
  const modalPushedInSessionRef = useRef(false);

  const theme: ThemeMode = isHydrated ? storedTheme : 'dark';

  const sessionUtms = useMemo(() => {
    if (!isHydrated) return EMPTY_UTMS;
    if (!location.search) return initialUtms;
    const latest = captureSessionUtms();
    return Object.keys(latest).length > 0 ? latest : initialUtms;
  }, [initialUtms, isHydrated, location.search]);

  const activeModal = useMemo(
    () => (isHydrated ? parseModalFromSearch(location.search) : null),
    [isHydrated, location.search],
  );

  useEffect(() => {
    if (!activeModal) {
      modalPushedInSessionRef.current = false;
    }
  }, [activeModal]);

  useEffect(() => {
    if (!isHydrated) return;
    syncThemeDom(storedTheme);
  }, [isHydrated, storedTheme]);

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key !== THEME_STORAGE_KEY) return;
      if (e.newValue === 'light' || e.newValue === 'dark') {
        syncThemeDom(e.newValue);
        setThemeState(e.newValue);
      }
    };
    const mql =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-color-scheme: light)')
        : null;
    const handleOsThemeChange = (e: MediaQueryListEvent) => {
      try {
        const saved = localStorage.getItem(THEME_STORAGE_KEY);
        if (saved === 'light' || saved === 'dark') return;
      } catch {
        // Ignore restricted storage errors
      }
      const next: ThemeMode = e.matches ? 'light' : 'dark';
      syncThemeDom(next);
      setThemeState(next);
    };
    window.addEventListener('storage', handleStorage);
    mql?.addEventListener('change', handleOsThemeChange);
    return () => {
      window.removeEventListener('storage', handleStorage);
      mql?.removeEventListener('change', handleOsThemeChange);
    };
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors
    }
    syncThemeDom(next);
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage access errors
      }
      syncThemeDom(next);
      return next;
    });
  }, []);

  const openModal = useCallback(
    (modal: GlobalModalType, options?: OpenModalOptions) => {
      const params = new URLSearchParams(location.search);
      if (params.get('modal') === modal) return;
      const alreadyHadModal = isGlobalModalType(params.get('modal'));
      const shouldReplace = Boolean(options?.replace || alreadyHadModal);
      params.set('modal', modal);
      const nextSearch = params.toString();
      const rawPrevState =
        location.state && typeof location.state === 'object'
          ? { ...(location.state as ModalHistoryState) }
          : {};
      if (!shouldReplace || options?.inheritHistoryPush) {
        modalPushedInSessionRef.current = true;
      }
      navigate(
        {
          pathname: location.pathname,
          search: nextSearch ? `?${nextSearch}` : '',
          hash: location.hash,
        },
        {
          replace: shouldReplace,
          state: { ...rawPrevState, hqModalOpened: modalPushedInSessionRef.current },
        },
      );
    },
    [location.hash, location.pathname, location.search, location.state, navigate],
  );

  const closeModal = useCallback(() => {
    const params = new URLSearchParams(location.search);
    if (!params.has('modal')) return;
    const state = location.state as ModalHistoryState | null;
    if (modalPushedInSessionRef.current && state?.hqModalOpened) {
      modalPushedInSessionRef.current = false;
      navigate(-1);
      return;
    }
    modalPushedInSessionRef.current = false;
    params.delete('modal');
    const nextSearch = params.toString();
    navigate(
      {
        pathname: location.pathname,
        search: nextSearch ? `?${nextSearch}` : '',
        hash: location.hash,
      },
      { replace: true },
    );
  }, [location.hash, location.pathname, location.search, location.state, navigate]);

  const trackUrl = useCallback(
    (baseUrl: string, options?: TrackUrlOptions) =>
      buildTrackedUrl(baseUrl, {
        path: options?.path,
        theme: options?.includeTheme ? theme : undefined,
        placement: options?.placement,
        campaign: options?.campaign,
        sessionUtms,
      }),
    [sessionUtms, theme],
  );

  const contextValue = useMemo(
    () => ({
      theme,
      setTheme,
      toggleTheme,
      activeModal,
      openModal,
      closeModal,
      sessionUtms,
      trackUrl,
    }),
    [theme, setTheme, toggleTheme, activeModal, openModal, closeModal, sessionUtms, trackUrl],
  );

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
};
