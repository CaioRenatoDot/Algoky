import { useSyncExternalStore } from 'react';

const HOUR = 60 * 60 * 1000;

/**
 * Registra o service worker (só no build de produção). Quando um deploy novo
 * termina de instalar, chama `onUpdate` com a função que troca de versão e
 * recarrega a página; a pessoa decide a hora, para não perder o que digitou.
 */
export function registerServiceWorker(onUpdate: (apply: () => void) => void): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js').then((reg) => {
      let accepted = false;
      const offer = (worker: ServiceWorker) =>
        onUpdate(() => {
          accepted = true;
          worker.postMessage({ type: 'skip-waiting' });
        });
      // Na primeira visita o worker assume a página sem recarregar; só o "Atualizar" recarrega.
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (accepted) window.location.reload();
      });
      if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const worker = reg.installing;
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) offer(worker);
        });
      });
      setInterval(() => void reg.update().catch(() => undefined), HOUR);
    });
  });
}

/* ---------- Instalação ("Adicionar à tela inicial") ---------- */

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export type InstallState = 'installed' | 'available' | 'unavailable';

let deferred: InstallPromptEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

if (typeof window !== 'undefined') {
  installed = window.matchMedia?.('(display-mode: standalone)').matches ?? false;
  // O navegador oferece a instalação cedo; guardamos o evento para o botão usar depois.
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferred = event as InstallPromptEvent;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    deferred = null;
    notify();
  });
}

const snapshot = (): InstallState =>
  installed ? 'installed' : deferred ? 'available' : 'unavailable';

export function useInstallState(): InstallState {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    snapshot,
    () => 'unavailable',
  );
}

/** Abre o diálogo de instalação do navegador. */
export async function promptInstall(): Promise<void> {
  const event = deferred;
  if (!event) return;
  await event.prompt();
  await event.userChoice;
  deferred = null;
  notify();
}
