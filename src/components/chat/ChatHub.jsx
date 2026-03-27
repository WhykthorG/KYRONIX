import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { supabase } from '@/lib/supabase';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare } from 'lucide-react';
import ChatWindow from './ChatWindow';
import ContactList from './ContactList';

export default function ChatHub() {
  const { user: authUser } = useAuth();
  const [currentUser, setCurrentUser] = useState(null);
  const [showContacts, setShowContacts] = useState(false);
  const [openChats, setOpenChats] = useState([]);
  const [unreadCounts, setUnreadCounts] = useState({});
  const [totalUnread, setTotalUnread] = useState(0);
  const [toastMsg, setToastMsg] = useState(null);

  // Ref para evitar múltiplos timers de toast simultâneos
  const toastTimerRef = useRef(null);

  useEffect(() => {
    if (!authUser?.email) return;

    setCurrentUser({
      email: authUser.email,
      full_name: authUser.user_metadata?.full_name || authUser.email,
      id: authUser.id,
    });

    const channel = supabase
      .channel('chat_hub_inbox')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'direct_messages',
        filter: `recipient_email=eq.${authUser.email}`,
      }, (payload) => {
        const msg = payload.new;
        if (!msg.read) {
          const senderEmail = msg.sender_email;

          setUnreadCounts(prev => ({
            ...prev,
            [senderEmail]: (prev[senderEmail] || 0) + 1,
          }));

          setToastMsg({ name: msg.sender_name, content: msg.content });

          // Cancela o timer anterior antes de criar um novo
          if (toastTimerRef.current) {
            clearTimeout(toastTimerRef.current);
          }
          toastTimerRef.current = setTimeout(() => {
            setToastMsg(null);
            toastTimerRef.current = null;
          }, 4000);
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
      // Limpa o timer ao desmontar para evitar memory leak
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, [authUser]);

  useEffect(() => {
    const total = Object.values(unreadCounts).reduce((a, b) => a + b, 0);
    setTotalUnread(total);
  }, [unreadCounts]);

  const openChat = (contact) => {
    setShowContacts(false);
    setOpenChats(prev => {
      if (prev.find(c => c.email === contact.email)) {
        return prev.map(c => c.email === contact.email ? { ...c, minimized: false } : c);
      }
      return [...prev, { ...contact, minimized: false }];
    });
    setUnreadCounts(prev => { const n = { ...prev }; delete n[contact.email]; return n; });
  };

  const closeChat = (email) => setOpenChats(prev => prev.filter(c => c.email !== email));
  const minimizeChat = (email) => setOpenChats(prev => prev.map(c =>
    c.email === email ? { ...c, minimized: !c.minimized } : c
  ));

  if (!currentUser) return null;

  return (
    <>
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 100, opacity: 0 }}
            className="fixed bottom-16 right-4 z-[11000] flex items-start gap-3 px-4 py-3 rounded-xl shadow-2xl border border-white/10 max-w-xs"
            style={{ background: 'rgba(15,15,30,0.97)', backdropFilter: 'blur(16px)' }}
          >
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
              {toastMsg.name?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-white text-xs font-semibold">{toastMsg.name}</p>
              <p className="text-white/60 text-xs truncate mt-0.5">{toastMsg.content}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-14 right-16 z-[10500] flex items-end gap-2">
        <AnimatePresence>
          {openChats.map(chat => !chat.minimized && (
            <ChatWindow
              key={chat.email}
              contact={chat}
              currentUser={currentUser}
              onClose={() => closeChat(chat.email)}
              onMinimize={() => minimizeChat(chat.email)}
            />
          ))}
        </AnimatePresence>

        {openChats.filter(c => c.minimized).map(chat => (
          <button
            key={chat.email}
            onClick={() => minimizeChat(chat.email)}
            className="w-10 h-10 rounded-full bg-indigo-600 hover:bg-indigo-500 flex items-center justify-center text-white text-sm font-bold shadow-lg transition-colors"
            title={chat.name}
          >
            {chat.name?.[0]?.toUpperCase()}
          </button>
        ))}

        <AnimatePresence>
          {showContacts && (
            <ContactList
              currentUser={currentUser}
              onSelectContact={openChat}
              onClose={() => setShowContacts(false)}
              unreadCounts={unreadCounts}
            />
          )}
        </AnimatePresence>

        <button
          onClick={() => setShowContacts(o => !o)}
          className="relative w-10 h-10 rounded-full bg-indigo-600 hover:bg-indigo-500 flex items-center justify-center shadow-lg transition-all flex-shrink-0"
        >
          <MessageSquare className="w-5 h-5 text-white" />
          {totalUnread > 0 && (
            <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
              <span className="text-[10px] text-white font-bold">
                {totalUnread > 9 ? '9+' : totalUnread}
              </span>
            </div>
          )}
        </button>
      </div>
    </>
  );
}
