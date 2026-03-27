import React, { useState } from 'react';
import { Rnd } from 'react-rnd';
import { motion } from 'framer-motion';
import { X, Minus, Maximize2, Minimize2 } from 'lucide-react';
import ErrorBoundary from '@/components/common/ErrorBoundary';

const getStoredState = (id) => {
  try { return JSON.parse(localStorage.getItem(`win_${id}`)) || {}; }
  catch { return {}; }
};

const saveState = (id, state) => {
  try { localStorage.setItem(`win_${id}`, JSON.stringify(state)); } catch {}
};

export default function Window({ id, title, icon: Icon, iconColor, children, onClose, onMinimize, onFocus, zIndex, minimized }) {
  const stored = getStoredState(id);
  const [pos, setPos] = useState(stored.pos || { x: 60 + (zIndex % 10) * 30, y: 40 + (zIndex % 8) * 25 });
  const [size, setSize] = useState(stored.size || { width: 900, height: 580 });
  const [isMaximized, setIsMaximized] = useState(false);
  const [preMax, setPreMax] = useState(null);

  const toggleMaximize = () => {
    if (isMaximized) {
      setIsMaximized(false);
      if (preMax) { setPos(preMax.pos); setSize(preMax.size); }
    } else {
      setPreMax({ pos, size });
      setIsMaximized(true);
    }
  };

  const handleDragStop = (e, d) => {
    const newPos = { x: d.x, y: d.y };
    setPos(newPos);
    saveState(id, { pos: newPos, size });
  };

  const handleResizeStop = (e, dir, ref, delta, position) => {
    const newSize = { width: ref.offsetWidth, height: ref.offsetHeight };
    const newPos = { x: position.x, y: position.y };
    setSize(newSize);
    setPos(newPos);
    saveState(id, { pos: newPos, size: newSize });
  };

  const titleBar = (
    <div
      className="window-titlebar flex items-center justify-between px-3 h-9 bg-slate-900 text-white select-none flex-shrink-0 cursor-move"
      onDoubleClick={toggleMaximize}
    >
      <div className="flex items-center gap-2">
        {Icon && <Icon className="w-4 h-4" style={{ color: iconColor }} />}
        <span className="text-sm font-medium truncate">{title}</span>
      </div>
      <div className="flex items-center gap-0.5">
        <button onClick={onMinimize} className="w-8 h-7 flex items-center justify-center hover:bg-white/20 rounded transition-colors" title="Minimizar">
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button onClick={toggleMaximize} className="w-8 h-7 flex items-center justify-center hover:bg-white/20 rounded transition-colors" title="Maximizar">
          {isMaximized ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
        <button onClick={onClose} className="w-8 h-7 flex items-center justify-center hover:bg-red-500 rounded transition-colors" title="Fechar">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );

  const content = (
    <motion.div
      initial={{ scale: 0.88, opacity: 0, y: 16 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0.88, opacity: 0, y: 16 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      className="flex flex-col w-full h-full bg-white rounded-xl overflow-hidden shadow-2xl"
      style={{ border: '1px solid rgba(255,255,255,0.15)', zIndex }}
      onMouseDown={onFocus}
    >
      {titleBar}
      <div className="flex-1 overflow-auto bg-slate-50">
        <ErrorBoundary>
          {children}
        </ErrorBoundary>
      </div>
    </motion.div>
  );

  if (isMaximized) {
    return (
      <div className="absolute inset-0 pointer-events-auto" style={{ zIndex, display: minimized ? 'none' : 'block' }} onMouseDown={onFocus}>
        {content}
      </div>
    );
  }

  return (
    <Rnd
      position={pos}
      size={size}
      onDragStop={handleDragStop}
      onResizeStop={handleResizeStop}
      dragHandleClassName="window-titlebar"
      cancel="button"
      minWidth={420}
      minHeight={300}
      bounds="parent"
      style={{ zIndex, display: minimized ? 'none' : 'block' }}
      className="pointer-events-auto"
    >
      {content}
    </Rnd>
  );
}