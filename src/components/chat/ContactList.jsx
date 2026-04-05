import React, { useState, useEffect } from 'react';
import { UserProfileApi } from '@/api/supabaseApi';
import { Search, X, MessageSquare } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ContactList({ currentUser, onSelectContact, onClose, unreadCounts }) {
  const [profiles, setProfiles] = useState([]);
  const [search, setSearch] = useState('');
  const allowedRoles = new Set(['administrador', 'coordenador', 'secretario', 'professor']);

  useEffect(() => {
    UserProfileApi.filter({ status: 'ativo' }, 'full_name', 100).then(setProfiles);
  }, []);

  const contacts = profiles
    .filter(p => p.user_email !== currentUser.email)
    .filter(p => allowedRoles.has(p.profile_type))
    .filter(p => !search || p.full_name?.toLowerCase().includes(search.toLowerCase()))
    .map(p => ({ email: p.user_email, name: p.full_name, role: p.profile_type }));

  const roleColor = {
    administrador: 'bg-red-500',
    coordenador: 'bg-orange-500',
    professor: 'bg-indigo-500',
    secretario: 'bg-yellow-500',
    aluno: 'bg-green-500',
  };

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 20, opacity: 0 }}
      className="flex flex-col w-64 h-80 rounded-xl overflow-hidden shadow-2xl border border-white/10"
      style={{ background: 'rgba(15,15,30,0.97)', backdropFilter: 'blur(16px)' }}
    >
      <div className="flex items-center justify-between px-3 py-2 border-b border-white/10 flex-shrink-0"
        style={{ background: 'rgba(99,102,241,0.2)' }}>
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-indigo-400" />
          <span className="text-white text-xs font-semibold">Mensagens</span>
        </div>
        <button onClick={onClose} className="text-white/40 hover:text-white"><X className="w-3.5 h-3.5" /></button>
      </div>

      <div className="px-3 py-2 border-b border-white/10 flex-shrink-0">
        <div className="flex items-center gap-2 bg-white/10 rounded-full px-3 py-1">
          <Search className="w-3 h-3 text-white/40" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar..."
            className="bg-transparent text-white text-xs outline-none flex-1 placeholder-white/30"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-1">
        {contacts.length === 0 && (
          <p className="text-white/30 text-xs text-center mt-6">Nenhum contato encontrado</p>
        )}
        {contacts.map(c => {
          const unread = unreadCounts[c.email] || 0;
          return (
            <button key={c.email} onClick={() => onSelectContact(c)}
              className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-white/10 transition-colors text-left">
              <div className="relative flex-shrink-0">
                <div className={`w-8 h-8 rounded-full ${roleColor[c.role] || 'bg-slate-500'} flex items-center justify-center text-white text-xs font-bold`}>
                  {c.name?.[0]?.toUpperCase()}
                </div>
                {unread > 0 && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                    <span className="text-[9px] text-white font-bold">{unread > 9 ? '9+' : unread}</span>
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-xs font-medium truncate">{c.name}</p>
                <p className="text-white/40 text-[10px] capitalize">{c.role}</p>
              </div>
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
