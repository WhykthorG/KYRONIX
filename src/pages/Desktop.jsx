import React, { useState, useEffect, useCallback, useMemo, useRef, Suspense } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import { School, RefreshCw, LayoutGrid, Info, Plus } from 'lucide-react';
import Window from '@/components/desktop/Window';
import Taskbar from '@/components/desktop/Taskbar';
import StartMenu from '@/components/desktop/StartMenu';
import DesktopIcon from '@/components/desktop/DesktopIcon';
import NotificationBar from '@/components/desktop/NotificationBar';
import GlobalSearchBar from '@/components/desktop/GlobalSearchBar';
import DesktopIdleOverlay from '@/components/desktop/DesktopIdleOverlay';
import ChatHub from '@/components/chat/ChatHub';
import appRegistry from '@/lib/appRegistry';
import { Loader2 as PageLoader } from 'lucide-react';
import { useIsMobile } from '@/hooks/useIsMobile';
import { useUserInactivity } from '@/hooks/useUserInactivity';
import MobileShell from '@/components/desktop/MobileShell';
import { usePermissions } from '@/components/hooks/usePermissions';
import { useAuth } from '@/lib/AuthContext';
import { canAccessPage } from '@/lib/contracts/access';
import desktopWallpaper from '@/img/Liquid Glass Purple upscaled.png';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
  ContextMenuShortcut,
} from "@/components/ui/context-menu";
import { getAppsForProfile, getAppById } from '@/lib/appManifest';
import { useDesktopShellStore } from '@/lib/stores/desktopShellStore';
import {
  fetchWorkspaceState,
  upsertWorkspaceState,
  readLegacyLocalWorkspace,
  filterWorkspaceForProfile,
  normalizeWindowsForShell,
  serializeWindowsForStorage,
} from '@/lib/workspaceStateClient';

const DESKTOP_IDLE_TIMEOUT_MS = 90_000;

export default function Desktop() {
  const location = useLocation();
  const navigate = useNavigate();
  const { profileType } = usePermissions();
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const queryClient = useQueryClient();
  const windows = useDesktopShellStore((s) => s.windows);
  const openWindow = useDesktopShellStore((s) => s.openWindow);
  const closeWindow = useDesktopShellStore((s) => s.closeWindow);
  const minimizeWindow = useDesktopShellStore((s) => s.minimizeWindow);
  const focusWindow = useDesktopShellStore((s) => s.focusWindow);
  const toggleAlwaysOnTop = useDesktopShellStore((s) => s.toggleAlwaysOnTop);
  const pruneWindowsNotAllowed = useDesktopShellStore((s) => s.pruneWindowsNotAllowed);
  const loadWorkspace = useDesktopShellStore((s) => s.loadWorkspace);
  const resetShell = useDesktopShellStore((s) => s.resetShell);
  const [hydrationDone, setHydrationDone] = useState(false);
  const [startOpen, setStartOpen] = useState(false);
  const [searchActivated, setSearchActivated] = useState(false);
  const [globalSearchToggleKey, setGlobalSearchToggleKey] = useState(0);
  const [globalSearchUiOpen, setGlobalSearchUiOpen] = useState(false);
  const [time, setTime] = useState('');
  const [systemInfoOpen, setSystemInfoOpen] = useState(false);
  const desktopRef = useRef(null);
  const windowLayerRef = useRef(null);
  const startButtonRef = useRef(null);
  const [containerSize, setContainerSize] = useState({ 
    width: typeof window !== 'undefined' ? window.innerWidth : 1024, 
    height: typeof window !== 'undefined' ? window.innerHeight - 88 : 768 
  });
  const {
    isIdle: idleModeActive,
    idleSince,
    markActive: resumeFromIdle,
  } = useUserInactivity({
    timeoutMs: DESKTOP_IDLE_TIMEOUT_MS,
    disabled: isMobile || !hydrationDone,
  });

  // Filter available apps by role
  const canAccessApp = useCallback(
    (app) => Boolean(profileType) && canAccessPage(profileType, app.page),
    [profileType]
  );
  const APPS = useMemo(
    () => (profileType ? getAppsForProfile(profileType, canAccessPage) : []),
    [profileType]
  );
  const allowedAppIds = useMemo(() => new Set(APPS.map((app) => app.id)), [APPS]);
  const appsById = useMemo(
    () => Object.fromEntries(APPS.map((app) => [app.id, app])),
    [APPS]
  );
  const desktopIconsTopInset = 56;
  const desktopTopInset = 112;

  const [desktopAppsIds, setDesktopAppsIds] = useState([]);
  const [pinnedAppsIds, setPinnedAppsIds] = useState([]);
  const [iconPositions, setIconPositions] = useState({});

  useEffect(() => {
    setHydrationDone(false);
  }, [user?.id]);

  useEffect(() => {
    if (user?.id) return;
    resetShell();
  }, [user?.id, resetShell]);

  const { data: remoteWorkspace, isFetched: workspaceFetched } = useQuery({
    queryKey: ['workspace-state', user?.id],
    queryFn: async () => {
      try {
        return await fetchWorkspaceState(user.id);
      } catch (e) {
        console.warn(
          '[workspace-state] Falha ao carregar (aplique migration_workspace_state.sql no Supabase se necessário).',
          e
        );
        return null;
      }
    },
    enabled: Boolean(user?.id && !isMobile),
    staleTime: 60_000,
  });

  useEffect(() => {
    if (
      !user?.id ||
      isMobile ||
      !profileType ||
      !workspaceFetched ||
      hydrationDone ||
      APPS.length === 0
    ) {
      return;
    }

    let cancelled = false;

    (async () => {
      let state = remoteWorkspace;
      if (!state) {
        const legacy = readLegacyLocalWorkspace();
        if (legacy) {
          state = filterWorkspaceForProfile(legacy, allowedAppIds);
          try {
            await upsertWorkspaceState(user.id, state);
          } catch {
            /* migração best-effort */
          }
        }
      }

      if (cancelled) return;

      if (state) {
        const filtered = filterWorkspaceForProfile(state, allowedAppIds);
        setDesktopAppsIds(
          filtered.desktopShortcuts.length > 0 ? filtered.desktopShortcuts : APPS.map((a) => a.id)
        );
        setPinnedAppsIds(filtered.taskbarPins);
        setIconPositions(filtered.iconPositions);
        loadWorkspace(normalizeWindowsForShell(filtered.windows), filtered.activeWindowId);
      } else {
        setDesktopAppsIds(APPS.map((a) => a.id));
        setPinnedAppsIds([]);
        setIconPositions({});
        loadWorkspace([], null);
      }

      setHydrationDone(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [
    user?.id,
    isMobile,
    profileType,
    workspaceFetched,
    remoteWorkspace,
    allowedAppIds,
    APPS,
    loadWorkspace,
    hydrationDone,
  ]);

  useEffect(() => {
    if (!hydrationDone || desktopAppsIds.length > 0 || APPS.length === 0) return;
    setDesktopAppsIds(APPS.map((a) => a.id));
  }, [APPS, desktopAppsIds.length, hydrationDone]);

  useEffect(() => {
    if (!profileType || !hydrationDone) return;
    setDesktopAppsIds((prev) => prev.filter((id) => allowedAppIds.has(id)));
    setPinnedAppsIds((prev) => prev.filter((id) => allowedAppIds.has(id)));
    pruneWindowsNotAllowed(allowedAppIds);
  }, [allowedAppIds, profileType, hydrationDone, pruneWindowsNotAllowed]);

  useEffect(() => {
    if (!user?.id || isMobile || !hydrationDone) return;

    const t = setTimeout(() => {
      const ws = useDesktopShellStore.getState();
      upsertWorkspaceState(user.id, {
        desktopShortcuts: desktopAppsIds,
        taskbarPins: pinnedAppsIds,
        iconPositions,
        windows: serializeWindowsForStorage(ws.windows),
        activeWindowId: ws.activeWindowId,
      }).catch(() => {});
    }, 850);

    return () => clearTimeout(t);
  }, [
    user?.id,
    isMobile,
    hydrationDone,
    desktopAppsIds,
    pinnedAppsIds,
    iconPositions,
    windows,
  ]);

  const CELL_W = 96;
  const CELL_H = 104;
  const PADDING = 16;
  const FREEFORM_PADDING = 8;
  const ICON_BOX_W = 88;
  const ICON_BOX_H = 96;

  // Grid constraints: user wants strictly 6 rows per column
  const maxRows = 6;

  const maxCols = useMemo(() => {
    if (containerSize.width <= 0) return 8; // fallback
    return Math.max(2, Math.floor((containerSize.width - PADDING) / CELL_W));
  }, [containerSize.width]);

  // Observe container size changes
  useEffect(() => {
    const el = desktopRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setContainerSize({ width, height });
      }
    });
    ro.observe(el);
    // Set initial size
    setContainerSize({ width: el.clientWidth, height: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  const getDefaultPositions = useCallback((apps) => {
    const positions = {};
    apps.forEach((app, index) => {
      const col = Math.floor(index / maxRows);
      const row = index % maxRows;
      positions[app.id] = { col, row };
    });
    return positions;
  }, []);

  const cellToPixel = (col, row) => ({
    x: col * CELL_W + PADDING,
    y: row * CELL_H + PADDING,
  });

  const isFreeformPosition = (position) => (
    position
    && Number.isFinite(position.x)
    && Number.isFinite(position.y)
  );

  const isGridPosition = (position) => (
    position
    && Number.isFinite(position.col)
    && Number.isFinite(position.row)
  );

  const clampFreePosition = useCallback((pixelPos) => ({
    x: Math.min(
      Math.max(pixelPos.x, FREEFORM_PADDING),
      Math.max(FREEFORM_PADDING, containerSize.width - ICON_BOX_W - FREEFORM_PADDING)
    ),
    y: Math.min(
      Math.max(pixelPos.y, FREEFORM_PADDING),
      Math.max(FREEFORM_PADDING, containerSize.height - ICON_BOX_H - FREEFORM_PADDING)
    ),
  }), [containerSize.height, containerSize.width]);

  const computedPositions = useMemo(() => {
    const finalPositions = {};
    const gridManagedIds = [];

    desktopAppsIds.forEach((id) => {
      const userPos = iconPositions[id];
      if (isFreeformPosition(userPos)) {
        finalPositions[id] = clampFreePosition(userPos);
        return;
      }
      gridManagedIds.push(id);
    });

    const defaults = getDefaultPositions(
      gridManagedIds.map((id) => getAppById(id)).filter(Boolean)
    );
    const finalGridPositions = {};
    const occupied = new Set();

    gridManagedIds.forEach(id => {
      const userPos = iconPositions[id];
      let preferred = defaults[id] || { col: 0, row: 0 };

      if (isGridPosition(userPos)) {
        preferred = {
          col: Math.max(0, Math.min(userPos.col, maxCols - 1)),
          row: Math.max(0, Math.min(userPos.row, maxRows - 1)),
        };
      }

      let { col, row } = preferred;

      if (occupied.has(`${col},${row}`)) {
        let r = 0, c = col;
        while(occupied.has(`${c},${r}`)) {
          r++;
          if (r >= maxRows) { r = 0; c++; }
        }
        col = c;
        row = r;
      }

      finalGridPositions[id] = { col, row };
      occupied.add(`${col},${row}`);
    });

    Object.keys(finalGridPositions).forEach((id) => {
      finalPositions[id] = cellToPixel(finalGridPositions[id].col, finalGridPositions[id].row);
    });

    return finalPositions;
  }, [clampFreePosition, desktopAppsIds, getDefaultPositions, iconPositions, maxCols]);

  const handlePositionChange = (appId, pixelPos) => {
    setIconPositions((prev) => ({
      ...prev,
      [appId]: clampFreePosition(pixelPos),
    }));
  };

  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setTime(d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!idleModeActive) return;

    setStartOpen(false);
    setSystemInfoOpen(false);
  }, [idleModeActive]);

  const triggerGlobalSearch = useCallback(() => {
    setSearchActivated(true);
    setStartOpen(false);
    setGlobalSearchToggleKey((current) => current + 1);
  }, []);

  useEffect(() => {
    const handleGlobalShortcut = (event) => {
      if (!(event.ctrlKey || event.metaKey)) {
        return;
      }

      const normalizedKey = event.key.toLowerCase();

      if (normalizedKey === 'k') {
        event.preventDefault();
        setSearchActivated(true);
        setStartOpen((current) => !current);
        return;
      }

      if (normalizedKey === 'g') {
        event.preventDefault();
        triggerGlobalSearch();
      }
    };

    window.addEventListener('keydown', handleGlobalShortcut);
    return () => window.removeEventListener('keydown', handleGlobalShortcut);
  }, [triggerGlobalSearch]);

  const openApp = useCallback(
    (appId, appProps, context) => {
      const app = getAppById(appId);
      if (!app || !canAccessApp(app)) return;
      setStartOpen(false);
      openWindow(appId, appProps, context);
    },
    [canAccessApp, openWindow]
  );

  useEffect(() => {
    const requestedAppId = location.state?.desktopOpenAppId;
    if (!requestedAppId) return;

    openApp(requestedAppId, location.state?.desktopOpenAppProps || undefined);
    navigate('/Desktop', { replace: true, state: {} });
  }, [location.state, navigate, openApp]);

  const removeShortcut = (id) => {
    setDesktopAppsIds(prev => prev.filter(appId => appId !== id));
  };

  const togglePinTaskbar = (id) => {
    setPinnedAppsIds(prev => 
      prev.includes(id) ? prev.filter(appId => appId !== id) : [...prev, id]
    );
  };

  const taskClick = (id) => {
    const win = windows.find(w => w.id === id);
    if (!win) return;
    win.focused && !win.minimized ? minimizeWindow(id) : focusWindow(id);
  };

  const toggleTaskMinimize = (id) => {
    const win = windows.find((item) => item.id === id);
    if (!win) return;
    if (win.minimized) {
      focusWindow(id);
      return;
    }
    minimizeWindow(id);
  };

  const openTaskbarWindows = windows.map(w => {
    const app = getAppById(w.appId);
    return { ...w, title: app?.title, icon: app?.icon, iconColor: app?.iconColor, isPinned: false, isOpen: true };
  });

  const pinnedTaskbarItems = pinnedAppsIds
    .filter((id) => allowedAppIds.has(id))
    .filter((id) => !windows.some((w) => w.appId === id))
    .map(id => {
      const app = getAppById(id);
      return { id, title: app?.title, icon: app?.icon, iconColor: app?.iconColor, isPinned: true, focused: false, minimized: false, isOpen: false };
    });

  const allTaskbarItems = [...pinnedTaskbarItems, ...openTaskbarWindows];

  const handleRefreshData = () => {
    queryClient.invalidateQueries();
  };

  const handleRearrangeIcons = () => {
    const orderedIds = [...desktopAppsIds]
      .filter((id) => allowedAppIds.has(id))
      .sort((leftId, rightId) => {
        const leftPos = computedPositions[leftId] || { x: 0, y: 0 };
        const rightPos = computedPositions[rightId] || { x: 0, y: 0 };
        return leftPos.x - rightPos.x || leftPos.y - rightPos.y || leftId.localeCompare(rightId);
      });

    const alignedPositions = {};
    orderedIds.forEach((id, index) => {
      alignedPositions[id] = {
        col: Math.floor(index / maxRows),
        row: index % maxRows,
      };
    });

    setIconPositions(alignedPositions);
  };

  if (isMobile) {
    return <MobileShell apps={APPS} />;
  }

  return (
    <ContextMenu>
      <div
        className="fixed inset-0 overflow-hidden select-none"
        style={{
          backgroundImage: `url(${desktopWallpaper})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <NotificationBar onOpenApp={openApp} />
        <GlobalSearchBar
          appsById={appsById}
          profileType={profileType}
          searchEnabled={searchActivated}
          enableShortcut={false}
          showShortcutHint
          shortcutTriggerKey="g"
          shortcutKeyLabel="Ctrl G"
          toggleRequestKey={globalSearchToggleKey}
          hidden={startOpen || idleModeActive || !globalSearchUiOpen}
          forceClosed={startOpen || idleModeActive}
          topOffset={48}
          user={user}
          onActivate={() => setSearchActivated(true)}
          onUiOpenChange={setGlobalSearchUiOpen}
          onOpenResult={(appId, appProps) => {
            setStartOpen(false);
            openApp(appId, appProps);
          }}
        />

        {/* This trigger covers the desktop area for custom context menu */}
        <ContextMenuTrigger className="block w-full h-full relative z-0">
          <div
            ref={desktopRef}
            className="absolute inset-x-0 bottom-12 overflow-hidden"
            style={{ left: 0, top: desktopIconsTopInset }}
          >
            {desktopAppsIds.filter((id) => allowedAppIds.has(id)).map(id => {
              const app = getAppById(id);
              if (!app) return null;
              return (
                <DesktopIcon
                  key={app.id}
                  app={app}
                  onOpen={openApp}
                  // @ts-ignore
                  onRemove={() => removeShortcut(app.id)}
                  onPin={() => togglePinTaskbar(app.id)}
                  isPinned={pinnedAppsIds.includes(app.id)}
                  initialPosition={computedPositions[app.id] || { x: 8, y: 8 }}
                  onPositionChange={handlePositionChange}
                  dragConstraintsRef={desktopRef}
                />
              );
            })}
          </div>

          <div ref={windowLayerRef} className="absolute inset-x-0 bottom-12 pointer-events-none z-10" style={{ top: desktopTopInset }}>
            <AnimatePresence>
              {windows.map(win => {
                const app = getAppById(win.appId);
                if (!app) return null;
                return (
                  <Window
                    key={win.id}
                    id={win.id}
                    title={app.title}
                    icon={app.icon}
                    iconColor={app.iconColor}
                    zIndex={win.zIndex}
                    boundsRef={windowLayerRef}
                    // @ts-ignore
                    alwaysOnTop={win.alwaysOnTop}
                    minimized={win.minimized}
                    onClose={() => closeWindow(win.id)}
                    onMinimize={() => minimizeWindow(win.id)}
                    onFocus={() => focusWindow(win.id)}
                  >
                    <Suspense fallback={
                      <div className="flex items-center justify-center h-full bg-slate-50">
                        <PageLoader className="w-6 h-6 text-indigo-500 animate-spin" />
                      </div>
                    }>
                      {(() => {
                        const PageComponent = appRegistry[app.page];
                        return PageComponent
                          ? (
                            <PageComponent
                              {...(win.appProps || {})}
                              openApp={openApp}
                              closeWindow={closeWindow}
                              desktopWindowId={win.id}
                            />
                          )
                          : <div className="p-8 text-center text-slate-500">Módulo não encontrado</div>;
                      })()}
                    </Suspense>
                  </Window>
                );
              })}
            </AnimatePresence>
          </div>

          <ChatHub />
        </ContextMenuTrigger>

        {/* Start Menu Overlay - ABOVE the trigger, SAME level as taskbar coordinating z-index manually */}
        <AnimatePresence>
          {startOpen && (
            <div key="start-menu-floating" className="fixed inset-0 pointer-events-none z-[10000]">
              <div className="pointer-events-auto w-full h-full relative">
                <StartMenu
                  apps={APPS}
                  onOpenApp={openApp}
                  onClose={() => setStartOpen(false)}
                  startButtonRef={startButtonRef}
                  profileType={profileType}
                  user={user}
                />
              </div>
            </div>
          )}
        </AnimatePresence>

        <Taskbar
          openWindows={allTaskbarItems}
          onTaskClick={taskClick}
          onStartClick={() => setStartOpen(o => !o)}
          // @ts-ignore
          onCloseTask={closeWindow}
          onMinimizeTask={toggleTaskMinimize}
          onToggleAlwaysOnTop={toggleAlwaysOnTop}
          onUnpinTask={togglePinTaskbar}
          onOpenApp={openApp}
          onSearchClick={triggerGlobalSearch}
          searchOpen={globalSearchUiOpen}
          startOpen={startOpen}
          currentTime={time}
          startButtonRef={startButtonRef}
        />

        <DesktopIdleOverlay
          active={idleModeActive}
          currentTime={time}
          idleSince={idleSince}
          profileType={profileType}
          user={user}
          onResume={resumeFromIdle}
        />
      </div>

      {/* @ts-ignore - shadcn wrappers typing in JS */}
      <ContextMenuContent className="w-56 bg-white/5 backdrop-blur-2xl border-white/10 text-white rounded-xl shadow-2xl overflow-hidden p-1 shadow-black/50">
        {/* @ts-ignore - shadcn wrappers typing in JS */}
        <ContextMenuItem onClick={() => setStartOpen(true)} className="hover:bg-white/10 cursor-pointer focus:bg-white/20 p-2 rounded-lg m-1 transition-all">
          <Plus className="w-4 h-4 mr-2 text-indigo-400" />
          Novo Atalho
          {/* @ts-ignore - shadcn wrappers typing in JS */}
          <ContextMenuShortcut>Start</ContextMenuShortcut>
        </ContextMenuItem>
        
        {/* @ts-ignore - shadcn wrappers typing in JS */}
        <ContextMenuSeparator className="bg-white/10 mx-1" />

        {/* @ts-ignore - shadcn wrappers typing in JS */}
        <ContextMenuItem onClick={handleRefreshData} className="hover:bg-white/10 cursor-pointer focus:bg-white/20 p-2 rounded-lg m-1 transition-all">
          <RefreshCw className="w-4 h-4 mr-2 text-emerald-400" />
          Atualizar Área de Trabalho
          {/* @ts-ignore - shadcn wrappers typing in JS */}
          <ContextMenuShortcut>F5</ContextMenuShortcut>
        </ContextMenuItem>
        
        {/* @ts-ignore - shadcn wrappers typing in JS */}
        <ContextMenuItem onClick={handleRearrangeIcons} className="hover:bg-white/10 cursor-pointer focus:bg-white/20 p-2 rounded-lg m-1 transition-all">
          <LayoutGrid className="w-4 h-4 mr-2 text-blue-400" />
          Organizar Ícones
        </ContextMenuItem>

        {/* @ts-ignore - shadcn wrappers typing in JS */}
        <ContextMenuSeparator className="bg-white/10 mx-1" />
        
        {/* @ts-ignore - shadcn wrappers typing in JS */}
        <ContextMenuItem onClick={() => setSystemInfoOpen(true)} className="hover:bg-white/10 cursor-pointer focus:bg-white/20 p-2 rounded-lg m-1 transition-all">
          <Info className="w-4 h-4 mr-2 text-slate-400" />
          Sobre o Sistema
        </ContextMenuItem>
      </ContextMenuContent>

      <Dialog open={systemInfoOpen} onOpenChange={setSystemInfoOpen}>
        {/* @ts-ignore - shadcn wrappers typing in JS */}
        <DialogContent className="bg-slate-900/90 backdrop-blur-3xl border-slate-700 text-white sm:max-w-[425px] rounded-3xl overflow-hidden shadow-2xl shadow-black">
          {/* @ts-ignore - shadcn wrappers typing in JS */}
          <DialogHeader>
            <div className="mx-auto w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl flex items-center justify-center mb-4 shadow-xl shadow-indigo-500/20 rotate-3">
              <School className="w-8 h-8 text-white" />
            </div>
            {/* @ts-ignore - shadcn wrappers typing in JS */}
            <DialogTitle className="text-center text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Project WG
            </DialogTitle>
            {/* @ts-ignore - shadcn wrappers typing in JS */}
            <DialogDescription className="text-center text-slate-400">
              Sistema Integrado de Gestão Escolar
            </DialogDescription>
          </DialogHeader>
          <div className="mt-6 space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/5 border border-white/10 p-4 rounded-2xl">
                <span className="text-slate-500 block text-[10px] uppercase tracking-wider mb-1">Versão</span>
                <span className="font-mono text-indigo-300">1.0.0</span>
              </div>
              <div className="bg-white/5 border border-white/10 p-4 rounded-2xl">
                <span className="text-slate-500 block text-[10px] uppercase tracking-wider mb-1">Status</span>
                <span className="text-emerald-400 font-medium">Online</span>
              </div>
            </div>
            <div className="bg-white/5 border border-white/10 p-4 rounded-2xl space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Arquitetura</span>
                <span className="text-slate-300">React + Vite</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Core Engine</span>
                <span className="text-slate-300">Supabase DB</span>
              </div>
            </div>
            <p className="text-center text-[11px] text-slate-500 pt-4 italic">
              "Eficiência e inovação na ponta dos seus dedos"
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </ContextMenu>
  );
}
