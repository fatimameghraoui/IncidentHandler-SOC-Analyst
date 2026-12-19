'use client';
// React hook that reads the logged-in user from localStorage.
// ready = false while the page is still loading in the browser.
import { useMemo, useSyncExternalStore } from 'react';
import type { User } from './api';

function subscribe(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener('auth-change', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('auth-change', callback);
  };
}

function getSnapshot() {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');
  return token && user ? user : '';
}

export function useCurrentUser(): { user: User | null; ready: boolean } {
  const raw = useSyncExternalStore(subscribe, getSnapshot, () => null);
  return useMemo(() => {
    if (raw === null) return { user: null, ready: false };
    try {
      return { user: raw ? (JSON.parse(raw) as User) : null, ready: true };
    } catch {
      return { user: null, ready: true };
    }
  }, [raw]);
}
