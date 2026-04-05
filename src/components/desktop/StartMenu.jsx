import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Power, Search } from 'lucide-react';
import { useDesktopShellStore } from '@/lib/stores/desktopShellStore';
import { useAuth } from '@/lib/AuthContext';

const MENU_MAX_WIDTH = 640;
const VIEWPORT_MARGIN = 12;
const PINNED_LIMIT = 8;
const RECOMMENDED_LIMIT = 4;

function getMenuPosition(startButtonRef) {
  if (typeof window === 'undefined') {
    return { left: VIEWPORT_MARGIN, width: MENU_MAX_WIDTH };
  }

  const viewportWidth = window.innerWidth;
  const width = Math.min(MENU_MAX_WIDTH, viewportWidth - VIEWPORT_MARGIN * 2);
  const buttonRect = startButtonRef?.current?.getBoundingClientRect();
  const preferredLeft = buttonRect
    ? buttonRect.left + buttonRect.width / 2 - width / 2
    : viewportWidth / 2 - width / 2;
  const maxLeft = Math.max(VIEWPORT_MARGIN, viewportWidth - width - VIEWPORT_MARGIN);
  const left = Math.min(Math.max(preferredLeft, VIEWPORT_MARGIN), maxLeft);

  return { left, width };
}

function getUserDisplayName(user) {
  const metadataName = user?.user_metadata?.full_name || user?.user_metadata?.name;
  if (metadataName) return metadataName;
  if (user?.email) return user.email.split('@')[0];
  return 'Usuário';
}

function getProfileLabel(profileType) {
  const labels = {
    administrador: 'Administrador',
    coordenador: 'Coordenação',
    secretario: 'Secretaria',
    professor: 'Professor',
    aluno: 'Aluno',
    responsavel: 'Responsável',
  };

  return labels[profileType] || 'Conta ativa';
}

function matchesSearch(app, searchTerm) {
  if (!searchTerm) return true;

  const normalizedSearch = searchTerm.toLowerCase();
  return [app.title, app.page, app.id]
    .filter(Boolean)
    .some((value) => value.toLowerCase().includes(normalizedSearch));
}

export default function StartMenu({
  apps,
  onOpenApp,
  onClose,
  startButtonRef,
  profileType,
  user,
}) {
  const { logout } = useAuth();
  const [menuPosition, setMenuPosition] = useState(() => getMenuPosition(startButtonRef));
  const [searchTerm, setSearchTerm] = useState('');
  const [showAllApps, setShowAllApps] = useState(false);
  const [showMoreRecommended, setShowMoreRecommended] = useState(false);
  const searchInputRef = useRef(null);
  const windows = useDesktopShellStore((state) => state.windows);

  useEffect(() => {
    const updatePosition = () => setMenuPosition(getMenuPosition(startButtonRef));
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('keydown', handleKeyDown);

    const focusFrame = window.requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, startButtonRef]);

  const recentAppIds = useMemo(() => {
    const orderedWindows = [...windows].sort((left, right) => (right.zIndex || 0) - (left.zIndex || 0));
    return [...new Set(orderedWindows.map((windowItem) => windowItem.appId))];
  }, [windows]);

  const filteredApps = useMemo(
    () => apps.filter((app) => matchesSearch(app, searchTerm.trim())),
    [apps, searchTerm]
  );

  const pinnedApps = useMemo(() => {
    if (searchTerm.trim()) return filteredApps;
    return apps.slice(0, showAllApps ? apps.length : PINNED_LIMIT);
  }, [apps, filteredApps, searchTerm, showAllApps]);

  const recommendedApps = useMemo(() => {
    const recentApps = recentAppIds
      .map((appId) => apps.find((app) => app.id === appId))
      .filter(Boolean);
    const fallbackApps = apps.filter((app) => !recentApps.some((recentApp) => recentApp.id === app.id));
    const orderedApps = [...recentApps, ...fallbackApps];

    if (searchTerm.trim()) {
      return filteredApps.slice(0, Math.max(RECOMMENDED_LIMIT, 6));
    }

    return orderedApps.slice(0, showMoreRecommended ? Math.min(orderedApps.length, 8) : RECOMMENDED_LIMIT);
  }, [apps, filteredApps, recentAppIds, searchTerm, showMoreRecommended]);

  const userDisplayName = getUserDisplayName(user);
  const userEmail = user?.email || 'conta@projectwg.local';
  const footerProfileLabel = getProfileLabel(profileType);
  const searchMetaLabel = searchTerm.trim()
    ? `${filteredApps.length} resultado${filteredApps.length === 1 ? '' : 's'}`
    : `${apps.length} apps`;

  const openSelectedApp = (appId) => {
    onOpenApp(appId);
    onClose?.();
    setSearchTerm('');
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    if (filteredApps[0]) {
      openSelectedApp(filteredApps[0].id);
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] pointer-events-none">
      <div
        className="absolute inset-0 z-0 pointer-events-auto bg-slate-950/20 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.97 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
        className="absolute bottom-14 z-10 flex flex-col overflow-hidden rounded-[30px] border border-white/10 text-white pointer-events-auto"
        style={{
          left: `${menuPosition.left}px`,
          width: `${menuPosition.width}px`,
          maxHeight: 'min(78vh, 680px)',
          background:
            'linear-gradient(180deg, rgba(16,24,47,0.96) 0%, rgba(12,19,40,0.96) 52%, rgba(11,18,35,0.98) 100%)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          boxShadow: '0 28px 80px rgba(4, 8, 20, 0.58)',
        }}
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-16 left-10 h-44 w-44 rounded-full bg-blue-500/10 blur-3xl" />
          <div className="absolute -right-10 top-10 h-36 w-36 rounded-full bg-indigo-500/10 blur-3xl" />
          <div className="absolute inset-x-0 top-0 h-px bg-white/10" />
        </div>

        <div className="relative flex-1 overflow-y-auto px-5 pb-6 pt-5 sm:px-6 sm:pb-7">
          <form onSubmit={handleSearchSubmit} className="mb-8">
            <div className="overflow-hidden rounded-[28px] border border-white/15 bg-slate-950/70 shadow-2xl shadow-black/35 backdrop-blur-3xl">
              <label
                htmlFor="start-menu-search"
                className="flex items-center gap-3 px-4 py-1 text-white"
              >
                <Search className="h-4 w-4 flex-shrink-0 text-slate-400" />
                <input
                  id="start-menu-search"
                  ref={searchInputRef}
                  type="text"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Digite para pesquisar"
                  className="h-12 min-w-0 flex-1 border-0 bg-transparent text-sm text-white outline-none placeholder:text-white/45"
                  autoComplete="off"
                />
                <div className="hidden items-center gap-2 pr-1 md:flex">
                  <span className="rounded-full border border-white/10 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white/80">
                    {searchMetaLabel}
                  </span>
                  <kbd className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/55">
                    Ctrl K
                  </kbd>
                </div>
              </label>
            </div>
          </form>

          <div className="space-y-9">
            <section>
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-slate-100">Pinned</h2>
                {!searchTerm.trim() && apps.length > PINNED_LIMIT && (
                  <button
                    type="button"
                    onClick={() => setShowAllApps((current) => !current)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/[0.09]"
                  >
                    {showAllApps ? 'Menos apps' : 'All apps'}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {pinnedApps.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.03] px-5 py-10 text-center">
                  <p className="text-sm font-medium text-slate-100">Nenhum app encontrado</p>
                  <p className="mt-1 text-xs text-slate-400">Tente buscar por nome, página ou identificador.</p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-4 sm:gap-x-3">
                  {pinnedApps.map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => openSelectedApp(app.id)}
                      className="group flex flex-col items-center gap-3 rounded-3xl px-3 py-3 text-center transition-all hover:bg-white/[0.06] focus-visible:bg-white/[0.06]"
                    >
                      <div className="flex h-14 w-14 items-center justify-center rounded-[18px] border border-white/8 bg-white/[0.05] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-transform duration-200 group-hover:scale-[1.04]">
                        {app.icon && <app.icon className="h-7 w-7" style={{ color: app.iconColor || '#ffffff' }} />}
                      </div>
                      <span className="line-clamp-2 text-[12px] font-medium leading-tight text-slate-100">
                        {app.title}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section>
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-slate-100">Recommended</h2>
                {!searchTerm.trim() && recommendedApps.length > 0 && apps.length > RECOMMENDED_LIMIT && (
                  <button
                    type="button"
                    onClick={() => setShowMoreRecommended((current) => !current)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/[0.09]"
                  >
                    {showMoreRecommended ? 'Menos' : 'More'}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {recommendedApps.map((app) => {
                  const isRecent = recentAppIds.includes(app.id);

                  return (
                    <button
                      key={`recommended-${app.id}`}
                      type="button"
                      onClick={() => openSelectedApp(app.id)}
                      className="group flex items-center gap-3 rounded-2xl border border-transparent bg-white/[0.03] px-3 py-3 text-left transition-all hover:border-white/8 hover:bg-white/[0.06] focus-visible:border-white/10 focus-visible:bg-white/[0.06]"
                    >
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-white/[0.06]">
                        {app.icon && <app.icon className="h-5 w-5" style={{ color: app.iconColor || '#ffffff' }} />}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-100">{app.title}</p>
                        <p className="truncate text-xs text-slate-400">
                          {isRecent ? 'Usado recentemente' : 'Acesso rápido ao módulo'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

            </section>
          </div>
        </div>

        <div className="relative flex items-center justify-between gap-3 border-t border-white/8 bg-white/[0.04] px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-blue-500 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(37,99,235,0.28)]">
              {userDisplayName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-100">{userDisplayName}</p>
              <p className="truncate text-xs text-slate-400">
                {footerProfileLabel} · {userEmail}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => logout()}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-300 transition-colors hover:bg-white/[0.08] hover:text-white"
            title="Sair"
            aria-label="Sair"
          >
            <Power className="h-[18px] w-[18px]" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
