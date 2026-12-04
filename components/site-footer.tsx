import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="border-t border-brand-100 bg-white/70">
      <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-sm text-ink/70">
        <Link
          href="/about"
          className="inline-flex min-h-[44px] items-center rounded-full underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
        >
          このサービスについて
        </Link>
        <p className="text-xs">© えほんえらび</p>
      </div>
    </footer>
  );
}
