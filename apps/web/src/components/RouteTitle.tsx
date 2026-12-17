import { pageMeta } from '@algoky/shared';
import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';

/** Raiz das rotas: mantém o título da aba igual ao da página atual. */
export function RouteTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = pageMeta(pathname).title;
  }, [pathname]);
  return <Outlet />;
}
