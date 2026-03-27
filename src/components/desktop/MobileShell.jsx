import React, { useState, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import appRegistry from '@/lib/appRegistry';

/**
 * MobileShell — Responsive mobile layout for the school ERP.
 *
 * Renders apps in a full-screen card list instead of floating windows.
 * Tapping an app opens it full-screen with a back button.
 */
export default function MobileShell({ apps = [] }) {
  const [activeApp, setActiveApp] = useState(null);
  const { logout } = useAuth();

  if (activeApp) {
    const PageComponent = appRegistry[activeApp.page];
    return (
      <div className="fixed inset-0 flex flex-col bg-slate-50">
        {/* Mobile header */}
        <div className="flex items-center gap-3 px-4 h-12 bg-slate-900 text-white flex-shrink-0">
          <button
            onClick={() => setActiveApp(null)}
            className="w-8 h-8 flex items-center justify-center hover:bg-white/20 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          {activeApp.icon && (
            <activeApp.icon className="w-4 h-4" style={{ color: activeApp.iconColor }} />
          )}
          <span className="text-sm font-medium truncate">{activeApp.title}</span>
        </div>

        {/* Page content */}
        <div className="flex-1 overflow-auto">
          <Suspense fallback={
            <div className="flex items-center justify-center h-full">
              <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
            </div>
          }>
            {PageComponent ? <PageComponent /> : <div className="p-8 text-center text-slate-500">Módulo não encontrado</div>}
          </Suspense>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 flex flex-col bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900">
      {/* Mobile top bar */}
      <div className="flex items-center justify-between px-4 h-12 bg-black/20 backdrop-blur-sm text-white flex-shrink-0">
        <span className="text-sm font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
          Project WG
        </span>
        <button
          onClick={logout}
          className="text-xs text-slate-400 hover:text-white transition-colors px-3 py-1 rounded-lg hover:bg-white/10"
        >
          Sair
        </button>
      </div>

      {/* App grid */}
      <div className="flex-1 overflow-auto p-4">
        <div className="grid grid-cols-3 gap-3">
          <AnimatePresence>
            {apps.map((app, i) => (
              <motion.button
                key={app.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => setActiveApp(app)}
                className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 active:scale-95 transition-all"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: app.bgColor }}
                >
                  {app.icon && <app.icon className="w-6 h-6" style={{ color: app.iconColor }} />}
                </div>
                <span className="text-[11px] text-white/80 text-center leading-tight truncate w-full">
                  {app.title}
                </span>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
