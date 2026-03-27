import React, { useState, useEffect, useRef } from 'react';
import { DirectMessageApi } from '@/api/supabaseApi';
import { supabase } from '@/lib/supabase';
import { Send, X, Minimize2, Check, CheckCheck, Clock3 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion } from 'framer-motion';

function makeConversationId(emailA, emailB) {
  return [emailA, emailB]
    .map((email) => email?.trim().toLowerCase())
    .sort()
    .join('__');
}

export default function ChatWindow({ contact, currentUser, onClose, onMinimize }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const bottomRef = useRef(null);
  const convId = makeConversationId(currentUser.email, contact.email);

  const sortByDate = (items) => [...items].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );

  useEffect(() => {
    let cancelled = false;
    const pendingMessages = [];
    let loadDone = false;

    const channel = supabase
      .channel(`chat_${convId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'direct_messages',
        filter: `conversation_id=eq.${convId}`,
      }, (payload) => {
        const incoming = payload.new;

        if (!loadDone) {
          pendingMessages.push(incoming);
          return;
        }

        setMessages(prev => {
          if (prev.find(m => m.id === incoming.id)) return prev;
          return [...prev, incoming];
        });

        // Mark as read if we're the recipient
        if (incoming.recipient_email === currentUser.email && !incoming.read) {
          DirectMessageApi.update(incoming.id, { read: true }).catch(() => {});
        }
      })
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'direct_messages',
        filter: `conversation_id=eq.${convId}`,
      }, (payload) => {
        const updated = payload.new;
        setMessages((prev) => prev.map((m) => (m.id === updated.id ? { ...m, ...updated } : m)));
      })
      .subscribe();

    const loadMessages = async () => {
      const result = await DirectMessageApi.filter({ conversation_id: convId }, 'created_at', 100);
      const msgs = Array.isArray(result) ? result : (result?.data ?? []);
      if (cancelled) return;

      loadDone = true;
      const existingIds = new Set(msgs.map(m => m.id));
      const extras = pendingMessages.filter(m => !existingIds.has(m.id));
      setMessages(sortByDate([...msgs, ...extras]));

      msgs.forEach(m => {
        if (m.recipient_email === currentUser.email && !m.read) {
          DirectMessageApi.update(m.id, { read: true }).catch(() => {});
        }
      });
      extras.forEach(m => {
        if (m.recipient_email === currentUser.email && !m.read) {
          DirectMessageApi.update(m.id, { read: true }).catch(() => {});
        }
      });
    };

    loadMessages().catch(() => {});

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [convId, currentUser.email]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async () => {
    if (!text.trim()) return;
    const content = text.trim();
    const payload = {
      conversation_id: convId,
      sender_email: currentUser.email,
      sender_name: currentUser.full_name || currentUser.email,
      recipient_email: contact.email,
      recipient_name: contact.name,
      content,
      read: false,
      created_at: new Date().toISOString(),
    };
    const tempId = `temp_${Date.now()}`;

    setText('');
    setMessages(prev => [...prev, { ...payload, id: tempId, pending: true }]);

    try {
      const created = await DirectMessageApi.create(payload);
      if (!created?.id) return;
      setMessages((prev) => {
        const withoutTemp = prev.filter((m) => m.id !== tempId);
        if (withoutTemp.some((m) => m.id === created.id)) {
          return withoutTemp;
        }
        return [...withoutTemp, created];
      });
    } catch (error) {
      setMessages(prev => prev.filter(m => m.id !== tempId));
      setText(content);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const renderMessageStatus = (message) => {
    if (message.pending) {
      return <Clock3 className="w-2.5 h-2.5" />;
    }
    if (message.read) {
      return <CheckCheck className="w-2.5 h-2.5 text-sky-300" />;
    }
    return <Check className="w-2.5 h-2.5" />;
  };

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 20, opacity: 0 }}
      className="flex flex-col w-72 h-96 rounded-xl overflow-hidden shadow-2xl border border-white/10"
      style={{ background: 'rgba(15,15,30,0.97)', backdropFilter: 'blur(16px)' }}
    >
      <div className="flex items-center gap-2 px-3 py-2 border-b border-white/10 flex-shrink-0"
        style={{ background: 'rgba(99,102,241,0.2)' }}>
        <div className="w-7 h-7 rounded-full bg-indigo-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
          {contact.name?.[0]?.toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white text-xs font-semibold truncate">{contact.name}</p>
          <p className="text-white/40 text-[10px] truncate capitalize">{contact.role}</p>
        </div>
        <button onClick={onMinimize} className="text-white/40 hover:text-white p-1"><Minimize2 className="w-3.5 h-3.5" /></button>
        <button onClick={onClose} className="text-white/40 hover:text-red-400 p-1"><X className="w-3.5 h-3.5" /></button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {messages.length === 0 && (
          <p className="text-white/30 text-xs text-center mt-8">Inicie a conversa!</p>
        )}
        {messages.map(m => {
          const mine = m.sender_email === currentUser.email;
          const pending = Boolean(m.pending);
          return (
            <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] px-3 py-1.5 rounded-2xl text-xs ${
                mine ? 'bg-indigo-600 text-white rounded-br-sm' : 'bg-white/10 text-white/90 rounded-bl-sm'
              } ${pending ? 'opacity-60' : ''}`}>
                <p>{m.content}</p>
                <div className="flex items-center justify-end gap-1 text-[9px] mt-0.5 opacity-60">
                  <span>
                    {pending
                      ? 'Enviando...'
                      : formatDistanceToNow(new Date(m.created_at), { addSuffix: true, locale: ptBR })}
                  </span>
                  {mine && renderMessageStatus(m)}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <div className="flex items-center gap-2 px-3 py-2 border-t border-white/10 flex-shrink-0">
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Mensagem..."
          className="flex-1 bg-white/10 text-white text-xs rounded-full px-3 py-1.5 outline-none placeholder-white/30 border border-white/10 focus:border-indigo-500"
        />
        <button onClick={send} disabled={!text.trim()}
          className="w-7 h-7 rounded-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 flex items-center justify-center transition-colors flex-shrink-0">
          <Send className="w-3 h-3 text-white" />
        </button>
      </div>
    </motion.div>
  );
}
