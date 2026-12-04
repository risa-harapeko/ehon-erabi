'use client';

import { findBookByTitle } from '@/lib/books';

export type ReadRecord = { id: string; readAt: string };

export type LibraryState = {
  favorites: string[];
  read: ReadRecord[];
  childAge: number | null;
};

const KEYS = {
  favorites: 'ehon:favorites',
  read: 'ehon:read',
  childAge: 'ehon:child-age',
} as const;

// 旧バージョン（本棚パネル）の保存データ
const LEGACY_BOOKSHELF_KEY = 'ehon-erabi:bookshelf';
const LEGACY_MIGRATED_KEY = 'ehon:legacy-migrated';

const MAX_ITEMS = 500;
export const CHILD_AGES = [0, 1, 2, 3, 4, 5, 6] as const;

const EMPTY: LibraryState = { favorites: [], read: [], childAge: null };

let state: LibraryState = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function readJson(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as unknown) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // localStorage が使えない・容量不足のときは保存をあきらめる
  }
}

function parseFavorites(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const ids = value.filter((v): v is string => typeof v === 'string' && v !== '');
  return Array.from(new Set(ids)).slice(-MAX_ITEMS);
}

function parseRead(value: unknown): ReadRecord[] {
  if (!Array.isArray(value)) return [];
  const byId = new Map<string, ReadRecord>();
  for (const entry of value) {
    if (!entry || typeof entry !== 'object') continue;
    const { id, readAt } = entry as Record<string, unknown>;
    if (typeof id !== 'string' || !id || typeof readAt !== 'string') continue;
    byId.set(id, { id, readAt });
  }
  return Array.from(byId.values()).slice(-MAX_ITEMS);
}

function parseAge(value: unknown): number | null {
  return typeof value === 'number' && (CHILD_AGES as readonly number[]).includes(value)
    ? value
    : null;
}

/**
 * 旧「本棚」の記録（タイトルで保存）を、books.json と照合して ID に移す。
 * 照合できなかった本は、books.json に追加されたあとの読み込みで再度試す。
 */
function migrateLegacy(current: LibraryState): LibraryState {
  const legacy = readJson(LEGACY_BOOKSHELF_KEY);
  const list = Array.isArray(legacy)
    ? legacy
    : Array.isArray((legacy as { books?: unknown } | null)?.books)
      ? (legacy as { books: unknown[] }).books
      : null;
  if (!list) return current;

  const migrated = new Set(
    (Array.isArray(readJson(LEGACY_MIGRATED_KEY))
      ? (readJson(LEGACY_MIGRATED_KEY) as unknown[])
      : []
    ).filter((v): v is string => typeof v === 'string'),
  );

  let favorites = current.favorites;
  let read = current.read;
  let changed = false;

  for (const entry of list) {
    if (!entry || typeof entry !== 'object') continue;
    const { title, shelf, recordedAt } = entry as Record<string, unknown>;
    if (typeof title !== 'string' || migrated.has(title)) continue;
    const book = findBookByTitle(title);
    if (!book) continue;

    if (shelf === 'want' && !favorites.includes(book.id)) {
      favorites = [...favorites, book.id];
    } else if (shelf === 'read' && !read.some((r) => r.id === book.id)) {
      const date =
        typeof recordedAt === 'string' && !Number.isNaN(Date.parse(recordedAt))
          ? new Date(recordedAt).toISOString()
          : new Date().toISOString();
      read = [...read, { id: book.id, readAt: date }];
    }
    migrated.add(title);
    changed = true;
  }

  if (!changed) return current;
  writeJson(LEGACY_MIGRATED_KEY, Array.from(migrated));
  const next = { ...current, favorites, read };
  writeJson(KEYS.favorites, next.favorites);
  writeJson(KEYS.read, next.read);
  return next;
}

function loadFromStorage(): LibraryState {
  const base: LibraryState = {
    favorites: parseFavorites(readJson(KEYS.favorites)),
    read: parseRead(readJson(KEYS.read)),
    childAge: parseAge(readJson(KEYS.childAge)),
  };
  return migrateLegacy(base);
}

function ensureLoaded(): void {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  state = loadFromStorage();
  window.addEventListener('storage', (event) => {
    if (event.key && !Object.values(KEYS).includes(event.key as never)) return;
    state = loadFromStorage();
    emit();
  });
}

function emit(): void {
  listeners.forEach((listener) => listener());
}

function update(next: LibraryState): void {
  if (next.favorites !== state.favorites) writeJson(KEYS.favorites, next.favorites);
  if (next.read !== state.read) writeJson(KEYS.read, next.read);
  if (next.childAge !== state.childAge) writeJson(KEYS.childAge, next.childAge);
  state = next;
  emit();
}

export function subscribe(listener: () => void): () => void {
  ensureLoaded();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getSnapshot(): LibraryState {
  ensureLoaded();
  return state;
}

export function getServerSnapshot(): LibraryState {
  return EMPTY;
}

export function toggleFavorite(id: string): void {
  const has = state.favorites.includes(id);
  update({
    ...state,
    favorites: has
      ? state.favorites.filter((f) => f !== id)
      : [...state.favorites, id].slice(-MAX_ITEMS),
  });
}

export function toggleRead(id: string): void {
  const has = state.read.some((r) => r.id === id);
  update({
    ...state,
    read: has
      ? state.read.filter((r) => r.id !== id)
      : [...state.read, { id, readAt: new Date().toISOString() }].slice(-MAX_ITEMS),
  });
}

export function setChildAge(age: number | null): void {
  update({ ...state, childAge: parseAge(age) });
}

export function formatReadAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
}
