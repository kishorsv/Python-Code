import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { LandingPage } from './pages/LandingPage';
import { AppRoute } from './types/ide';

const IdePage = lazy(() =>
  import('./pages/IdePage').then((mod) => ({ default: mod.IdePage }))
);

function resolveRouteFromLocation(): AppRoute {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/ide') {
    return '/ide';
  }

  // Backward compatibility: legacy shared snippet URLs pointed to /?code=... or /#code=...
  const params = new URLSearchParams(window.location.search);
  const hash = window.location.hash;
  if (
    params.has('code') ||
    params.has('snippet') ||
    hash.includes('code=') ||
    hash.includes('snippet=')
  ) {
    const target = `/ide${window.location.search}${window.location.hash}`;
    window.history.replaceState(null, '', target);
    return '/ide';
  }

  return '/';
}

export const App: React.FC = () => {
  const [route, setRoute] = useState<AppRoute>(() => resolveRouteFromLocation());

  useEffect(() => {
    const onPopState = () => {
      setRoute(resolveRouteFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute, search = '') => {
    const cleanSearch =
      search && !search.startsWith('?') ? `?${search}` : search;
    const url = `${nextRoute}${cleanSearch}`;
    if (window.location.pathname + window.location.search !== url) {
      window.history.pushState(null, '', url);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  if (route === '/ide') {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#06070c] text-sm font-medium text-slate-300">
            Loading AQENIX Python IDE...
          </div>
        }
      >
        <IdePage onNavigateHome={() => navigate('/')} />
      </Suspense>
    );
  }

  return <LandingPage onNavigateIde={(search) => navigate('/ide', search)} />;
};

export default App;
