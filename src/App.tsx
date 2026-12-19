import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider } from './contexts/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import RootLayout from './layouts/RootLayout';
import Home from './pages/Home';
import { STATIC_REDIRECT_ROUTES } from './lib/apex-utils';

const LazyCoach = lazy(() => import('./pages/Coach'));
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

function RedirectAlias({ to }: { to: string }) {
  const location = useLocation();
  const qIdx = to.indexOf('?');
  const targetPathname = qIdx >= 0 ? to.slice(0, qIdx) : to;
  const targetParams = new URLSearchParams(qIdx >= 0 ? to.slice(qIdx + 1) : '');
  const incomingParams = new URLSearchParams(location.search);
  incomingParams.forEach((val, key) => {
    if (!targetParams.has(key)) {
      targetParams.set(key, val);
    }
  });
  const mergedSearch = targetParams.toString();
  const destination = `${targetPathname}${mergedSearch ? `?${mergedSearch}` : ''}${location.hash}`;
  return <Navigate to={destination} replace />;
}

export function AppShell({ coachElement }: { coachElement?: React.ReactNode }) {
  return (
    <ErrorBoundary fullScreen>
      <AppProvider>
        <Routes>
          <Route path="/" element={<RootLayout />}>
            <Route index element={<Home />} />
            {STATIC_REDIRECT_ROUTES.map((alias) => (
              <Route
                key={alias.fromPath}
                path={alias.fromPath}
                element={<RedirectAlias to={alias.to} />}
              />
            ))}
            <Route
              path="coach"
              element={
                coachElement ?? (
                  <Suspense fallback={<RouteLoadingFallback />}>
                    <LazyCoach />
                  </Suspense>
                )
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
    </ErrorBoundary>
  );
}

export default function App({ coachElement }: { coachElement?: React.ReactNode }) {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AppShell coachElement={coachElement} />
    </BrowserRouter>
  );
}
