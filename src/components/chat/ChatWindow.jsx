import React, { useState, useEffect, useRef } from 'react';
import { DirectMessageApi } from '@/api/supabaseApi';
import { supabase } from '@/lib/supabase';
import { Send, X, Minimize2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion } from 'framer-motion';

function makeConversationId(emailA, emailB) {
  return [emailA, emailB].sort().join('__');
}

export default function ChatWindow({ contact, currentUser, onClose, onMinimize }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const bottomRef = useRef(null);
  const convId = makeConversationId(currentUser.email, contact.email);

  useEffect(() => {
    loadMessages();

    // Supabase Realtime subscription
    const channel = supabase
      .channel(`chat_${convId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'direct_messages',
        filter: `conversation_id=eq.${convId}`,
      }, (payload) => {
        setMessages(prev => {
          if (prev.find(m => m.id === payload.new.id)) return prev;
          return [...prev, payload.new];
        });
        // Mark as read if we're the recipient
        if (payload.new.recipient_email === currentUser.email && !payload.new.read) {
          DirectMessageApi.update(payload.new.id, { read: true }).catch(() => {});
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [convId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadMessages = async () => {
    const msgs = await DirectMessageApi.filter({ conversation_id: convId }, 'created_at', 100);
    setMessages(msgs);
    msgs.forEach(m => {
      if (m.recipient_email === currentUser.email && !m.read) {
        DirectMessageApi.update(m.id, { read: true }).catch(() => {});
      }
    });
  };

  const send = async () => {
    if (!text.trim()) return;
    const payload = {
      conversation_id: convId,
      sender_email: currentUser.email,
      sender_name: currentUser.full_name || currentUser.email,
      recipient_email: contact.email,
      recipient_name: contact.name,
      content: text.trim(),
      read: false,
    };
    setText('');
    await DirectMessageApi.create(payload);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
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
          return (
            <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] px-3 py-1.5 rounded-2xl text-xs ${
                mine ? 'bg-indigo-600 text-white rounded-br-sm' : 'bg-white/10 text-white/90 rounded-bl-sm'
              }`}>
                <p>{m.content}</p>
                <p className="text-[9px] mt-0.5 opacity-50">
                  {formatDistanceToNow(new Date(m.created_at), { addSuffix: true, locale: ptBR })}
                </p>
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
