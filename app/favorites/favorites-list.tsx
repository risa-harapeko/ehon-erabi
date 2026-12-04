'use client';

import { BookList, EmptyState, RemoveButton } from '@/components/book/book-list';
import { useLibrary } from '@/hooks/use-library';

export function FavoritesList() {
  const { favorites, ready, toggleFavorite } = useLibrary();
  if (!ready) return null;
  if (favorites.length === 0) {
    return <EmptyState>お気に入りの本はまだありません。</EmptyState>;
  }
  // 新しく追加した順に表示する
  const entries = [...favorites].reverse().map((id) => ({ id }));
  return (
    <BookList
      entries={entries}
      renderAction={(id, title) => (
        <RemoveButton
          label="外す"
          onClick={() => {
            if (window.confirm(`「${title}」をお気に入りから外しますか？`)) toggleFavorite(id);
          }}
        />
      )}
    />
  );
}
