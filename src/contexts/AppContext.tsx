import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  getInitialTheme,
  isGlobalModalType,
  syncThemeDom,
  THEME_STORAGE_KEY,
  type ThemeMode,
} from '../lib/apex-utils';
import type { GlobalModalType } from '../types';

interface AppContextType {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  activeModal: GlobalModalType | null;
  openModal: (modal: GlobalModalType) => void;
  closeModal: () => void;
}

interface ScopedModalState {
  pathname: string;
  modal: GlobalModalType;
}

const AppContext = createContext<AppContextType | null>(null);

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
};

function readInitialModalFromUrl(): GlobalModalType | null {
  if (typeof window === 'undefined') return null;
  try {
    const param = new URLSearchParams(window.location.search).get('modal');
    return isGlobalModalType(param) ? param : null;
  } catch {
    return null;
  }
}

function syncModalUrlParam(modal: GlobalModalType | null): void {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    const current = url.searchParams.get('modal');
    if (modal) {
      if (current === modal) return;
      url.searchParams.set('modal', modal);
    } else {
      if (!current) return;
      url.searchParams.delete('modal');
    }
    const nextUrl = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState(window.history.state, '', nextUrl);
  } catch {
    // Ignore history API restrictions
  }
}

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme);
  const [modalState, setModalState] = useState<ScopedModalState | null>(() => {
    const initial = readInitialModalFromUrl();
    return initial ? { pathname: location.pathname, modal: initial } : null;
  });

  const activeModal =
    modalState && modalState.pathname === location.pathname ? modalState.modal : null;

  useEffect(() => {
    syncThemeDom(theme);
  }, [theme]);

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key !== THEME_STORAGE_KEY) return;
      if (e.newValue === 'light' || e.newValue === 'dark') {
        syncThemeDom(e.newValue);
        setThemeState(e.newValue);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const next = readInitialModalFromUrl();
      setModalState(next ? { pathname: window.location.pathname, modal: next } : null);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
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
    (modal: GlobalModalType) => {
      setModalState({ pathname: location.pathname, modal });
      syncModalUrlParam(modal);
    },
    [location.pathname],
  );

  const closeModal = useCallback(() => {
    setModalState(null);
    syncModalUrlParam(null);
  }, []);

  return (
    <AppContext.Provider
      value={{ theme, setTheme, toggleTheme, activeModal, openModal, closeModal }}
    >
      {children}
    </AppContext.Provider>
  );
};
