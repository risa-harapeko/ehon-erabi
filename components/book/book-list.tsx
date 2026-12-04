'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { BookCover } from '@/components/book/book-cover';
import { formatAgeRange, getBookById } from '@/lib/books';

export type BookListEntry = {
  id: string;
  note?: string;
};

type BookListProps = {
  entries: BookListEntry[];
  renderAction: (id: string, title: string) => ReactNode;
};

export function BookList({ entries, renderAction }: BookListProps) {
  return (
    <ul className="flex flex-col gap-3">
      {entries.map(({ id, note }) => {
        const book = getBookById(id);
        const title = book?.title ?? 'この本の情報は見つかりませんでした';
        return (
          <li
            key={id}
            className="flex items-center gap-3 rounded-3xl border border-brand-100 bg-white p-3 shadow-sm"
          >
            {book ? (
              <Link
                href={`/books/${encodeURIComponent(book.id)}`}
                className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
              >
                <BookCover src={book.coverUrl} title={book.title} className="h-20 w-14 shrink-0" />
                <div className="min-w-0">
                  <p className="break-words font-bold leading-snug text-ink">{book.title}</p>
                  {book.author ? (
                    <p className="truncate text-sm text-ink/70">{book.author}</p>
                  ) : null}
                  <p className="text-xs text-ink/60">
                    対象：{formatAgeRange(book)}
                    {note ? `　${note}` : ''}
                  </p>
                </div>
              </Link>
            ) : (
              <p className="min-w-0 flex-1 text-sm text-ink/60">{title}</p>
            )}
            <div className="shrink-0">{renderAction(id, title)}</div>
          </li>
        );
      })}
    </ul>
  );
}

export function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-[44px] items-center rounded-full border border-ink/20 bg-white px-3 text-sm text-ink/80 transition hover:bg-ink/5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
    >
      {label}
    </button>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-3xl border border-dashed border-brand-200 bg-white/70 p-6 text-center text-base text-ink/70">
      {children}
      <div className="mt-4">
        <Link
          href="/"
          className="inline-flex min-h-[48px] items-center rounded-full bg-brand-600 px-5 font-medium text-white shadow-sm transition hover:bg-brand-700 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
        >
          絵本をえらぶ
        </Link>
      </div>
    </div>
  );
}
