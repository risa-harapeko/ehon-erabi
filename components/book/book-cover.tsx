'use client';

import { useState } from 'react';
import { BookOpen } from 'lucide-react';

type BookCoverProps = {
  src: string;
  title: string;
  className?: string;
};

export function BookCover({ src, title, className = '' }: BookCoverProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={`${title}（表紙画像なし）`}
        className={`flex flex-col items-center justify-center gap-1 rounded-xl bg-brand-100 p-2 text-center text-brand-700 ${className}`}
      >
        <BookOpen className="h-6 w-6" aria-hidden="true" />
        <span className="line-clamp-3 text-xs font-bold leading-tight">{title}</span>
      </div>
    );
  }

  return (
    // 表紙は外部 URL のため、ドメイン設定の要らない img を使う
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={`${title}の表紙`}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`rounded-xl bg-brand-50 object-contain shadow-sm ${className}`}
    />
  );
}
