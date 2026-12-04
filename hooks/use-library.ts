'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  getServerSnapshot,
  getSnapshot,
  setChildAge,
  subscribe,
  toggleFavorite,
  toggleRead,
} from '@/lib/library';

export function useLibrary() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  // サーバー描画時は保存内容が見えないため、読み込み完了まで「空です」表示を出さない
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  return {
    ...state,
    ready,
    isFavorite: (id: string) => state.favorites.includes(id),
    isRead: (id: string) => state.read.some((r) => r.id === id),
    readIds: state.read.map((r) => r.id),
    toggleFavorite,
    toggleRead,
    setChildAge,
  };
}
