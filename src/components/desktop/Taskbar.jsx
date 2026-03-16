import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';

export default function Taskbar({ openWindows, onTaskClick, onStartClick, startOpen, currentTime }) {
  const { logout } = useAuth();
  return (
    <div className="absolute bottom-0 left-0 right-0 h-12 bg-slate-900/95 backdrop-blur-md flex items-center px-2 gap-1 z-[9999] border-t border-white/10">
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
        <span className="hidden sm:block">EduGestão</span>
      </button>

      <div className="w-px h-6 bg-white/20 mx-1" />

      {/* Open windows */}
      <div className="flex items-center gap-1 flex-1 overflow-x-auto">
        {openWindows.map(win => (
          <button
            key={win.id}
            onClick={() => onTaskClick(win.id)}
            className={`flex items-center gap-2 px-3 h-8 rounded-lg text-sm text-white truncate max-w-[160px] transition-all ${
              win.focused ? 'bg-white/20 border border-white/30' : 'hover:bg-white/10'
            } ${win.minimized ? 'opacity-60' : ''}`}
          >
            {win.icon && <win.icon className="w-4 h-4 flex-shrink-0" style={{ color: win.iconColor }} />}
            <span className="truncate">{win.title}</span>
          </button>
        ))}
      </div>

      {/* Clock */}
      <div className="text-white text-xs text-right px-2 flex-shrink-0">
        <div className="font-mono">{currentTime}</div>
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