import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft, ExternalLink } from 'lucide-react';
import { BookCover } from '@/components/book/book-cover';
import { FavoriteButton, ReadButton } from '@/components/book/book-actions';
import { formatAgeRange, getAllBooks, getBookById, storeLinks } from '@/lib/books';

type Params = { id: string };

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return getAllBooks().map((book) => ({ id: book.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { id } = await params;
  const book = getBookById(safeDecode(id));
  return book ? { title: book.title, description: book.summary } : {};
}

export default async function BookPage({ params }: { params: Promise<Params> }) {
  const { id } = await params;
  const book = getBookById(safeDecode(id));
  if (!book) notFound();

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6">
      <Link
        href="/"
        className="inline-flex min-h-[44px] items-center gap-1 rounded-full text-sm text-ink/70 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        えらぶ画面にもどる
      </Link>

      <article className="mt-2 rounded-3xl border border-brand-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
          <BookCover src={book.coverUrl} title={book.title} className="h-56 w-40 shrink-0" />
          <div className="w-full min-w-0">
            <h1 className="break-words text-2xl font-bold leading-snug text-ink">
              {book.title}
            </h1>
            {book.author ? (
              <p className="mt-2 break-words text-base text-ink/70">{book.author}</p>
            ) : null}
            <p className="mt-2 inline-block rounded-full bg-leaf-50 px-3 py-1 text-sm font-medium text-leaf-700">
              対象年齢：{formatAgeRange(book)}
            </p>
            {book.tags.length > 0 ? (
              <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="この本に合う悩み">
                {book.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full border border-brand-200 px-3 py-0.5 text-xs text-brand-700"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>

        {book.summary ? (
          <section className="mt-6">
            <h2 className="text-base font-bold text-ink">あらすじ</h2>
            <p className="mt-2 whitespace-pre-wrap text-base leading-relaxed text-ink">
              {book.summary}
            </p>
          </section>
        ) : null}

        <section className="mt-6" aria-label="記録する">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <ReadButton bookId={book.id} />
            <FavoriteButton bookId={book.id} />
          </div>
        </section>

        <section className="mt-6">
          <h2 className="text-base font-bold text-ink">ネット書店で探す</h2>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {storeLinks(book).map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full bg-brand-600 px-4 text-base font-medium text-white shadow-sm transition hover:bg-brand-700 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
              >
                {link.label}
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">（新しいタブで開きます）</span>
              </a>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
}
