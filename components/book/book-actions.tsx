'use client';

import { BookCheck, Heart } from 'lucide-react';
import { useLibrary } from '@/hooks/use-library';

const BASE =
  'inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full border px-4 text-base font-medium transition active:scale-95 focus-visible:outline-none focus-visible:ring-2';

export function FavoriteButton({ bookId, compact = false }: { bookId: string; compact?: boolean }) {
  const { isFavorite, toggleFavorite } = useLibrary();
  const on = isFavorite(bookId);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => toggleFavorite(bookId)}
      className={`${BASE} focus-visible:ring-brand-400 ${compact ? 'min-h-[44px] text-sm' : ''} ${
        on
          ? 'border-brand-600 bg-brand-600 text-white'
          : 'border-brand-200 bg-white text-brand-700 hover:bg-brand-50'
      }`}
    >
      <Heart className="h-4 w-4 shrink-0" aria-hidden="true" fill={on ? 'currentColor' : 'none'} />
      {on ? 'お気に入り済み' : 'お気に入り'}
    </button>
  );
}

export function ReadButton({ bookId }: { bookId: string }) {
  const { isRead, toggleRead } = useLibrary();
  const on = isRead(bookId);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => toggleRead(bookId)}
      className={`${BASE} focus-visible:ring-leaf-400 ${
        on
          ? 'border-leaf-600 bg-leaf-600 text-white'
          : 'border-leaf-600 bg-white text-leaf-700 hover:bg-leaf-50'
      }`}
    >
      <BookCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
      {on ? '読んだ（記録済み）' : '読んだ'}
    </button>
  );
}
