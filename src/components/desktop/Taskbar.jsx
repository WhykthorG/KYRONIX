import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, Bell, X, CheckCheck, MinusSquare, PinOff, ArrowUpSquare, Play, Pin } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";

const STORAGE_KEY = 'edu_notifications_v1';

function getStoredNotifications() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (stored.length > 0) return stored;
  } catch {}
  return [
    {
      id: 'welcome',
      title: 'Bem-vindo ao Project WG!',
      message: 'Sistema de gestão escolar. Use o menu para navegar entre os módulos.',
      time: new Date().toISOString(),
      read: false,
      icon: '🎓',
    }
  ];
}

export default function Taskbar({ 
  openWindows, 
  onTaskClick, 
  onStartClick, 
  onCloseTask,
  onMinimizeTask,
  onToggleAlwaysOnTop,
  onUnpinTask,
  onOpenApp,
  startOpen, 
  currentTime 
}) {
  const { logout } = useAuth();
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState(getStoredNotifications);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
  }, [notifications]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = () => setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  const dismiss = (id) => setNotifications(prev => prev.filter(n => n.id !== id));
  const markRead = (id) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));

  const formatTime = (iso) => {
    const d = new Date(iso);
    return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 h-12 bg-slate-900/95 backdrop-blur-md flex items-center px-2 gap-1 z-[9999] border-t border-white/10">
      {/* Start Button */}
      <button
        onClick={onStartClick}
        className={`flex items-center gap-2 px-3 h-8 rounded-lg text-white text-sm font-medium transition-all ${
          startOpen ? 'bg-indigo-600' : 'hover:bg-white/10'
        }`}
      >
        <div className="w-5 h-5 rounded bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
          <span className="text-[10px] font-bold">E</span>
        </div>
        <span className="hidden sm:block">Project WG</span>
      </button>

      <div className="w-px h-6 bg-white/20 mx-1" />

      {/* Open windows */}
      <div className="flex items-center gap-1 flex-1 overflow-x-auto">
        {openWindows.map(win => (
          <ContextMenu key={win.id}>
            <ContextMenuTrigger asChild>
              <button
                onClick={() => {
                  if (win.isOpen) {
                    onTaskClick(win.id);
                  } else {
                    onOpenApp(win.id);
                  }
                }}
                className={`flex items-center gap-2 px-3 h-8 rounded-lg text-sm text-white truncate max-w-[160px] transition-all ${
                  win.focused && win.isOpen ? 'bg-white/20 border border-white/30' : 'hover:bg-white/10'
                } ${win.minimized || !win.isOpen ? 'opacity-60' : ''}`}
              >
                {win.icon && <win.icon className="w-4 h-4 flex-shrink-0" style={{ color: win.iconColor }} />}
                <span className="truncate">{win.title}</span>
              </button>
            </ContextMenuTrigger>

            {/* @ts-ignore */}
            <ContextMenuContent className="w-48 bg-slate-900/95 backdrop-blur border-slate-700 text-slate-200">
              {!win.isOpen && (
                <>
                  {/* @ts-ignore */}
                  <ContextMenuItem onClick={() => onOpenApp(win.id)} className="hover:bg-slate-800 cursor-pointer focus:bg-slate-800 focus:text-white">
                    <Play className="w-4 h-4 mr-2" />
                    Abrir Aplicativo
                  </ContextMenuItem>
                  {/* @ts-ignore */}
                  <ContextMenuSeparator className="bg-slate-700" />
                </>
              )}
              {win.isOpen && (
                <>
                  {/* @ts-ignore */}
                  <ContextMenuItem onClick={() => onMinimizeTask(win.id)} className="hover:bg-slate-800 cursor-pointer focus:bg-slate-800 focus:text-white">
                    <MinusSquare className="w-4 h-4 mr-2" />
                    {win.minimized ? 'Restaurar Janela' : 'Minimizar Janela'}
                  </ContextMenuItem>

                  {/* @ts-ignore */}
                  <ContextMenuItem onClick={() => onToggleAlwaysOnTop(win.id)} className="hover:bg-slate-800 cursor-pointer focus:bg-slate-800 focus:text-white">
                    <ArrowUpSquare className={`w-4 h-4 mr-2 ${win.alwaysOnTop ? 'text-amber-400' : ''}`} />
                    {win.alwaysOnTop ? 'Remover do Topo' : 'Fixar no Topo'}
                  </ContextMenuItem>
                  
                  {/* @ts-ignore */}
                  <ContextMenuSeparator className="bg-slate-700" />
                </>
              )}

              {/* @ts-ignore */}
              <ContextMenuItem onClick={() => onUnpinTask(win.id)} className="hover:bg-slate-800 cursor-pointer focus:bg-slate-800 focus:text-white">
                {win.isPinned ? <PinOff className="w-4 h-4 mr-2 text-amber-500" /> : <Pin className="w-4 h-4 mr-2 text-amber-500" />}
                {win.isPinned ? 'Desfixar da Barra' : 'Fixar na Barra'}
              </ContextMenuItem>

              {win.isOpen && (
                <>
                  {/* @ts-ignore */}
                  <ContextMenuSeparator className="bg-slate-700" />
                  {/* @ts-ignore */}
                  <ContextMenuItem onClick={() => onCloseTask(win.id)} className="hover:bg-slate-800 cursor-pointer focus:bg-slate-800 focus:text-white text-rose-400">
                    <X className="w-4 h-4 mr-2" />
                    Fechar Janela
                  </ContextMenuItem>
                </>
              )}
            </ContextMenuContent>
          </ContextMenu>
        ))}
      </div>

      {/* Clock */}
      <div className="text-white text-xs text-right px-2 flex-shrink-0">
        <div className="font-mono">{currentTime}</div>
      </div>

      <div className="w-px h-6 bg-white/20 mx-1" />

      {/* Notification Bell */}
      <div className="relative flex-shrink-0">
        <button
          onClick={() => { setNotifOpen(o => !o); if (!notifOpen) markRead('welcome'); }}
          className={`relative flex items-center justify-center w-8 h-8 rounded-lg text-white/70 hover:text-white transition-all ${notifOpen ? 'bg-white/20' : 'hover:bg-white/10'}`}
          title="Notificações"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-rose-500 rounded-full text-[10px] font-bold text-white flex items-center justify-center leading-none">
              {unreadCount}
            </span>
          )}
        </button>

        <AnimatePresence>
          {notifOpen && (
            <>
              <div className="fixed inset-0 z-[9998]" onClick={() => setNotifOpen(false)} />
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute bottom-12 right-0 w-80 backdrop-blur-xl border border-white/15 rounded-xl shadow-2xl z-[9999] overflow-hidden"
                style={{ background: 'rgb(15 23 42)' }}
              >
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-indigo-400" />
                    <span className="text-white font-semibold text-sm">Notificações</span>
                    {unreadCount > 0 && (
                      <span className="bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none">{unreadCount}</span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button onClick={markAllRead} className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
                      <CheckCheck className="w-3.5 h-3.5" />
                      Marcar lidas
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="py-10 text-center text-white/40 text-sm">
                      <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
                      Nenhuma notificação
                    </div>
                  ) : notifications.map(notif => (
                    <div
                      key={notif.id}
                      className={`flex items-start gap-3 px-4 py-3 border-b border-white/5 last:border-0 transition-colors ${!notif.read ? 'bg-indigo-500/10' : ''}`}
                    >
                      <span className="text-lg flex-shrink-0 mt-0.5">{notif.icon || '🔔'}</span>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium leading-tight ${notif.read ? 'text-white/60' : 'text-white'}`}>{notif.title}</p>
                        <p className="text-xs text-white/40 mt-0.5 leading-relaxed">{notif.message}</p>
                        <p className="text-[10px] text-white/30 mt-1">{formatTime(notif.time)}</p>
                      </div>
                      <button onClick={() => dismiss(notif.id)} className="text-white/30 hover:text-white/60 transition-colors flex-shrink-0 mt-0.5">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      <div className="w-px h-6 bg-white/20 mx-1" />

      {/* Logout */}
      <button
        onClick={() => logout()}
        title="Sair"
        className="flex items-center gap-1 px-2 h-8 rounded-lg text-white/70 hover:text-white hover:bg-red-500/20 transition-all text-xs"
      >
        <LogOut className="w-4 h-4" />
        <span className="hidden sm:block">Sair</span>
      </button>
    </div>
  );
}
