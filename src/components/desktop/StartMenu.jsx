import React from 'react';
import { motion } from 'framer-motion';

export default function StartMenu({ apps, onOpenApp, onClose }) {
  return (
    <div className="fixed inset-0 z-[10000] pointer-events-none">
      {/* Backdrop - captures clicks to close menu */}
      <div 
        className="absolute inset-0 z-0 pointer-events-auto bg-black/5" 
        onClick={onClose} 
      />
      
      {/* Menu Panel */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="absolute bottom-14 left-2 w-80 rounded-3xl shadow-2xl z-10 overflow-hidden pointer-events-auto border border-black/10"
        style={{
          background: 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(30px)',
          WebkitBackdropFilter: 'blur(30px)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
        }}
      >
        <div className="p-5 border-b border-black/10 relative overflow-hidden bg-gradient-to-br from-indigo-500/10 to-purple-500/10">
          <div className="relative z-10">
            <h2 className="text-slate-800 font-bold text-xl tracking-tight">Project WG</h2>
            <p className="text-indigo-600/70 text-[10px] uppercase tracking-widest mt-0.5 font-semibold">Ecossistema Escolar</p>
          </div>
        </div>

        <div className="p-4 grid grid-cols-3 gap-3 max-h-[400px] overflow-y-auto custom-scrollbar">
          {apps.map(app => (
            <button
              key={app.id}
              onClick={(e) => { 
                e.stopPropagation();
                onOpenApp(app.id); 
                onClose(); 
              }}
              className="flex flex-col items-center gap-2 p-3 rounded-2xl hover:bg-black/10 transition-all text-slate-800 group relative active:scale-95"
            >
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-lg transition-transform group-hover:scale-110 group-hover:rotate-3"
                style={{ 
                  background: `linear-gradient(135deg, ${app.bgColor}aa, ${app.bgColor})`,
                  border: '1px solid rgba(255,255,255,0.1)'
                }}>
                {app.icon && <app.icon className="w-7 h-7" style={{ color: app.iconColor || 'white' }} />}
              </div>
              <span className="text-[11px] font-medium text-center leading-tight text-slate-700 group-hover:text-slate-900 transition-colors">
                {app.title}
              </span>
            </button>
          ))}
        </div>
        
        <div className="p-3 bg-black/5 flex justify-center text-[10px] text-slate-400 uppercase tracking-widest font-bold">
          v1.0.0 Stable
        </div>
      </motion.div>
    </div>
  );
}