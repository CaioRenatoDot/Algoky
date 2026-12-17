import { clsx } from 'clsx';
import {
  BookOpen,
  Code2,
  CornerDownLeft,
  FileText,
  Map,
  Search,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useMe } from '../lib/queries.ts';
import { setQuickSearch } from '../lib/quickSearch.ts';
import { search, searchItems, type SearchItem, type SearchKind } from '../lib/search.ts';
import { DifficultyBadge } from './ui/Badge.tsx';

const ICON: Record<SearchKind, LucideIcon> = {
  page: FileText,
  pattern: Map,
  guide: BookOpen,
  problem: Code2,
};

/** Busca rápida sobre o <dialog> nativo. Só é montada enquanto está aberta. */
export default function QuickSearch() {
  const { data: me } = useMe();
  const navigate = useNavigate();
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const items = useMemo(() => searchItems(!!me), [me]);
  const results = useMemo(() => search(items, query), [items, query]);

  // Em layout effect, o close() roda antes de sair do DOM e o navegador devolve o foco.
  useLayoutEffect(() => {
    const el = dialog.current;
    el?.showModal();
    return () => el?.close();
  }, []);

  useEffect(() => {
    list.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const go = (item: SearchItem | undefined) => {
    if (!item) return;
    setQuickSearch(false);
    void navigate(item.to, { viewTransition: true });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      if (results.length) setActive((i) => (i + step + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      go(results[active]);
    }
  };

  return (
    <dialog
      ref={dialog}
      aria-label="Busca rápida"
      onCancel={(e) => {
        e.preventDefault();
        setQuickSearch(false);
      }}
      onClick={(e) => e.target === dialog.current && setQuickSearch(false)}
      className="mx-auto mt-[12dvh] w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-2xl border border-border bg-surface p-0 text-text shadow-2xl animate-dialog-in backdrop:animate-fade-in backdrop:bg-black/40 backdrop:backdrop-blur-[2px]"
    >
      <div className="flex items-center gap-3 border-b border-border px-4">
        <Search className="h-4 w-4 shrink-0 text-subtle" aria-hidden />
        <input
          autoFocus
          role="combobox"
          aria-label="Buscar problemas, padrões, guias e páginas"
          aria-expanded={results.length > 0}
          aria-controls="quick-search-results"
          aria-activedescendant={results.length ? `quick-search-${active}` : undefined}
          autoComplete="off"
          spellCheck={false}
          placeholder="Buscar problema, padrão ou guia"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          className="h-13 w-full bg-transparent text-base outline-none placeholder:text-subtle focus-visible:shadow-none! focus-visible:outline-none!"
        />
      </div>
      <ul
        ref={list}
        id="quick-search-results"
        role="listbox"
        aria-label="Resultados"
        className="max-h-[min(24rem,60dvh)] overflow-y-auto p-2"
      >
        {results.map((item, i) => {
          const Icon = ICON[item.kind];
          return (
            <li
              key={item.to}
              id={`quick-search-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseMove={() => setActive(i)}
              onClick={() => go(item)}
              className={clsx(
                'flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors duration-100',
                i === active && 'bg-surface-2',
              )}
            >
              <Icon className="h-4 w-4 shrink-0 text-subtle" aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{item.title}</span>
                <span className="block truncate text-xs text-muted">{item.detail}</span>
              </span>
              {item.difficulty && <DifficultyBadge difficulty={item.difficulty} />}
              <CornerDownLeft
                className={clsx('h-4 w-4 shrink-0 text-subtle', i !== active && 'invisible')}
                aria-hidden
              />
            </li>
          );
        })}
      </ul>
      <p
        role="status"
        className={clsx('px-5 text-sm text-muted', results.length === 0 && 'pb-6 pt-2')}
      >
        {results.length === 0 && `Nada encontrado para “${query.trim()}”.`}
      </p>
    </dialog>
  );
}
