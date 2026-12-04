'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { BookOpen, ChevronRight, RotateCcw, Send, Sparkles } from 'lucide-react';
import { BookCover } from '@/components/book/book-cover';
import { FavoriteButton } from '@/components/book/book-actions';
import { useLibrary } from '@/hooks/use-library';
import { formatAgeRange, getBookById } from '@/lib/books';
import { CHILD_AGES } from '@/lib/library';
import {
  MAX_CONCERN_LENGTH,
  errorMessageForStatus,
  type RecommendResponse,
} from '@/lib/recommend';

const USER_STORAGE_KEY = 'ehon-erabi:user-id';
const CLIENT_TIMEOUT_MS = 35_000;

type Turn = {
  id: string;
  concern: string;
  age: number;
  status: 'loading' | 'done' | 'error';
  result?: RecommendResponse;
  error?: string;
};

const createId = () => Math.random().toString(36).slice(2);

function readOrCreateUserId(): string {
  try {
    const existing = window.localStorage.getItem(USER_STORAGE_KEY);
    if (existing) return existing;
    const id = crypto.randomUUID();
    window.localStorage.setItem(USER_STORAGE_KEY, id);
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

async function requestRecommendation(params: {
  concern: string;
  age: number;
  excludeIds: string[];
  user: string;
}): Promise<RecommendResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);
  try {
    const response = await fetch('/api/recommend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(errorMessageForStatus(response.status));
    const data = (await response.json()) as RecommendResponse;
    return {
      books: Array.isArray(data.books) ? data.books : [],
      message: typeof data.message === 'string' ? data.message : '',
    };
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error(errorMessageForStatus(504));
    }
    throw error instanceof Error && error.message
      ? error
      : new Error(errorMessageForStatus(500));
  } finally {
    clearTimeout(timeout);
  }
}

function ResultCard({ bookId, reason }: { bookId: string; reason: string }) {
  const book = getBookById(bookId);
  if (!book) return null;
  return (
    <article className="rounded-3xl border border-leaf-100 bg-white p-4 shadow-sm sm:p-5">
      <Link
        href={`/books/${encodeURIComponent(book.id)}`}
        className="group flex gap-4 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-leaf-400"
      >
        <BookCover src={book.coverUrl} title={book.title} className="h-28 w-20 shrink-0" />
        <div className="min-w-0 flex-1">
          <h3 className="break-words text-lg font-bold leading-snug text-ink group-hover:underline">
            {book.title}
          </h3>
          {book.author ? (
            <p className="mt-1 break-words text-sm text-ink/70">{book.author}</p>
          ) : null}
          <p className="mt-1 text-sm text-ink/70">対象：{formatAgeRange(book)}</p>
          <p className="mt-2 inline-flex items-center text-sm font-medium text-leaf-700">
            くわしく見る・買う
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </p>
        </div>
      </Link>
      {reason ? (
        <p className="mt-4 rounded-2xl bg-leaf-50 p-4 text-[15px] leading-relaxed text-ink">
          <span className="font-bold text-leaf-700">おすすめの理由：</span>
          {reason}
        </p>
      ) : null}
      <div className="mt-3 flex justify-end">
        <FavoriteButton bookId={book.id} compact />
      </div>
    </article>
  );
}

function TurnView({ turn, onRetry }: { turn: Turn; onRetry: (turn: Turn) => void }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-3xl rounded-br-md bg-brand-600 px-5 py-3 text-white shadow-sm">
          <p className="text-xs opacity-80">{turn.age}歳</p>
          <p className="whitespace-pre-wrap break-words text-base leading-relaxed">
            {turn.concern}
          </p>
        </div>
      </div>

      {turn.status === 'loading' ? (
        <div
          role="status"
          className="flex w-fit items-center gap-2 rounded-3xl rounded-tl-md border border-brand-100 bg-white px-5 py-4 text-base text-ink shadow-sm"
        >
          {[0, 150, 300].map((delay) => (
            <span
              key={delay}
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-leaf-500 motion-safe:animate-bounce"
              style={{ animationDelay: `${delay}ms` }}
            />
          ))}
          <span className="ml-1">絵本を選んでいます…</span>
        </div>
      ) : null}

      {turn.status === 'error' ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-3xl rounded-tl-md border border-red-200 bg-white px-5 py-4 text-base text-red-700 shadow-sm"
        >
          <p>{turn.error}</p>
          <button
            type="button"
            onClick={() => onRetry(turn)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-red-300 bg-white px-4 text-sm font-medium text-red-700 transition hover:bg-red-50 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            もう一度送る
          </button>
        </div>
      ) : null}

      {turn.status === 'done' && turn.result ? (
        <div className="flex flex-col gap-3">
          <p className="flex items-center gap-1.5 text-sm font-bold text-leaf-700">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {turn.result.books.length > 0
              ? `おすすめの絵本 ${turn.result.books.length}冊`
              : 'おすすめの絵本'}
          </p>
          {turn.result.message ? (
            <p className="whitespace-pre-wrap rounded-3xl rounded-tl-md border border-brand-100 bg-white px-5 py-3 text-base leading-relaxed text-ink shadow-sm">
              {turn.result.message}
            </p>
          ) : null}
          {turn.result.books.length === 0 ? (
            <p className="rounded-3xl border border-brand-100 bg-white px-5 py-3 text-base text-ink shadow-sm">
              ぴったりの絵本が見つかりませんでした。悩みの書き方を変えて、もう一度お試しください。
            </p>
          ) : (
            turn.result.books.map((rec) => (
              <ResultCard key={rec.id} bookId={rec.id} reason={rec.reason} />
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}

export function RecommendScreen() {
  const library = useLibrary();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [concern, setConcern] = useState('');
  const [userId, setUserId] = useState<string | null>(null);
  const [ageHint, setAgeHint] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const age = library.childAge;
  const isWaiting = turns.some((t) => t.status === 'loading');
  const trimmed = concern.trim();
  const canSend = !!trimmed && trimmed.length <= MAX_CONCERN_LENGTH && !isWaiting && !!userId;

  useEffect(() => {
    setUserId(readOrCreateUserId());
  }, []);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [concern]);

  useEffect(() => {
    if (turns.length === 0) return;
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [turns]);

  async function run(turn: Turn) {
    if (!userId) return;
    setTurns((prev) => {
      const without = prev.filter((t) => t.id !== turn.id);
      return [...without, { ...turn, status: 'loading', error: undefined }];
    });
    try {
      const result = await requestRecommendation({
        concern: turn.concern,
        age: turn.age,
        excludeIds: library.readIds,
        user: userId,
      });
      setTurns((prev) =>
        prev.map((t) => (t.id === turn.id ? { ...t, status: 'done', result } : t)),
      );
    } catch (error) {
      setTurns((prev) =>
        prev.map((t) =>
          t.id === turn.id
            ? {
                ...t,
                status: 'error',
                error: error instanceof Error ? error.message : errorMessageForStatus(500),
              }
            : t,
        ),
      );
    }
  }

  function submit() {
    if (!canSend) return;
    if (age === null) {
      setAgeHint(true);
      return;
    }
    setConcern('');
    void run({ id: createId(), concern: trimmed, age, status: 'loading' });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-6">
        <div className="flex items-start gap-3">
          <div
            aria-hidden="true"
            className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-leaf-600 text-white shadow-sm"
          >
            <BookOpen className="h-4 w-4" />
          </div>
          <div className="rounded-3xl rounded-tl-md border border-brand-100 bg-white px-5 py-3 text-base leading-relaxed text-ink shadow-sm">
            <p>こんにちは。お子さんのことで、いま気になっていることはありますか？</p>
            <p className="mt-1 text-sm text-ink/70">
              例：「なかなか寝てくれない」「きょうだいげんかが多い」
              <br />
              年齢を選んで悩みを送ると、ぴったりの絵本を3冊選びます。
            </p>
          </div>
        </div>

        {turns.map((turn) => (
          <TurnView key={turn.id} turn={turn} onRetry={(t) => void run(t)} />
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="sticky bottom-0 z-10 border-t border-brand-100 bg-white/95 px-4 pb-3 pt-3 backdrop-blur">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
          className="mx-auto flex max-w-2xl flex-col gap-2"
        >
          <div className="flex items-center gap-2">
            <label htmlFor="child-age" className="text-sm font-medium text-ink">
              子どもの年齢
            </label>
            <select
              id="child-age"
              value={age ?? ''}
              onChange={(event) => {
                setAgeHint(false);
                library.setChildAge(
                  event.target.value === '' ? null : Number(event.target.value),
                );
              }}
              aria-invalid={ageHint}
              className={`min-h-[44px] rounded-full border bg-white px-4 text-base text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
                ageHint ? 'border-red-400' : 'border-brand-200'
              }`}
            >
              <option value="">選んでください</option>
              {CHILD_AGES.map((a) => (
                <option key={a} value={a}>
                  {a}歳
                </option>
              ))}
            </select>
            {ageHint ? (
              <p role="alert" className="text-sm text-red-700">
                年齢を選んでください
              </p>
            ) : null}
          </div>
          <div className="flex items-end gap-2">
            <div className="flex-1 rounded-3xl border border-brand-200 bg-[#fffdf9] px-4 py-2.5 transition focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-100">
              <textarea
                ref={textareaRef}
                value={concern}
                onChange={(event) => setConcern(event.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                maxLength={MAX_CONCERN_LENGTH}
                aria-label="いまの悩み"
                aria-describedby="privacy-note"
                placeholder="いまの悩みを書いてください"
                className="block max-h-40 w-full resize-none bg-transparent text-base leading-relaxed text-ink placeholder:text-ink/40 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={!canSend}
              aria-label="送信"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white shadow-md transition hover:bg-brand-700 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 disabled:cursor-not-allowed disabled:bg-ink/25 disabled:shadow-none"
            >
              <Send className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <p id="privacy-note" className="text-xs text-ink/60">
            お名前など、個人が特定される情報は書かないでください。
            <span className="hidden sm:inline">（Enterで送信・Shift+Enterで改行）</span>
          </p>
        </form>
      </div>
    </div>
  );
}
