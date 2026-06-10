/* eslint-env browser */
/* global window, setTimeout */
import React from 'react';

/**
 * A robust wrapper for React.lazy that automatically retries dynamic imports
 * if they fail due to network glitches or chunk model changes after a deployment (File/Chunk not found).
 */
export function lazyWithRetry<T extends React.ComponentType<any>>(
  importFn: () => Promise<{ default: T } | { [key: string]: T }>,
  componentName?: string,
  retries = 3,
  delay = 1000
): React.LazyExoticComponent<T> {
  return React.lazy(async () => {
    let lastError: any = null;
    
    for (let i = 0; i < retries; i++) {
      try {
        const module = await importFn();
        
        // Handle common ES Module formats
        if ('default' in module) {
          return { default: module.default as T };
        }
        
        // If a specific named export was requested
        if (componentName && (module as any)[componentName]) {
          return { default: (module as any)[componentName] as T };
        }
        
        // Search for any exported React Component or function as fallback
        const keys = Object.keys(module);
        if (keys.length > 0) {
          return { default: (module as any)[keys[0]] as T };
        }
        
        throw new Error("No exported component found in module");
      } catch (error: any) {
        lastError = error;
        
        // Detect chunk loading / dynamic import fetch errors
        const errorMsg = error?.message || '';
        const isChunkError = 
          errorMsg.includes("Failed to fetch dynamically imported module") ||
          errorMsg.includes("chunk-load") ||
          errorMsg.includes("Loading chunk") ||
          error?.name === "TypeError" ||
          errorMsg.includes("Failed to fetch");
          
        if (isChunkError && i < retries - 1) {
          console.warn(
            `[Vite Lazy-Retry] Echec de l'import de ${componentName || 'composant'} (tentative ${i + 1}/${retries}). Nouvelle tentative dans ${delay}ms...`
          );
          await new Promise((resolve) => setTimeout(resolve, delay));
          continue;
        }
        
        break;
      }
    }
    
    // If we reach here, it failed completely. Log error and return fallback
    console.error(`[Vite Lazy-Retry] Import de ${componentName || 'composant'} impossible après ${retries} tentatives :`, lastError);
    
    const ChunkErrorFallback = () => (
      <div id="dynamic-import-failed-fallback" className="p-8 my-4 border border-slate-100 dark:border-neutral-800 bg-slate-50/50 dark:bg-neutral-900/50 rounded-3xl text-center space-y-4 shadow-sm">
        <p className="text-xs font-bold text-slate-800 dark:text-neutral-200 uppercase tracking-wider">
          Mise à jour disponible ou erreur réseau
        </p>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          Une mise à jour ou un re-déploiement de la plateforme nécessite l'actualisation de vos fichiers locaux.
        </p>
        <button 
          onClick={() => window.location.reload()} 
          className="px-5 py-2.5 text-[10px] font-black uppercase tracking-wider text-white bg-primary rounded-xl hover:brightness-110 active:scale-95 transition"
        >
          Actualiser l'application
        </button>
      </div>
    );
    
    return { default: ChunkErrorFallback as unknown as T };
  });
}
