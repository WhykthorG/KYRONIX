import React from 'react';
import { motion } from 'framer-motion';

export default function StartMenu({ apps, onOpenApp, onClose }) {
  return (
    <>
      <div className="fixed inset-0 z-[9998]" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        transition={{ duration: 0.15 }}
        className="absolute bottom-14 left-2 w-80 rounded-2xl shadow-2xl z-[9999] overflow-hidden"
        style={{
          background: 'rgba(255, 255, 255, 0.08)',
          border: '3px solid rgba(255, 255, 255, 0.15)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}
      >
        <div className="p-4 border-b border-white/10 relative overflow-hidden">
          <div style={{
            position: 'absolute', inset: 0,
            background: 'repeating-linear-gradient(115deg, rgba(255,255,255,0.12) 0px, rgba(255,255,255,0.12) 200px, rgba(255,255,255,0.02) 200px, rgba(255,255,255,0.02) 400px)',
            filter: 'blur(5px)', opacity: 0.8, pointerEvents: 'none', zIndex: 0
          }} />
          <h2 className="text-white font-semibold text-lg relative z-10">EduGestão</h2>
          <p className="text-slate-300 text-xs mt-0.5 relative z-10">Sistema Escolar</p>
        </div>
        <div className="p-3 grid grid-cols-3 gap-2">
          {apps.map(app => (
            <button
              key={app.id}
              onClick={() => { onOpenApp(app.id); onClose(); }}
              className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-white/10 transition-all text-white group"
            >
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-lg"
                style={{ background: app.bgColor || 'rgba(255,255,255,0.1)' }}>
                {app.icon && <app.icon className="w-6 h-6" style={{ color: app.iconColor || 'white' }} />}
              </div>
              <span
                className="text-xs text-center leading-tight text-white group-hover:text-white"
                style={{ textShadow: '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000' }}
              >
                {app.title}
              </span>
            </button>
          ))}
        </div>
      </motion.div>
    </>
  );
}