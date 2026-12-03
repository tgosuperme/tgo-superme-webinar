'use client';

import { useSyncExternalStore } from 'react';

import { EARLYBIRD } from '@/app/_landing/offer';

/* One shared clock for every countdown on the page, so they cannot drift
   apart. The deadline is stamped on first view and persisted, exactly as the
   client's HTML did. At zero the launch price shows as extended ("prolongé")
   and nothing locks: buying is never blocked (Atul, 2026-12-03). */

const FULL = Math.ceil(EARLYBIRD.durationMs / 1000);

let expiresAt = 0;
let current = FULL;
let timer: number | undefined;
const listeners = new Set<() => void>();

function init() {
  if (expiresAt) return;
  expiresAt = Date.now() + EARLYBIRD.durationMs;
  try {
    const stored = Number(window.localStorage.getItem(EARLYBIRD.storageKey));
    if (Number.isFinite(stored) && stored > 0) expiresAt = stored;
    else window.localStorage.setItem(EARLYBIRD.storageKey, String(expiresAt));
  } catch {
    /* storage blocked: the deadline lives for this page view only */
  }
}

function tick() {
  const s = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
  if (s === current) return;
  current = s;
  listeners.forEach((l) => l());
}

function onStorage(e: StorageEvent) {
  const v = Number(e.newValue);
  if (e.key === EARLYBIRD.storageKey && v > 0) {
    expiresAt = Math.min(expiresAt, v);
    tick();
  }
}

function subscribe(listener: () => void) {
  init();
  listeners.add(listener);
  if (timer === undefined) {
    timer = window.setInterval(tick, 250);
    window.addEventListener('storage', onStorage);
    document.addEventListener('visibilitychange', tick);
  }
  tick();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer !== undefined) {
      window.clearInterval(timer);
      timer = undefined;
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', tick);
    }
  };
}

export function useEarlybird() {
  const seconds = useSyncExternalStore(subscribe, () => current, () => FULL);
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  return { seconds, ended: seconds === 0, clock: `${mm}:${ss}` };
}
