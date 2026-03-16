import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageApi, AssignmentApi } from '@/api/supabaseApi';
import { Bell, X, MessageSquare, FileText, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatDistanceToNow, isAfter, isBefore, addDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function NotificationBar() {
  const [notifications, setNotifications] = useState([]);
  const [current, setCurrent] = useState(0);
  const [dismissed, setDismissed] = useState(() => {
    try { return JSON.parse(localStorage.getItem('dismissed_notifications') || '[]'); } catch { return []; }
  });
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 60000);
    return () => clearInterval(interval);
  }, []);

  const loadNotifications = async () => {
    try {
      const now = new Date();
      const soon = addDays(now, 3);

      const [messages, assignments] = await Promise.all([
        MessageApi.list('-created_at', 20),
        AssignmentApi.filter({ status: 'publicado' }, '-due_date', 30),
      ]);

      const items = [];

      messages.forEach(msg => {
        const created = new Date(msg.created_at);
        const hoursAgo = (now - created) / 1000 / 3600;
        if (hoursAgo <= 48 && msg.subject) {
          items.push({
            id: `msg-${msg.id}`,
            type: 'message',
            icon: MessageSquare,
            color: '#22d3ee',
            text: `Comunicado: ${msg.subject}`,
            time: formatDistanceToNow(created, { addSuffix: true, locale: ptBR }),
          });
        }
      });

      assignments.forEach(a => {
        if (!a.due_date) return;
        const due = new Date(a.due_date);
        if (isAfter(due, now) && isBefore(due, soon)) {
          items.push({
            id: `assign-${a.id}`,
            type: 'assignment',
            icon: FileText,
            color: '#f97316',
            text: `Prazo próximo: ${a.title}`,
            time: formatDistanceToNow(due, { addSuffix: true, locale: ptBR }),
          });
        }
      });

      const savedDismissed = JSON.parse(localStorage.getItem('dismissed_notifications') || '[]');
      const active = items.filter(n => !savedDismissed.includes(n.id));
      setNotifications(active);
      setCurrent(0);
    } catch {
      // silently fail
    }
  };

  const dismiss = (id) => {
    const next = [...dismissed, id];
    setDismissed(next);
    localStorage.setItem('dismissed_notifications', JSON.stringify(next));
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const dismissAll = () => {
    const ids = notifications.map(n => n.id);
    const next = [...dismissed, ...ids];
    setDismissed(next);
    localStorage.setItem('dismissed_notifications', JSON.stringify(next));
    setNotifications([]);
    setVisible(false);
  };

  if (!visible || notifications.length === 0) return null;

  const notif = notifications[current];
  const Icon = notif.icon;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: -48, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -48, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="absolute top-0 left-0 right-0 z-[10000] flex items-center gap-2 px-3 h-10"
        style={{ background: 'rgba(15,15,30,0.92)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}
      >
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <Bell className="w-4 h-4 text-yellow-400" />
          <span className="text-yellow-400 text-xs font-semibold">{notifications.length}</span>
        </div>
        <div className="w-px h-5 bg-white/20 flex-shrink-0" />
        <Icon className="w-4 h-4 flex-shrink-0" style={{ color: notif.color }} />
        <span className="text-white text-xs flex-1 truncate">
          {notif.text}
          <span className="text-white/40 ml-2">{notif.time}</span>
        </span>
        {notifications.length > 1 && (
          <div className="flex items-center gap-1 flex-shrink-0">
            <button onClick={() => setCurrent(c => (c - 1 + notifications.length) % notifications.length)} className="text-white/50 hover:text-white transition-colors p-0.5">
              <ChevronLeft className="w-3 h-3" />
            </button>
            <span className="text-white/40 text-xs">{current + 1}/{notifications.length}</span>
            <button onClick={() => setCurrent(c => (c + 1) % notifications.length)} className="text-white/50 hover:text-white transition-colors p-0.5">
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        )}
        <button onClick={() => dismiss(notif.id)} className="text-white/40 hover:text-white transition-colors flex-shrink-0 p-0.5">
          <X className="w-3.5 h-3.5" />
        </button>
        {notifications.length > 1 && (
          <button onClick={dismissAll} className="text-white/30 hover:text-white/70 transition-colors text-xs flex-shrink-0">
            Limpar tudo
          </button>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
