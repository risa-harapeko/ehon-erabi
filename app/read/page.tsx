import type { Metadata } from 'next';
import { ReadList } from './read-list';

export const metadata: Metadata = { title: '読んだ本' };

export default function ReadPage() {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6">
      <h1 className="text-xl font-bold text-ink">読んだ本</h1>
      <p className="mt-1 text-sm text-ink/70">
        ここにある本は、次の提案から外します。記録はこのブラウザに保存しています。
      </p>
      <div className="mt-4">
        <ReadList />
      </div>
    </div>
  );
}
