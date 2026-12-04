import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Zen_Maru_Gothic } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

const zenMaruGothic = Zen_Maru_Gothic({
  weight: ['400', '500', '700'],
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: 'えほんえらび',
    template: '%s｜えほんえらび',
  },
  description: '子どもの悩みに合う絵本を、3冊えらんで提案するサービス',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#fff8ef',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body
        className={`${zenMaruGothic.className} flex min-h-[100dvh] flex-col bg-[#fff8ef] text-ink`}
      >
        <SiteHeader />
        <main className="flex flex-1 flex-col">{children}</main>
        <SiteFooter />
        <Analytics />
      </body>
    </html>
  );
}
