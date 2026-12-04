import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'このサービスについて' };

const STEPS = [
  {
    title: '年齢と悩みを入力',
    body: 'お子さんの年齢を選び、いま気になっていること（寝ない、イヤイヤ、きょうだいげんか など）を自由に書いて送ります。',
  },
  {
    title: '3冊の提案を見る',
    body: '悩みに合いそうな絵本を3冊、おすすめの理由といっしょに表示します。',
  },
  {
    title: 'くわしく見て、買う',
    body: '本をタップすると、表紙・あらすじ・対象年齢を確認でき、ネット書店のページをすぐに開けます。',
  },
  {
    title: '読んだら記録',
    body: '「読んだ」を押すと記録され、次の提案からはその本を外して、新しい本を選びます。気に入った本は「お気に入り」に保存できます。',
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 text-ink">
      <h1 className="text-xl font-bold">このサービスについて</h1>
      <p className="mt-3 text-base leading-relaxed">
        えほんえらびは、子育て中の「この悩みに合う絵本はどれだろう？」に答えるサービスです。
        悩みを書くだけで、いまの状況に合う絵本を3冊えらびます。
      </p>

      <h2 className="mt-8 text-lg font-bold">使い方</h2>
      <ol className="mt-3 flex flex-col gap-3">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className="flex gap-3 rounded-3xl border border-brand-100 bg-white p-4 shadow-sm"
          >
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-leaf-600 font-bold text-white"
            >
              {index + 1}
            </span>
            <div>
              <p className="font-bold">{step.title}</p>
              <p className="mt-1 text-[15px] leading-relaxed text-ink/80">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <h2 className="mt-8 text-lg font-bold">記録の保存について</h2>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-[15px] leading-relaxed text-ink/80">
        <li>お気に入り・読んだ本・選んだ年齢は、お使いのブラウザの中だけに保存しています。</li>
        <li>別のスマホやブラウザでは表示されません。ブラウザのデータを消すと、記録も消えます。</li>
      </ul>

      <h2 className="mt-8 text-lg font-bold">入力していただく情報について</h2>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-[15px] leading-relaxed text-ink/80">
        <li>扱うのは「悩みの文章」と「お子さんの年齢」だけです。</li>
        <li>お名前・住所・お子さんの名前など、個人が特定される情報は書かないでください。</li>
        <li>提案はAIが行います。内容は参考としてご利用ください。</li>
      </ul>

      <div className="mt-8">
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
