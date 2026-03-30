import React, { useState, useEffect, useCallback, useMemo, useRef, Suspense } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useQueryClient } from '@tanstack/react-query';
import {
  LayoutDashboard, GraduationCap, Users, School, BookOpen,
  ClipboardList, Clock, FileText, Calendar, MessageSquare,
  Library, BarChart3, Settings, Target, Shield, BookMarked,
  RefreshCw, LayoutGrid, Info, Plus
} from 'lucide-react';
import Window from '@/components/desktop/Window';
import Taskbar from '@/components/desktop/Taskbar';
import StartMenu from '@/components/desktop/StartMenu';
import DesktopIcon from '@/components/desktop/DesktopIcon';
import NotificationBar from '@/components/desktop/NotificationBar';
import ChatHub from '@/components/chat/ChatHub';
import appRegistry from '@/lib/appRegistry';
import { Loader2 as PageLoader } from 'lucide-react';
import { useIsMobile } from '@/hooks/useIsMobile';
import MobileShell from '@/components/desktop/MobileShell';
import { usePermissions } from '@/components/hooks/usePermissions';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
  ContextMenuShortcut,
} from "@/components/ui/context-menu";

const ALL_APPS = [
  { id: 'dashboard',       title: 'Dashboard',        icon: LayoutDashboard, iconColor: '#6366f1', bgColor: '#1e1b4b', page: 'Dashboard',        roles: ['coordenador', 'secretario', 'administrador'] },
  { id: 'students',        title: 'Alunos',           icon: GraduationCap,   iconColor: '#10b981', bgColor: '#064e3b', page: 'Students',         roles: ['coordenador', 'secretario', 'administrador', 'professor'] },
  { id: 'teachers',        title: 'Professores',      icon: Users,           iconColor: '#f59e0b', bgColor: '#451a03', page: 'Teachers',         roles: ['coordenador', 'secretario', 'administrador'] },
  { id: 'classes',         title: 'Turmas',           icon: School,          iconColor: '#3b82f6', bgColor: '#1e3a5f', page: 'Classes',          roles: ['coordenador', 'secretario', 'administrador', 'professor'] },
  { id: 'subjects',        title: 'Disciplinas',      icon: BookOpen,        iconColor: '#8b5cf6', bgColor: '#2e1065', page: 'Subjects',         roles: ['coordenador', 'secretario', 'administrador'] },
  { id: 'grades',          title: 'Notas',            icon: ClipboardList,   iconColor: '#ec4899', bgColor: '#500724', page: 'Grades',           roles: ['aluno', 'professor', 'coordenador', 'secretario', 'administrador'] },
  { id: 'attendance',      title: 'Frequência',       icon: Clock,           iconColor: '#06b6d4', bgColor: '#083344', page: 'Attendance',       roles: ['aluno', 'professor', 'coordenador', 'secretario', 'administrador'] },
  { id: 'assignments',     title: 'Atividades',       icon: FileText,        iconColor: '#f97316', bgColor: '#431407', page: 'Assignments',      roles: ['aluno', 'professor', 'coordenador', 'administrador'] },
  { id: 'schoolcalendar',  title: 'Cal. Escolar',     icon: Calendar,        iconColor: '#84cc16', bgColor: '#1a2e05', page: 'SchoolCalendar',   roles: ['aluno', 'professor', 'coordenador', 'secretario', 'administrador'] },
  { id: 'teachercalendar', title: 'Cal. Professor',   icon: Calendar,        iconColor: '#a3e635', bgColor: '#1a2e05', page: 'TeacherCalendar',  roles: ['professor', 'coordenador'] },
  { id: 'messages',        title: 'Comunicados',      icon: MessageSquare,   iconColor: '#22d3ee', bgColor: '#0c2233', page: 'Messages',         roles: ['aluno', 'professor', 'coordenador', 'secretario', 'administrador'] },
  { id: 'library',         title: 'Biblioteca',       icon: Library,         iconColor: '#a78bfa', bgColor: '#1e0a4b', page: 'LibraryPage',      roles: ['aluno', 'professor', 'coordenador', 'secretario', 'administrador'] },
  { id: 'reports',         title: 'Relatórios',       icon: BarChart3,       iconColor: '#fb923c', bgColor: '#431407', page: 'Reports',          roles: ['coordenador', 'secretario', 'administrador'] },
  { id: 'diary',           title: 'Diário',           icon: BookMarked,      iconColor: '#34d399', bgColor: '#022c22', page: 'Diary',            roles: ['professor', 'coordenador', 'administrador'] },
  { id: 'goals',           title: 'Metas',            icon: Target,          iconColor: '#f472b6', bgColor: '#500724', page: 'StudentGoals',     roles: ['aluno'] },
  { id: 'teacherportal',   title: 'Portal Prof.',     icon: Users,           iconColor: '#fde68a', bgColor: '#3b1c08', page: 'TeacherPortal',    roles: ['professor', 'coordenador', 'administrador'] },
  { id: 'academicrecord',  title: 'Reg. Acadêmico',   icon: ClipboardList,   iconColor: '#67e8f9', bgColor: '#0c2233', page: 'AcademicRecord',   roles: ['professor', 'coordenador', 'secretario', 'administrador'] },
  { id: 'teacherhomework', title: 'Tarefas (Prof)',    icon: BookMarked,      iconColor: '#fcd34d', bgColor: '#3b2000', page: 'TeacherHomework',  roles: ['professor', 'coordenador', 'administrador'] },
  { id: 'studenthomework', title: 'Minhas Tarefas',   icon: BookMarked,      iconColor: '#86efac', bgColor: '#052e16', page: 'StudentHomework',  roles: ['aluno'] },
  { id: 'registration',    title: 'Cadastro',         icon: GraduationCap,   iconColor: '#6ee7b7', bgColor: '#064e3b', page: 'Registration',     roles: ['coordenador', 'secretario', 'administrador'] },
  { id: 'users',           title: 'Usuários',         icon: Shield,          iconColor: '#fbbf24', bgColor: '#451a03', page: 'UserManagement',   roles: ['coordenador', 'secretario', 'administrador'] },
  { id: 'settings',        title: 'Configurações',    icon: Settings,        iconColor: '#94a3b8', bgColor: '#1e293b', page: 'SettingsPage',     roles: ['coordenador', 'secretario', 'administrador'] },
];

const getApp = (id) => ALL_APPS.find(a => a.id === id);

export default function Desktop() {
  const { profileType } = usePermissions();
  const isMobile = useIsMobile();
  const queryClient = useQueryClient();
  const [windows, setWindows] = useState([]);
  const [zCounter, setZCounter] = useState(100);
  const [startOpen, setStartOpen] = useState(false);
  const [time, setTime] = useState('');
  const [systemInfoOpen, setSystemInfoOpen] = useState(false);
  const desktopRef = useRef(null);
  const [containerSize, setContainerSize] = useState({ 
    width: typeof window !== 'undefined' ? window.innerWidth : 1024, 
    height: typeof window !== 'undefined' ? window.innerHeight - 88 : 768 
  });

  // Filter available apps by role
  const canAccessApp = useCallback(
    (app) => Boolean(profileType) && app.roles.includes(profileType),
    [profileType]
  );
  const APPS = useMemo(() => ALL_APPS.filter(canAccessApp), [canAccessApp]);
  const allowedAppIds = useMemo(() => new Set(APPS.map((app) => app.id)), [APPS]);

  // ── Mobile layout ──────────────────────────────────────────
  if (isMobile) return <MobileShell apps={APPS} />;

  // Dynamic Desktop Shortcuts State
  const [desktopAppsIds, setDesktopAppsIds] = useState(() => {
    try {
      const saved = localStorage.getItem('edu_desktop_shortcuts_v1');
      if (saved) return JSON.parse(saved);
    } catch {}
    // Default: use all available APPS for current role
    return APPS.map(a => a.id);
  });

  // Since APPS can load asynchronously based on auth, sync with defaults if empty
  useEffect(() => {
    if (desktopAppsIds.length === 0 && APPS.length > 0) {
      setDesktopAppsIds(APPS.map(a => a.id));
    }
  }, [APPS, desktopAppsIds.length]);

  // Enforce role permissions over persisted shortcuts/pins/windows.
  useEffect(() => {
    if (!profileType) return;
    setDesktopAppsIds((prev) => prev.filter((id) => allowedAppIds.has(id)));
    setPinnedAppsIds((prev) => prev.filter((id) => allowedAppIds.has(id)));
    setWindows((prev) => prev.filter((w) => allowedAppIds.has(w.id)));
  }, [allowedAppIds, profileType]);

  useEffect(() => {
    localStorage.setItem('edu_desktop_shortcuts_v1', JSON.stringify(desktopAppsIds));
  }, [desktopAppsIds]);

  // Taskbar Pinned Apps State
  const [pinnedAppsIds, setPinnedAppsIds] = useState(() => {
    try {
      const saved = localStorage.getItem('edu_taskbar_pinned_v1');
      if (saved) return JSON.parse(saved);
    } catch {}
    return []; // Empty by default
  });

  useEffect(() => {
    localStorage.setItem('edu_taskbar_pinned_v1', JSON.stringify(pinnedAppsIds));
  }, [pinnedAppsIds]);

  const CELL_W = 96;
  const CELL_H = 104;
  const PADDING = 16;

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

  const pixelToCell = (x, y) => ({
    col: Math.round((x - PADDING) / CELL_W),
    row: Math.round((y - PADDING) / CELL_H),
  });

  const cellToPixel = (col, row) => ({
    x: col * CELL_W + PADDING,
    y: row * CELL_H + PADDING,
  });

  const [iconPositions, setIconPositions] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('desktop_icon_positions_v4') || '{}');
    } catch {}
    return {};
  });

  const computedPositions = useMemo(() => {
    const defaults = getDefaultPositions(desktopAppsIds.map(id => getApp(id)).filter(Boolean));
    const finalPositions = {};
    const occupied = new Set();
    
    // 1. Place user-defined overrides first
    desktopAppsIds.forEach(id => {
      const userPos = iconPositions[id];
      if (userPos && userPos.col !== undefined && userPos.row !== undefined) {
        if (!occupied.has(`${userPos.col},${userPos.row}`)) {
          finalPositions[id] = userPos;
          occupied.add(`${userPos.col},${userPos.row}`);
        }
      }
    });
    
    // 2. Place remaining defaults, searching for next free slot if conflict
    desktopAppsIds.forEach(id => {
      if (finalPositions[id]) return; // already placed
      let { col, row } = defaults[id] || { col: 0, row: 0 };
      
      if (occupied.has(`${col},${row}`)) {
        let r = 0, c = col;
        while(occupied.has(`${c},${r}`)) {
          r++;
          if (r >= maxRows) { r = 0; c++; }
        }
        col = c;
        row = r;
      }
      finalPositions[id] = { col, row };
      occupied.add(`${col},${row}`);
    });
    
    // convert matrix cells to pixel offsets
    const pxPositions = {};
    Object.keys(finalPositions).forEach(id => {
      pxPositions[id] = cellToPixel(finalPositions[id].col, finalPositions[id].row);
    });
    return pxPositions;
  }, [desktopAppsIds, iconPositions, getDefaultPositions]);

  const handlePositionChange = (appId, pixelPos) => {
    setIconPositions(prev => {
      const rawCell = pixelToCell(pixelPos.x, pixelPos.y);
      // Clamp to visible grid bounds
      const cell = {
        col: Math.max(0, Math.min(rawCell.col, maxCols - 1)),
        row: Math.max(0, Math.min(rawCell.row, maxRows - 1)),
      };
      
      const allPos = getDefaultPositions(desktopAppsIds.map(id => getApp(id)).filter(Boolean));
      // Construct accurate occupied set for ALL OTHER items considering overrides
      const tempOccupied = new Set();
      desktopAppsIds.forEach(id => {
        if (id === appId) return; // Ignore the one being dropped
        const p = prev[id] || allPos[id];
        if (p) tempOccupied.add(`${p.col},${p.row}`);
      });

      let found = null;
      const visited = new Set();
      const queue = [{ col: cell.col, row: cell.row }];
      while (queue.length > 0) {
        const { col, row } = queue.shift();
        const key = `${col},${row}`;
        if (visited.has(key)) continue;
        visited.add(key);
        // Clamp search within visible bounds
        if (col >= 0 && row >= 0 && col < maxCols && row < maxRows && !tempOccupied.has(key)) {
          found = { col, row };
          break;
        }
        for (const [dc, dr] of [[0,1],[0,-1],[1,0],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]]) {
          const nc = col + dc;
          const nr = row + dr;
          if (nc >= 0 && nr >= 0 && nc < maxCols && nr < maxRows) {
            queue.push({ col: nc, row: nr });
          }
        }
      }
      const nextCell = found || cell;
      const next = { ...prev, [appId]: nextCell };
      localStorage.setItem('desktop_icon_positions_v4', JSON.stringify(next));
      return next;
    });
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

  const openApp = useCallback((appId, appProps) => {
    const app = getApp(appId);
    if (!app || !canAccessApp(app)) return;

    setWindows(prev => {
      const existing = prev.find(w => w.id === appId);
      if (existing) {
        setZCounter(z => z + 1);
        return prev.map(w => w.id === appId
          ? { ...w, minimized: false, zIndex: zCounter + 1, focused: true, ...(appProps && { appProps }) }
          : { ...w, focused: false }
        );
      }
      const z = zCounter + 1;
      setZCounter(z);
      return [...prev.map(w => ({ ...w, focused: false })), { id: appId, appProps, minimized: false, zIndex: z, focused: true }];
    });
  }, [canAccessApp, zCounter]);

  const closeWindow   = (id) => setWindows(prev => prev.filter(w => w.id !== id));
  const minimizeWindow = (id) => setWindows(prev => prev.map(w => w.id === id ? { ...w, minimized: true, focused: false } : w));

  const focusWindow = (id) => {
    setZCounter(z => z + 1);
    setWindows(prev => prev.map(w => w.id === id
      ? { ...w, zIndex: w.alwaysOnTop ? 5000 + zCounter : zCounter + 1, focused: true, minimized: false }
      : { ...w, focused: false }
    ));
  };

  const toggleAlwaysOnTop = (id) => {
    setWindows(prev => prev.map(w => {
      if (w.id === id) {
        const nextAlwaysOnTop = !w.alwaysOnTop;
        const newZ = nextAlwaysOnTop ? 5000 + zCounter : zCounter + 1;
        setZCounter(z => z + 1); // bump global counter just to be safe
        return { ...w, alwaysOnTop: nextAlwaysOnTop, zIndex: newZ, focused: true, minimized: false };
      }
      return w;
    }));
  };

  const removeShortcut = (id) => {
    setDesktopAppsIds(prev => prev.filter(appId => appId !== id));
  };

  const addShortcut = (id) => {
    if (!desktopAppsIds.includes(id)) setDesktopAppsIds(prev => [...prev, id]);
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

  const openTaskbarWindows = windows.map(w => {
    const app = getApp(w.id);
    return { ...w, title: app?.title, icon: app?.icon, iconColor: app?.iconColor, isPinned: false, isOpen: true };
  });

  const pinnedTaskbarItems = pinnedAppsIds
    .filter((id) => allowedAppIds.has(id))
    .filter(id => !windows.some(w => w.id === id)) // don't show duplicates if open
    .map(id => {
      const app = getApp(id);
      return { id, title: app?.title, icon: app?.icon, iconColor: app?.iconColor, isPinned: true, focused: false, minimized: false, isOpen: false };
    });

  const allTaskbarItems = [...pinnedTaskbarItems, ...openTaskbarWindows];

  const handleRefreshData = () => {
    queryClient.invalidateQueries();
  };

  const handleRearrangeIcons = () => {
    setIconPositions({});
    localStorage.removeItem('desktop_icon_positions_v4');
  };

  return (
    <ContextMenu>
      <div
        className="fixed inset-0 overflow-hidden select-none"
        style={{
          backgroundImage: 'url(https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6997b2eff206b9868152a202/709919cfe_LiquidGlassPurpleupscaled.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <NotificationBar />

        {/* This trigger covers the desktop area for custom context menu */}
        <ContextMenuTrigger className="block w-full h-full relative z-0">
          <div
            ref={desktopRef}
              className="absolute inset-0 left-[-5px] top-[-2px] bottom-12 overflow-hidden"
          >
            {desktopAppsIds.filter((id) => allowedAppIds.has(id)).map(id => {
              const app = getApp(id);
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

          <div className="absolute inset-0 top-10 bottom-12 pointer-events-none z-10">
            <AnimatePresence>
              {windows.map(win => {
                const app = getApp(win.id);
                if (!app) return null;
                return (
                  <Window
                    key={win.id}
                    id={win.id}
                    title={app.title}
                    icon={app.icon}
                    iconColor={app.iconColor}
                    zIndex={win.zIndex}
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
                          ? <PageComponent {...(win.appProps || {})} openApp={openApp} />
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
                <StartMenu apps={APPS} onOpenApp={openApp} onClose={() => setStartOpen(false)} />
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
          onMinimizeTask={minimizeWindow}
          onToggleAlwaysOnTop={toggleAlwaysOnTop}
          onUnpinTask={togglePinTaskbar}
          onOpenApp={openApp}
          startOpen={startOpen}
          currentTime={time}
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
