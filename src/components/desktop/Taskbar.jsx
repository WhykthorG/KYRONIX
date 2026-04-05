import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LogOut,
  Search,
  Bell,
  X,
  CheckCheck,
  MinusSquare,
  PinOff,
  ArrowUpSquare,
  Play,
  Pin,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/AuthContext';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  dismissNotificationById,
  listInboxNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '@/lib/notificationsClient';
import { getNotificationPresentation } from '@/lib/contracts/notifications';
import { getWindowPreviewSnapshot } from '@/components/desktop/Window';

const TASKBAR_HEIGHT = 48;
const PREVIEW_WIDTH = 280;
const PREVIEW_HEIGHT = 168;
const PREVIEW_MARGIN = 12;
const HOVER_PREVIEW_DELAY_MS = 120;
const HOVER_PREVIEW_HIDE_DELAY_MS = 90;
const PREVIEW_REFRESH_INTERVAL_MS = 2_000;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

function getWindowPreviewNode(windowId) {
  if (typeof document === 'undefined') return null;

  return Array.from(document.querySelectorAll('[data-window-preview-source="true"]')).find(
    (element) => element.dataset.windowId === windowId
  ) || null;
}

function getPreviewPosition(anchorRect) {
  if (typeof window === 'undefined' || !anchorRect) {
    return { left: PREVIEW_MARGIN, bottom: TASKBAR_HEIGHT + 10 };
  }

  const left = clamp(
    anchorRect.left + anchorRect.width / 2 - PREVIEW_WIDTH / 2,
    PREVIEW_MARGIN,
    window.innerWidth - PREVIEW_WIDTH - PREVIEW_MARGIN
  );

  return {
    left,
    bottom: TASKBAR_HEIGHT + 10,
  };
}

function normalizeStoredPreview(windowId) {
  const snapshot = getWindowPreviewSnapshot(windowId);

  if (!snapshot?.src) {
    return null;
  }

  return {
    src: snapshot.src,
    capturedAt: snapshot.capturedAt ?? Date.now(),
    error: null,
  };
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
  onSearchClick,
  searchOpen = false,
  startOpen,
  currentTime,
  startButtonRef,
}) {
  const { logout, user } = useAuth();
  const queryClient = useQueryClient();
  const [notifOpen, setNotifOpen] = useState(false);
  const [busyNotificationId, setBusyNotificationId] = useState(null);
  const [bulkReading, setBulkReading] = useState(false);
  const [taskPreview, setTaskPreview] = useState(null);
  const [previewCache, setPreviewCache] = useState({});
  const [previewLoadingId, setPreviewLoadingId] = useState(null);
  const hoverOpenTimerRef = useRef(null);
  const hoverHideTimerRef = useRef(null);
  const notificationQueryKey = ['notifications', 'inbox', user?.email || null];

  const { data: notifications = [], isLoading: loadingNotifications } = useQuery({
    queryKey: [...notificationQueryKey, 'taskbar'],
    enabled: Boolean(user?.email),
    queryFn: () => listInboxNotifications({ limit: 30 }),
    staleTime: 120_000,
    refetchInterval: 60000,
  });

  const unreadCount = notifications.filter((notification) => !notification.read_at).length;

  const invalidateNotifications = () => queryClient.invalidateQueries({
    queryKey: notificationQueryKey,
  });

  const clearPreviewTimers = useCallback(() => {
    if (hoverOpenTimerRef.current) {
      window.clearTimeout(hoverOpenTimerRef.current);
      hoverOpenTimerRef.current = null;
    }

    if (hoverHideTimerRef.current) {
      window.clearTimeout(hoverHideTimerRef.current);
      hoverHideTimerRef.current = null;
    }
  }, []);

  const hideTaskPreview = useCallback(() => {
    clearPreviewTimers();
    setTaskPreview(null);
  }, [clearPreviewTimers]);

  useEffect(() => () => clearPreviewTimers(), [clearPreviewTimers]);

  useEffect(() => {
    if (startOpen || notifOpen) {
      hideTaskPreview();
    }
  }, [hideTaskPreview, notifOpen, startOpen]);

  useEffect(() => {
    if (!taskPreview) return undefined;

    const handleViewportChange = () => setTaskPreview(null);

    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, true);

    return () => {
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange, true);
    };
  }, [taskPreview]);

  useEffect(() => {
    if (!taskPreview) return;

    const previewWindowStillOpen = openWindows.some(
      (windowItem) => windowItem.id === taskPreview.windowId && windowItem.isOpen
    );

    if (!previewWindowStillOpen) {
      setTaskPreview(null);
    }
  }, [openWindows, taskPreview]);

  const captureWindowPreview = useCallback(async (windowId) => {
    const previewNode = getWindowPreviewNode(windowId);

    if (!previewNode) {
      setPreviewCache((current) => ({
        ...current,
        [windowId]: {
          src: current[windowId]?.src ?? null,
          capturedAt: Date.now(),
          error: current[windowId]?.src ? null : 'Janela minimizada ou indisponível no momento.',
        },
      }));
      return;
    }

    const bounds = previewNode.getBoundingClientRect();

    if (bounds.width < 40 || bounds.height < 40) {
      setPreviewCache((current) => ({
        ...current,
        [windowId]: {
          src: current[windowId]?.src ?? null,
          capturedAt: Date.now(),
          error: current[windowId]?.src ? null : 'Conteúdo pequeno demais para gerar miniatura.',
        },
      }));
      return;
    }

    setPreviewLoadingId(windowId);

    try {
      const { default: html2canvas } = await import('html2canvas');
      const scale = Math.max(
        0.18,
        Math.min(1, PREVIEW_WIDTH / Math.max(bounds.width, 1), PREVIEW_HEIGHT / Math.max(bounds.height, 1))
      );
      const canvas = await html2canvas(previewNode, {
        backgroundColor: '#0f172a',
        scale,
        useCORS: true,
        allowTaint: false,
        logging: false,
        removeContainer: true,
        windowWidth: document.documentElement.clientWidth,
        windowHeight: document.documentElement.clientHeight,
      });
      const src = canvas.toDataURL('image/jpeg', 0.82);

      setPreviewCache((current) => ({
        ...current,
        [windowId]: {
          src,
          capturedAt: Date.now(),
          error: null,
        },
      }));
    } catch (error) {
      console.warn('[Taskbar] Falha ao gerar thumbnail da janela.', error);
      setPreviewCache((current) => ({
        ...current,
        [windowId]: {
          src: current[windowId]?.src ?? null,
          capturedAt: Date.now(),
          error: current[windowId]?.src ? null : 'Nao foi possivel gerar a pre-visualizacao desta janela.',
        },
      }));
    } finally {
      setPreviewLoadingId((current) => (current === windowId ? null : current));
    }
  }, []);

  const syncStoredWindowPreview = useCallback((windowId) => {
    const storedPreview = normalizeStoredPreview(windowId);
    if (!storedPreview) return false;

    setPreviewCache((current) => {
      const currentPreview = current[windowId];
      if (currentPreview?.capturedAt >= storedPreview.capturedAt && currentPreview?.src) {
        return current;
      }

      return {
        ...current,
        [windowId]: storedPreview,
      };
    });

    return true;
  }, []);

  const ensureWindowPreview = useCallback((win) => {
    const cachedPreview = previewCache[win.id];
    const hasFreshStoredPreview = syncStoredWindowPreview(win.id);

    if (win.minimized && (hasFreshStoredPreview || cachedPreview?.src)) {
      return;
    }

    if (win.minimized && !cachedPreview?.src) {
      setPreviewCache((current) => ({
        ...current,
        [win.id]: {
          src: null,
          capturedAt: Date.now(),
          error: 'Janela minimizada. Restaure-a para atualizar a miniatura.',
        },
      }));
      return;
    }

    if (
      cachedPreview?.src &&
      Date.now() - cachedPreview.capturedAt < PREVIEW_REFRESH_INTERVAL_MS
    ) {
      return;
    }

    if (hasFreshStoredPreview) {
      return;
    }

    void captureWindowPreview(win.id);
  }, [captureWindowPreview, previewCache, syncStoredWindowPreview]);

  const handleTaskHoverStart = useCallback((win, buttonElement) => {
    if (!win?.isOpen || !buttonElement) return;

    clearPreviewTimers();

    const anchorRect = buttonElement.getBoundingClientRect();
    hoverOpenTimerRef.current = window.setTimeout(() => {
      syncStoredWindowPreview(win.id);
      setTaskPreview({
        windowId: win.id,
        title: win.title,
        icon: win.icon,
        iconColor: win.iconColor,
        anchorRect,
      });
      ensureWindowPreview(win);
    }, HOVER_PREVIEW_DELAY_MS);
  }, [clearPreviewTimers, ensureWindowPreview, syncStoredWindowPreview]);

  const handleTaskHoverEnd = useCallback(() => {
    if (hoverOpenTimerRef.current) {
      window.clearTimeout(hoverOpenTimerRef.current);
      hoverOpenTimerRef.current = null;
    }

    hoverHideTimerRef.current = window.setTimeout(() => {
      setTaskPreview(null);
    }, HOVER_PREVIEW_HIDE_DELAY_MS);
  }, []);

  const handleMarkAllRead = async () => {
    if (bulkReading || unreadCount === 0) return;

    setBulkReading(true);
    try {
      await markAllNotificationsRead();
      await invalidateNotifications();
    } catch (error) {
      console.warn('[Taskbar] Falha ao marcar notificacoes como lidas.', error);
      toast.error(error?.message || 'Nao foi possivel marcar as notificacoes como lidas.');
    } finally {
      setBulkReading(false);
    }
  };

  const handleMarkRead = async (notificationId) => {
    if (!notificationId || busyNotificationId === notificationId) return;

    setBusyNotificationId(notificationId);
    try {
      await markNotificationRead(notificationId);
      await invalidateNotifications();
    } catch (error) {
      console.warn('[Taskbar] Falha ao marcar notificacao como lida.', error);
      toast.error(error?.message || 'Nao foi possivel marcar a notificacao como lida.');
    } finally {
      setBusyNotificationId(null);
    }
  };

  const handleDismiss = async (notificationId) => {
    if (!notificationId || busyNotificationId === notificationId) return;

    setBusyNotificationId(notificationId);
    try {
      await dismissNotificationById(notificationId);
      await invalidateNotifications();
    } catch (error) {
      console.warn('[Taskbar] Falha ao dispensar notificacao.', error);
      toast.error(error?.message || 'Nao foi possivel dispensar a notificacao.');
    } finally {
      setBusyNotificationId(null);
    }
  };

  const handleOpenNotification = async (notification) => {
    if (!notification) return;

    if (!notification.read_at) {
      await handleMarkRead(notification.id);
    }

    if (notification.action_app) {
      onOpenApp?.(notification.action_app);
      setNotifOpen(false);
    }
  };

  const formatTime = (iso) => {
    const date = new Date(iso);
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  const activePreviewEntry = taskPreview ? previewCache[taskPreview.windowId] : null;
  const previewPosition = useMemo(
    () => (taskPreview ? getPreviewPosition(taskPreview.anchorRect) : null),
    [taskPreview]
  );

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 h-12 bg-slate-900/95 backdrop-blur-md grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center px-2 gap-2 z-[9999] border-t border-white/10">
        <div />

        <div className="min-w-0 justify-self-center">
          <div className="flex items-center gap-1 max-w-full overflow-x-auto">
            <button
              ref={startButtonRef}
              onClick={() => {
                hideTaskPreview();
                onStartClick();
              }}
              className={`flex items-center gap-2 px-3 h-8 rounded-lg text-white text-sm font-medium transition-all flex-shrink-0 ${
                startOpen ? 'bg-indigo-600' : 'hover:bg-white/10'
              }`}
            >
              <div className="w-5 h-5 rounded bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <span className="text-[10px] font-bold">E</span>
              </div>
              <span className="hidden sm:block">Project WG</span>
            </button>

            <button
              onClick={() => {
                hideTaskPreview();
                setNotifOpen(false);
                onSearchClick?.();
              }}
              className={`relative flex items-center justify-center w-8 h-8 rounded-lg text-white/70 hover:text-white transition-all flex-shrink-0 ${
                searchOpen ? 'bg-white/20 text-white' : 'hover:bg-white/10'
              }`}
              title="Pesquisa global"
            >
              <Search className="w-4 h-4" />
            </button>

            {openWindows.length > 0 && <div className="w-px h-6 bg-white/20 mx-1 flex-shrink-0" />}

            <div className="flex items-center gap-1 min-w-0 overflow-x-auto">
              {openWindows.map((win) => (
                <ContextMenu key={win.id}>
                  <ContextMenuTrigger asChild>
                    <button
                      onClick={() => {
                        hideTaskPreview();
                        if (win.isOpen) {
                          onTaskClick(win.id);
                        } else {
                          onOpenApp(win.id);
                        }
                      }}
                      onMouseEnter={(event) => handleTaskHoverStart(win, event.currentTarget)}
                      onMouseLeave={handleTaskHoverEnd}
                      className={`flex items-center gap-2 px-3 h-8 rounded-lg text-sm text-white truncate max-w-[160px] transition-all flex-shrink-0 ${
                        win.focused && win.isOpen ? 'bg-white/20 border border-white/30' : 'hover:bg-white/10'
                      } ${win.minimized || !win.isOpen ? 'opacity-60' : ''}`}
                    >
                      {win.icon && <win.icon className="w-4 h-4 flex-shrink-0" style={{ color: win.iconColor }} />}
                      <span className="truncate">{win.title}</span>
                    </button>
                  </ContextMenuTrigger>

                  <ContextMenuContent className="w-48 bg-slate-900/95 backdrop-blur border-slate-700 text-slate-200">
                    {!win.isOpen && (
                      <>
                        <ContextMenuItem onClick={() => onOpenApp(win.id)} className="hover:bg-slate-800 cursor-pointer focus:bg-slate-800 focus:text-white">
                          <Play className="w-4 h-4 mr-2" />
                          Abrir Aplicativo
                        </ContextMenuItem>
                        <ContextMenuSeparator className="bg-slate-700" />
                      </>
                    )}
                    {win.isOpen && (
                      <>
                        <ContextMenuItem onClick={() => onMinimizeTask(win.id)} className="hover:bg-slate-800 cursor-pointer focus:bg-slate-800 focus:text-white">
                          <MinusSquare className="w-4 h-4 mr-2" />
                          {win.minimized ? 'Restaurar Janela' : 'Minimizar Janela'}
                        </ContextMenuItem>

                        <ContextMenuItem onClick={() => onToggleAlwaysOnTop(win.id)} className="hover:bg-slate-800 cursor-pointer focus:bg-slate-800 focus:text-white">
                          <ArrowUpSquare className={`w-4 h-4 mr-2 ${win.alwaysOnTop ? 'text-amber-400' : ''}`} />
                          {win.alwaysOnTop ? 'Remover do Topo' : 'Fixar no Topo'}
                        </ContextMenuItem>

                        <ContextMenuSeparator className="bg-slate-700" />
                      </>
                    )}

                    <ContextMenuItem onClick={() => onUnpinTask(win.id)} className="hover:bg-slate-800 cursor-pointer focus:bg-slate-800 focus:text-white">
                      {win.isPinned ? <PinOff className="w-4 h-4 mr-2 text-amber-500" /> : <Pin className="w-4 h-4 mr-2 text-amber-500" />}
                      {win.isPinned ? 'Desfixar da Barra' : 'Fixar na Barra'}
                    </ContextMenuItem>

                    {win.isOpen && (
                      <>
                        <ContextMenuSeparator className="bg-slate-700" />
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
          </div>
        </div>

        <div className="flex items-center justify-self-end min-w-0">
          <div className="text-white text-xs text-right px-2 flex-shrink-0">
            <div className="font-mono">{currentTime}</div>
          </div>

          <div className="w-px h-6 bg-white/20 mx-1" />

          <div className="relative flex-shrink-0">
            <button
              onClick={() => {
                hideTaskPreview();
                setNotifOpen((open) => !open);
              }}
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
                        <button onClick={handleMarkAllRead} className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 transition-colors disabled:opacity-60" disabled={bulkReading}>
                          {bulkReading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCheck className="w-3.5 h-3.5" />}
                          Marcar lidas
                        </button>
                      )}
                    </div>

                    <div className="max-h-72 overflow-y-auto">
                      {loadingNotifications ? (
                        <div className="py-10 text-center text-white/40 text-sm">
                          <Loader2 className="w-8 h-8 mx-auto mb-2 opacity-60 animate-spin" />
                          Carregando notificações...
                        </div>
                      ) : notifications.length === 0 ? (
                        <div className="py-10 text-center text-white/40 text-sm">
                          <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
                          Nenhuma notificação
                        </div>
                      ) : notifications.map((notification) => {
                        const presentation = getNotificationPresentation(notification.event_type);
                        const isBusy = busyNotificationId === notification.id;

                        return (
                          <div
                            key={notification.id}
                            className={`flex items-start gap-3 px-4 py-3 border-b border-white/5 last:border-0 transition-colors ${!notification.read_at ? 'bg-indigo-500/10' : ''}`}
                          >
                            <button
                              type="button"
                              onClick={() => void handleOpenNotification(notification)}
                              className="text-lg flex-shrink-0 mt-0.5"
                            >
                              {presentation.icon}
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleOpenNotification(notification)}
                              className="flex-1 min-w-0 text-left"
                            >
                              <p className={`text-sm font-medium leading-tight ${notification.read_at ? 'text-white/60' : 'text-white'}`}>{notification.title}</p>
                              <p className="text-xs text-white/40 mt-0.5 leading-relaxed">{notification.body}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <p className="text-[10px] text-white/30">{formatTime(notification.created_at)}</p>
                                {notification.action_label && (
                                  <span className="text-[10px] text-indigo-300">{notification.action_label}</span>
                                )}
                              </div>
                            </button>
                            <div className="flex flex-col items-center gap-1 flex-shrink-0 mt-0.5">
                              {!notification.read_at && (
                                <button
                                  type="button"
                                  onClick={() => void handleMarkRead(notification.id)}
                                  className="text-white/30 hover:text-indigo-300 transition-colors disabled:opacity-60"
                                  disabled={isBusy}
                                  title="Marcar como lida"
                                >
                                  {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCheck className="w-3.5 h-3.5" />}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => void handleDismiss(notification.id)}
                                className="text-white/30 hover:text-white/60 transition-colors disabled:opacity-60"
                                disabled={isBusy}
                                title="Dispensar"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          <div className="w-px h-6 bg-white/20 mx-1" />

          <button
            onClick={() => logout()}
            title="Sair"
            className="flex items-center gap-1 px-2 h-8 rounded-lg text-white/70 hover:text-white hover:bg-red-500/20 transition-all text-xs flex-shrink-0"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:block">Sair</span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {taskPreview && previewPosition && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            className="fixed z-[10002] pointer-events-none"
            style={{
              left: `${previewPosition.left}px`,
              bottom: `${previewPosition.bottom}px`,
              width: `${PREVIEW_WIDTH}px`,
            }}
          >
            <div className="overflow-hidden rounded-[22px] border border-white/12 bg-slate-900/95 p-3 shadow-[0_24px_60px_rgba(2,6,23,0.55)] backdrop-blur-2xl">
              <div className="mb-3 flex items-center gap-2.5 px-1">
                {taskPreview.icon && (
                  <taskPreview.icon className="h-4 w-4 flex-shrink-0" style={{ color: taskPreview.iconColor }} />
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">{taskPreview.title}</p>
                  <p className="text-[11px] text-slate-400">
                    {previewLoadingId === taskPreview.windowId && !activePreviewEntry?.src
                      ? 'Gerando miniatura...'
                      : 'Pré-visualização da janela'}
                  </p>
                </div>
              </div>

              <div
                className="relative overflow-hidden rounded-[18px] border border-white/8 bg-slate-950/90"
                style={{ height: `${PREVIEW_HEIGHT}px` }}
              >
                {activePreviewEntry?.src ? (
                  <img
                    src={activePreviewEntry.src}
                    alt={`Pré-visualização da janela ${taskPreview.title}`}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.18),transparent_42%),linear-gradient(180deg,rgba(15,23,42,0.95),rgba(2,6,23,1))] px-5 text-center">
                    <div className="space-y-2">
                      {previewLoadingId === taskPreview.windowId ? (
                        <Loader2 className="mx-auto h-6 w-6 animate-spin text-slate-300" />
                      ) : (
                        taskPreview.icon && (
                          <taskPreview.icon className="mx-auto h-6 w-6 text-slate-400" />
                        )
                      )}
                      <p className="text-sm font-medium text-slate-100">
                        {activePreviewEntry?.error || 'Pré-visualização indisponível.'}
                      </p>
                    </div>
                  </div>
                )}

                {previewLoadingId === taskPreview.windowId && activePreviewEntry?.src && (
                  <div className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full border border-white/10 bg-slate-950/70 px-2 py-1 text-[10px] text-slate-200">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Atualizando
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
