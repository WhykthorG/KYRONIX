/**
 * src/lib/stores/windowStore.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Zustand store para gerenciar estado global de janelas (Desktop).
 * 
 * Evita:
 *   - Desmontagem de componentes quando muda tab
 *   - Perda de dados de forma não intencional
 *   - Recarregamento desnecessário de queries
 *
 * Uso:
 *   import { useWindowStore } from '@/lib/stores/windowStore';
 *   
 *   const windows = useWindowStore(state => state.windows);
 *   const openWindow = useWindowStore(state => state.openWindow);
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useWindowStore = create(
  persist(
    (set, get) => ({
      // Estado: array de janelas abertas
      windows: [],

      // Abre uma nova janela (se não existir)
      openWindow: (app) => {
        const existing = get().windows.find(w => w.id === app.id);
        if (existing) {
          // Se já existe, apenas traz para frente e atualiza as propriedades se fornecidas
          set(state => ({
            windows: [
              ...state.windows.filter(w => w.id !== app.id),
              { ...existing, zIndex: Date.now(), ...(app.appProps && { appProps: app.appProps }) }
            ]
          }));
        } else {
          // Cria nova janela
          set(state => ({
            windows: [
              ...state.windows,
              {
                id: app.id,
                appKey: app.key,
                title: app.title,
                icon: app.icon,
                appProps: app.appProps,
                zIndex: Date.now(),
                isMinimized: false,
                isMaximized: false,
                position: { x: 50 + state.windows.length * 20, y: 50 + state.windows.length * 20 },
                size: { width: 800, height: 600 }
              }
            ]
          }));
        }
      },

      // Fecha uma janela
      closeWindow: (windowId) => {
        set(state => ({
          windows: state.windows.filter(w => w.id !== windowId)
        }));
      },

      // Fecha todas as janelas
      closeAllWindows: () => {
        set({ windows: [] });
      },

      // Traz janela para frente
      focusWindow: (windowId) => {
        set(state => ({
          windows: state.windows.map(w =>
            w.id === windowId
              ? { ...w, zIndex: Date.now() }
              : w
          )
        }));
      },

      // Minimiza/restaura janela
      toggleMinimize: (windowId) => {
        set(state => ({
          windows: state.windows.map(w =>
            w.id === windowId
              ? { ...w, isMinimized: !w.isMinimized }
              : w
          )
        }));
      },

      // Maximiza/restaura janela
      toggleMaximize: (windowId) => {
        set(state => ({
          windows: state.windows.map(w =>
            w.id === windowId
              ? { ...w, isMaximized: !w.isMaximized }
              : w
          )
        }));
      },

      // Atualiza posição de janela
      updateWindowPosition: (windowId, position) => {
        set(state => ({
          windows: state.windows.map(w =>
            w.id === windowId
              ? { ...w, position }
              : w
          )
        }));
      },

      // Atualiza tamanho de janela
      updateWindowSize: (windowId, size) => {
        set(state => ({
          windows: state.windows.map(w =>
            w.id === windowId
              ? { ...w, size }
              : w
          )
        }));
      },

      // Obtém janela por ID
      getWindow: (windowId) => {
        return get().windows.find(w => w.id === windowId);
      },

      // Verifica se janela está aberta
      isWindowOpen: (windowId) => {
        return get().windows.some(w => w.id === windowId);
      },

      // Conta janelas abertas
      getOpenWindowsCount: () => {
        return get().windows.length;
      },
    }),
    {
      name: 'window-store', // Nome da storage persistida
      partialize: (state) => ({
        // Persiste apenas janelas abertas (não positions/sizes que mudam muito)
        windows: state.windows.map(w => ({
          ...w,
          // Não persiste state de minimized/maximized, pois pode ser confuso
          isMinimized: false,
          isMaximized: false,
        }))
      })
    }
  )
);

/**
 * Hook auxiliar para obter janela com fallback type-safe
 */
export function useWindow(windowId) {
  return useWindowStore(state => state.getWindow(windowId));
}

/**
 * Hook auxiliar para verificar se janela está aberta
 */
export function useIsWindowOpen(windowId) {
  return useWindowStore(state => state.isWindowOpen(windowId));
}

/**
 * Hook para debug (mostra todas as janelas abertas)
 */
export function useWindowsDebug() {
  const windows = useWindowStore(state => state.windows);
  if (import.meta.env.DEV) {
    console.log('[WindowStore]', windows);
  }
  return windows;
}
