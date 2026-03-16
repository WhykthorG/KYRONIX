import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';

export default function DesktopIcon({ app, onOpen, initialPosition, onPositionChange }) {
  const [selected, setSelected] = useState(false);
  const [dragging, setDragging] = useState(false);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const didDrag = useRef(false);

  return (
    <motion.div
      drag
      dragMomentum={false}
      animate={initialPosition}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      style={{ position: 'absolute', cursor: dragging ? 'grabbing' : 'grab', zIndex: dragging ? 50 : selected ? 10 : 5 }}
      onDragStart={(e, info) => {
        didDrag.current = false;
        setDragging(true);
        dragStartPos.current = { x: info.point.x, y: info.point.y };
      }}
      onDrag={(e, info) => {
        const dx = Math.abs(info.point.x - dragStartPos.current.x);
        const dy = Math.abs(info.point.y - dragStartPos.current.y);
        if (dx > 5 || dy > 5) didDrag.current = true;
      }}
      onDragEnd={(e, info) => {
        setDragging(false);
        if (onPositionChange) {
          onPositionChange(app.id, { x: info.point.x - 44, y: info.point.y - 44 });
        }
      }}
      onClick={() => {
        if (didDrag.current) return;
        setSelected(s => !s);
      }}
      onDoubleClick={() => {
        if (didDrag.current) return;
        onOpen(app.id);
        setSelected(false);
      }}
    >
      <div className={`flex flex-col items-center gap-1 p-2 rounded-xl w-20 transition-all select-none ${
        selected ? 'bg-white/25' : dragging ? 'bg-white/20 scale-105' : 'hover:bg-white/10'
      }`}>
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg"
          style={{ background: app.bgColor || 'rgba(255,255,255,0.15)' }}
        >
          {app.icon && <app.icon className="w-7 h-7" style={{ color: app.iconColor || 'white' }} />}
        </div>
        <span
          className="text-white text-xs text-center leading-tight font-medium w-full"
          style={{ textShadow: '0 1px 4px rgba(0,0,0,0.9)' }}
        >
          {app.title}
        </span>
      </div>
    </motion.div>
  );
}