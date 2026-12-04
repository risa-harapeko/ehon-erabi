import type { Metadata } from 'next';
import { FavoritesList } from './favorites-list';

export const metadata: Metadata = { title: 'お気に入り' };

export default function FavoritesPage() {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6">
      <h1 className="text-xl font-bold text-ink">お気に入り</h1>
      <p className="mt-1 text-sm text-ink/70">
        このブラウザに保存しています。別のスマホやブラウザでは表示されません。
      </p>
      <div className="mt-4">
        <FavoritesList />
      </div>
    </div>
  );
}
