import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './contexts/AppContext';
import RootLayout from './layouts/RootLayout';
import Home from './pages/Home';

const Coach = lazy(() => import('./pages/Coach'));
const NotFound = lazy(() => import('./pages/NotFound'));

function RouteLoadingFallback() {
  return (
    <div
      className="min-h-[70dvh] w-full flex items-center justify-center pt-[calc(4rem+var(--safe-top))]"
      role="status"
      aria-label="Loading page"
    >
      <span className="font-mono text-[11px] font-bold uppercase tracking-[0.35em] text-zinc-500 dark:text-zinc-400">
        APEX MOVEMENT CO
      </span>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AppProvider>
        <Routes>
          <Route path="/" element={<RootLayout />}>
            <Route index element={<Home />} />
            <Route path="home" element={<Navigate to="/" replace />} />
            <Route
              path="coach"
              element={
                <Suspense fallback={<RouteLoadingFallback />}>
                  <Coach />
                </Suspense>
              }
            />
            <Route
              path="*"
              element={
                <Suspense fallback={<RouteLoadingFallback />}>
                  <NotFound />
                </Suspense>
              }
            />
          </Route>
        </Routes>
      </AppProvider>
    </BrowserRouter>
  );
}
