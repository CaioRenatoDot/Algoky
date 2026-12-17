import type { Dashboard } from '@algoky/shared';
import { clsx } from 'clsx';
import {
  Brain,
  Briefcase,
  CalendarClock,
  ChevronDown,
  Flame,
  LayoutDashboard,
  LayoutGrid,
  ListChecks,
  LogOut,
  Map as MapIcon,
  Moon,
  Puzzle,
  Search,
  Settings,
  Sun,
  Timer,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import { Suspense, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { useDashboard, useLogout, useMe } from '../lib/queries.ts';
import { QUICK_SEARCH_KEYS, setQuickSearch } from '../lib/quickSearch.ts';
import { useTheme } from '../lib/theme.ts';
import { FocusWatcher } from './FocusWatcher.tsx';
import { MockWatcher } from './MockWatcher.tsx';
import { LogoMark, Logo } from './Logo.tsx';
import { Kbd, PageLoader } from './ui/Feedback.tsx';
import { Popover } from './ui/Popover.tsx';
import { ProgressBar, ProgressRing } from './ui/Progress.tsx';
import { stagger } from '../lib/motion.ts';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  description?: string;
}

/** Sempre à vista: na barra do topo (desktop) e nas abas de baixo (celular). */
const MAIN: NavItem[] = [
  { to: '/app', label: 'Início', icon: LayoutDashboard },
  { to: '/app/trilha', label: 'Trilha', icon: MapIcon },
  { to: '/app/problemas', label: 'Problemas', icon: ListChecks },
  { to: '/app/revisao', label: 'Revisão', icon: Brain },
];

/** Ferramentas de prática: menu "Praticar" (desktop) e gaveta "Mais" (celular). */
const PRACTICE: NavItem[] = [
  { to: '/app/foco', label: 'Foco', icon: Timer, description: 'Pomodoro com registro automático' },
  {
    to: '/app/plano',
    label: 'Plano',
    icon: CalendarClock,
    description: 'Meta diária até a data da entrevista',
  },
  {
    to: '/app/simulado',
    label: 'Simulado',
    icon: Briefcase,
    description: 'Entrevista cronometrada de 45 a 75 min',
  },
  {
    to: '/app/quiz',
    label: 'Quiz',
    icon: Puzzle,
    description: 'Reconheça o padrão pelo enunciado',
  },
];

const ACCOUNT: NavItem[] = [
  { to: '/app/conquistas', label: 'Conquistas', icon: Trophy },
  { to: '/app/configuracoes', label: 'Configurações', icon: Settings },
];

const isActive = (pathname: string, to: string) =>
  to === '/app' ? pathname === '/app' : pathname === to || pathname.startsWith(`${to}/`);

/** Nome da seção atual, para o topo no celular. */
function sectionLabel(pathname: string): string {
  return [...MAIN, ...PRACTICE, ...ACCOUNT].find((n) => isActive(pathname, n.to))?.label ?? '';
}

/** Destaque do item ativo: o mesmo nome de transição faz ele deslizar entre links. */
function NavPill() {
  return (
    <span
      aria-hidden
      className="absolute inset-0 -z-10 rounded-lg bg-surface-2 [view-transition-name:nav-pill]"
    />
  );
}

function TabPill() {
  return (
    <span
      aria-hidden
      className="absolute inset-x-5 top-0 h-0.5 rounded-full bg-accent [view-transition-name:tab-pill]"
    />
  );
}

function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    // remonta quando o número muda, para dar um pulinho
    <span
      key={count}
      className="animate-bump rounded-full bg-accent px-1.5 py-px text-[11px] font-semibold text-accent-fg tabular-nums"
    >
      {count > 99 ? '99+' : count}
    </span>
  );
}

function StreakChip({ streak, activeToday }: { streak: number; activeToday: boolean }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-sm font-semibold tabular-nums',
        activeToday ? 'bg-accent-soft text-accent' : 'bg-surface-2 text-muted',
      )}
      title={activeToday ? 'Você já estudou hoje' : 'Estude hoje para manter o streak'}
    >
      <Flame
        key={String(activeToday)}
        className={clsx('h-4 w-4', activeToday && 'animate-bump fill-current')}
        aria-hidden
      />
      <span className="sr-only">Streak de </span>
      {streak}
      <span className="sr-only"> dias</span>
    </span>
  );
}

const menuItem =
  'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-text hover:bg-surface-2';

function PracticeMenu({ pathname }: { pathname: string }) {
  const active = PRACTICE.some((n) => isActive(pathname, n.to));
  return (
    <Popover
      triggerClassName={(open) =>
        clsx(
          'relative isolate inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
          active || open ? 'text-text' : 'text-muted hover:text-text',
          open && !active && 'bg-surface-2',
        )
      }
      trigger={(open) => (
        <>
          {active && <NavPill />}
          Praticar
          <ChevronDown
            className={clsx('h-4 w-4 transition-transform', open && 'rotate-180')}
            aria-hidden
          />
        </>
      )}
      panelClassName="w-80"
    >
      {PRACTICE.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          viewTransition
          className={({ isActive: on }) =>
            clsx(
              'flex items-start gap-3 rounded-lg px-2.5 py-2.5 hover:bg-surface-2',
              on && 'bg-surface-2',
            )
          }
        >
          <item.icon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent" aria-hidden />
          <span>
            <span className="block text-sm font-medium text-text">{item.label}</span>
            <span className="block text-xs text-muted">{item.description}</span>
          </span>
        </NavLink>
      ))}
    </Popover>
  );
}

function AccountMenu({ dash }: { dash: Dashboard | undefined }) {
  const { data: me } = useMe();
  const logout = useLogout();
  const navigate = useNavigate();
  const { resolved, setPref } = useTheme();
  const dark = resolved === 'dark';
  const initial = me?.displayName.slice(0, 1).toUpperCase();
  const level = dash?.level;

  return (
    <Popover
      align="end"
      triggerLabel={level ? `Sua conta (nível ${level.level})` : 'Sua conta'}
      triggerClassName="grid place-items-center rounded-full focus-visible:outline-offset-2"
      trigger={
        <ProgressRing value={level?.progress ?? 0} size={36} stroke={3}>
          <span className="grid h-7 w-7 place-items-center rounded-full bg-accent-soft text-sm font-semibold text-accent">
            {initial}
          </span>
        </ProgressRing>
      }
      panelClassName="w-64"
    >
      {(close) => (
        <>
          <div className="px-2.5 pb-3 pt-2">
            <p className="truncate text-sm font-semibold">{me?.displayName}</p>
            <p className="truncate text-xs text-muted">@{me?.username}</p>
            {level && (
              <>
                <p className="mt-3 text-xs font-medium text-muted">
                  Nível {level.level} · {level.title}
                </p>
                <ProgressBar
                  value={level.progress}
                  className="mt-1.5 h-1.5"
                  label="Progresso do nível"
                />
                <p className="mt-1 text-[11px] text-subtle tabular-nums">
                  {level.xp - level.currentLevelXp} / {level.nextLevelXp - level.currentLevelXp} XP
                  para o próximo
                </p>
              </>
            )}
          </div>
          <div className="border-t border-border pt-1.5">
            {ACCOUNT.map((item) => (
              <Link key={item.to} to={item.to} className={menuItem}>
                <item.icon className="h-4 w-4 text-subtle" aria-hidden />
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              className={menuItem}
              onClick={() => setPref(dark ? 'light' : 'dark')}
            >
              {dark ? (
                <Sun className="h-4 w-4 text-subtle" aria-hidden />
              ) : (
                <Moon className="h-4 w-4 text-subtle" aria-hidden />
              )}
              {dark ? 'Tema claro' : 'Tema escuro'}
            </button>
          </div>
          <div className="mt-1.5 border-t border-border pt-1.5">
            <button
              type="button"
              className={menuItem}
              onClick={() => {
                close();
                logout.mutate(undefined, { onSettled: () => navigate('/') });
              }}
            >
              <LogOut className="h-4 w-4 text-subtle" aria-hidden />
              Sair
            </button>
          </div>
        </>
      )}
    </Popover>
  );
}

/** Gaveta "Mais" do celular: ferramentas de prática e conquistas. */
function MoreSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label="Mais opções"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="dlg dlg-sheet m-0 mt-auto w-full max-w-none rounded-t-2xl border-t border-border bg-bg p-0 text-text backdrop:bg-black/40 lg:hidden"
    >
      <div className="px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-2.5">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-border-strong" aria-hidden />
        <p className="text-[15px] font-semibold">Praticar</p>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {PRACTICE.map((item, i) => (
            <Link
              key={item.to}
              to={item.to}
              viewTransition
              onClick={onClose}
              style={stagger(i + 1)}
              className="flex animate-rise flex-col gap-1.5 rounded-2xl border border-border bg-surface p-3.5 transition-[border-color,transform] hover:border-border-strong active:scale-[0.98]"
            >
              <item.icon className="h-5 w-5 text-accent" aria-hidden />
              <span className="text-sm font-semibold">{item.label}</span>
              <span className="text-xs text-muted">{item.description}</span>
            </Link>
          ))}
        </div>
        <Link
          to="/app/conquistas"
          viewTransition
          onClick={onClose}
          className="mt-2 flex min-h-11 items-center gap-2.5 text-sm text-muted hover:text-text"
        >
          <Trophy className="h-[18px] w-[18px]" aria-hidden /> Conquistas
        </Link>
      </div>
    </dialog>
  );
}

export function AppShell() {
  const { data: dash } = useDashboard();
  const { pathname } = useLocation();
  const [more, setMore] = useState(false);
  const reviewsDue = dash?.reviewsDue ?? 0;
  const moreActive = [...PRACTICE, ACCOUNT[0]!].some((n) => isActive(pathname, n.to));

  return (
    <div className="min-h-dvh">
      {/* 56 px + 1 px de borda: o editor e os filtros fixos contam com essa altura. */}
      <header className="sticky top-0 z-30 h-[57px] border-b border-border bg-surface/90 backdrop-blur [view-transition-name:app-header]">
        <div className="flex h-full items-center gap-3 px-4 lg:gap-6 lg:px-6">
          <Link
            to="/app"
            viewTransition
            aria-label="Algoky, início"
            className="flex items-center gap-2.5"
          >
            <span className="hidden lg:block">
              <Logo size="sm" />
            </span>
            <LogoMark className="h-7 w-7 text-text lg:hidden" />
          </Link>
          <span className="truncate font-semibold lg:hidden">{sectionLabel(pathname)}</span>

          <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
            {MAIN.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/app'}
                viewTransition
                className={({ isActive: on }) =>
                  clsx(
                    'relative isolate inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                    on ? 'text-text' : 'text-muted hover:text-text',
                  )
                }
              >
                {({ isActive: on }) => (
                  <>
                    {on && <NavPill />}
                    {item.label}
                    {item.to === '/app/revisao' && <CountBadge count={reviewsDue} />}
                  </>
                )}
              </NavLink>
            ))}
            <PracticeMenu pathname={pathname} />
          </nav>

          <div className="ml-auto flex items-center gap-2 lg:gap-3">
            <button
              type="button"
              onClick={() => setQuickSearch(true)}
              className="pressable hidden items-center gap-2 rounded-lg border border-border bg-bg px-3 py-1.5 text-sm text-subtle hover:border-border-strong hover:text-text lg:flex xl:w-56"
            >
              <Search className="h-4 w-4" aria-hidden />
              Buscar
              <span className="ml-auto pl-3">
                <Kbd>{QUICK_SEARCH_KEYS}</Kbd>
              </span>
            </button>
            {dash && (
              <StreakChip streak={dash.streak.current} activeToday={dash.streak.activeToday} />
            )}
            <button
              type="button"
              onClick={() => setQuickSearch(true)}
              className="grid h-9 w-9 place-items-center rounded-md text-muted hover:text-text lg:hidden"
              aria-label="Buscar"
            >
              <Search className="h-5 w-5" />
            </button>
            <AccountMenu dash={dash} />
          </div>
        </div>
      </header>

      <main className="min-w-0 pb-24 lg:pb-0">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>

      <FocusWatcher />
      <MockWatcher />

      {/* Abas do celular */}
      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 [view-transition-name:app-tabs] border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        {MAIN.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/app'}
            viewTransition
            className={({ isActive: on }) =>
              clsx(
                'group relative flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors',
                on ? 'text-accent' : 'text-muted',
              )
            }
          >
            {({ isActive: on }) => (
              <>
                {on && <TabPill />}
                <item.icon
                  className="h-5 w-5 transition-transform duration-150 group-active:scale-90"
                  aria-hidden
                />
                {item.label}
                {item.to === '/app/revisao' && reviewsDue > 0 && (
                  <span className="absolute right-[calc(50%-18px)] top-1.5 h-2 w-2 rounded-full bg-accent">
                    <span className="sr-only">{reviewsDue} para hoje</span>
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
        <button
          type="button"
          onClick={() => setMore(true)}
          aria-haspopup="dialog"
          className={clsx(
            'group relative flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors',
            more || moreActive ? 'text-accent' : 'text-muted',
          )}
        >
          {moreActive && <TabPill />}
          <LayoutGrid
            className="h-5 w-5 transition-transform duration-150 group-active:scale-90"
            aria-hidden
          />
          Mais
        </button>
      </nav>
      <MoreSheet open={more} onClose={() => setMore(false)} />
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  eyebrow?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <div className="mb-2 text-sm font-medium text-accent">{eyebrow}</div>}
        <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-[28px]">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 max-w-2xl text-[15px] text-muted text-pretty">{description}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Page({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={clsx('mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10', className)}
    >
      {children}
    </div>
  );
}
