import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, GraduationCap, Users, School, BookOpen,
  ClipboardList, Clock, FileText, Calendar, MessageSquare,
  Library, BarChart3, Settings, Target, Shield, BookMarked
} from 'lucide-react';
import Window from '@/components/desktop/Window';
import Taskbar from '@/components/desktop/Taskbar';
import StartMenu from '@/components/desktop/StartMenu';
import DesktopIcon from '@/components/desktop/DesktopIcon';
import NotificationBar from '@/components/desktop/NotificationBar';
import ChatHub from '@/components/chat/ChatHub';
import { createPageUrl } from '@/utils';
import { usePermissions } from '@/components/hooks/usePermissions';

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
  const [windows, setWindows] = useState([]);
  const [zCounter, setZCounter] = useState(100);
  const [startOpen, setStartOpen] = useState(false);
  const [time, setTime] = useState('');

  const APPS = profileType
    ? ALL_APPS.filter(app => app.roles.includes(profileType))
    : ALL_APPS;

  const CELL_W = 88;
  const CELL_H = 90;
  const ROWS_PER_COL = 6;
  const PADDING = 8;

  const getDefaultPositions = (apps) => {
    const positions = {};
    apps.forEach((app, index) => {
      const col = Math.floor(index / ROWS_PER_COL);
      const row = index % ROWS_PER_COL;
      positions[app.id] = { x: col * CELL_W + PADDING, y: row * CELL_H + PADDING };
    });
    return positions;
  };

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
      const saved = JSON.parse(localStorage.getItem('desktop_icon_positions_v3') || '{}');
      const savedIds = Object.keys(saved).sort().join(',');
      const currentIds = ALL_APPS.map(a => a.id).sort().join(',');
      if (savedIds === currentIds) return saved;
    } catch {}
    return {};
  });

  const computedPositions = useMemo(() => {
    const defaults = getDefaultPositions(APPS);
    const merged = { ...defaults };
    Object.keys(iconPositions).forEach(id => {
      if (APPS.find(a => a.id === id)) merged[id] = iconPositions[id];
    });
    return merged;
  }, [APPS, iconPositions]);

  const handlePositionChange = (appId, pixelPos) => {
    setIconPositions(prev => {
      const cell = pixelToCell(pixelPos.x, pixelPos.y);
      const defaults = getDefaultPositions(APPS);
      const allPos = { ...defaults, ...prev };

      const occupied = new Set(
        Object.entries(allPos)
          .filter(([id]) => id !== appId)
          .map(([, p]) => { const c = pixelToCell(p.x, p.y); return `${c.col},${c.row}`; })
      );

      let found = null;
      const visited = new Set();
      const queue = [{ col: cell.col, row: cell.row }];
      while (queue.length > 0) {
        const { col, row } = queue.shift();
        const key = `${col},${row}`;
        if (visited.has(key)) continue;
        visited.add(key);
        if (col >= 0 && row >= 0 && !occupied.has(key)) { found = { col, row }; break; }
        for (const [dc, dr] of [[0,1],[0,-1],[1,0],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]])
          queue.push({ col: col + dc, row: row + dr });
      }
      const snapped = found ? cellToPixel(found.col, found.row) : cellToPixel(cell.col, cell.row);
      const next = { ...prev, [appId]: snapped };
      localStorage.setItem('desktop_icon_positions_v3', JSON.stringify(next));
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

  const openApp = useCallback((appId) => {
    setWindows(prev => {
      const existing = prev.find(w => w.id === appId);
      if (existing) {
        setZCounter(z => z + 1);
        return prev.map(w => w.id === appId
          ? { ...w, minimized: false, zIndex: zCounter + 1, focused: true }
          : { ...w, focused: false }
        );
      }
      const z = zCounter + 1;
      setZCounter(z);
      return [...prev.map(w => ({ ...w, focused: false })), { id: appId, minimized: false, zIndex: z, focused: true }];
    });
  }, [zCounter]);

  const closeWindow   = (id) => setWindows(prev => prev.filter(w => w.id !== id));
  const minimizeWindow = (id) => setWindows(prev => prev.map(w => w.id === id ? { ...w, minimized: true, focused: false } : w));

  const focusWindow = (id) => {
    setZCounter(z => z + 1);
    setWindows(prev => prev.map(w => w.id === id
      ? { ...w, zIndex: zCounter + 1, focused: true, minimized: false }
      : { ...w, focused: false }
    ));
  };

  const taskClick = (id) => {
    const win = windows.find(w => w.id === id);
    if (!win) return;
    win.focused && !win.minimized ? minimizeWindow(id) : focusWindow(id);
  };

  const openTaskbarWindows = windows.map(w => {
    const app = getApp(w.id);
    return { ...w, title: app?.title, icon: app?.icon, iconColor: app?.iconColor };
  });

  return (
    <div
      className="fixed inset-0 overflow-hidden select-none"
      style={{
        backgroundImage: 'url(https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6997b2eff206b9868152a202/709919cfe_LiquidGlassPurpleupscaled.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <NotificationBar />

      <div className="absolute inset-0 top-10 bottom-12">
        {APPS.map(app => (
          <DesktopIcon
            key={app.id}
            app={app}
            onOpen={openApp}
            initialPosition={computedPositions[app.id] || { x: 8, y: 8 }}
            onPositionChange={handlePositionChange}
          />
        ))}
      </div>

      <div className="absolute inset-0 top-10 bottom-12">
        <AnimatePresence>
          {windows.filter(w => !w.minimized).map(win => {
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
                onClose={() => closeWindow(win.id)}
                onMinimize={() => minimizeWindow(win.id)}
                onFocus={() => focusWindow(win.id)}
              >
                <iframe
                  src={createPageUrl(app.page)}
                  className="w-full h-full border-0"
                  title={app.title}
                />
              </Window>
            );
          })}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {startOpen && (
          <StartMenu apps={APPS} onOpenApp={openApp} onClose={() => setStartOpen(false)} />
        )}
      </AnimatePresence>

      <ChatHub />

      <Taskbar
        openWindows={openTaskbarWindows}
        onTaskClick={taskClick}
        onStartClick={() => setStartOpen(o => !o)}
        startOpen={startOpen}
        currentTime={time}
      />
    </div>
  );
}
