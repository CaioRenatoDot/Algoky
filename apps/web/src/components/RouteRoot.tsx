import { pageMeta } from '@algoky/shared';
import { Suspense, lazy, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import { OfflineNotice } from './OfflineNotice.tsx';
import { isQuickSearchShortcut, setQuickSearch, useQuickSearchOpen } from '../lib/quickSearch.ts';

const QuickSearch = lazy(() => import('./QuickSearch.tsx'));

/** Raiz das rotas: título da aba, busca rápida e aviso de offline, presentes em todas as páginas. */
export function RouteRoot() {
  const { pathname } = useLocation();
  const searching = useQuickSearchOpen();

  useEffect(() => {
    document.title = pageMeta(pathname).title;
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!isQuickSearchShortcut(e)) return;
      e.preventDefault();
      setQuickSearch(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <Outlet />
      <OfflineNotice />
      {searching && (
        <Suspense fallback={null}>
          <QuickSearch />
        </Suspense>
      )}
    </>
  );
}
