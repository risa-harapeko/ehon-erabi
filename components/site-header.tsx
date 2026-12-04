import Link from 'next/link';
import { BookCheck, BookOpen, Heart } from 'lucide-react';

const NAV = [
  { href: '/favorites', label: 'お気に入り', Icon: Heart },
  { href: '/read', label: '読んだ本', Icon: BookCheck },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-brand-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex min-h-16 max-w-2xl items-center justify-between gap-2 px-3 py-2 sm:px-4">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-sm">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="truncate text-base font-bold text-ink sm:text-lg">えほんえらび</span>
        </Link>
        <nav aria-label="メインメニュー" className="flex shrink-0 items-center gap-1.5">
          {NAV.map(({ href, label, Icon }) => (
            <Link
              key={href}
              href={href}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-brand-200 bg-white px-2.5 text-sm sm:gap-1.5 sm:px-3 font-medium text-ink transition hover:bg-brand-50 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
            >
              <Icon className="h-4 w-4 shrink-0 max-[380px]:hidden" aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
