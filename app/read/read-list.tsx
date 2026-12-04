'use client';

import { BookList, EmptyState, RemoveButton } from '@/components/book/book-list';
import { useLibrary } from '@/hooks/use-library';
import { formatReadAt } from '@/lib/library';

export function ReadList() {
  const { read, ready, toggleRead } = useLibrary();
  if (!ready) return null;
  if (read.length === 0) {
    return (
      <EmptyState>
        読んだ本はまだありません。
        <br />
        本の詳細ページで「読んだ」を押すと記録されます。
      </EmptyState>
    );
  }
  const entries = [...read]
    .sort((a, b) => b.readAt.localeCompare(a.readAt))
    .map((r) => ({ id: r.id, note: `${formatReadAt(r.readAt)}に記録` }));
  return (
    <BookList
      entries={entries}
      renderAction={(id, title) => (
        <RemoveButton
          label="取り消す"
          onClick={() => {
            if (window.confirm(`「${title}」の読んだ記録を取り消しますか？`)) toggleRead(id);
          }}
        />
      )}
    />
  );
}
