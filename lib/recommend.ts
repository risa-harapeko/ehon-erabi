export type Recommendation = { id: string; reason: string };

export type RecommendResponse = {
  books: Recommendation[];
  message: string;
};

export const MAX_CONCERN_LENGTH = 1000;
export const MAX_EXCLUDE_IDS = 500;
export const RECOMMEND_COUNT = 3;

/**
 * Dify の回答から {"books":[{"id","reason"}], "message"} を取り出す。
 * コードブロック（```json）や前後の文章が付いていても読めるようにする。
 */
export function parseDifyRecommendation(answer: string): {
  books: Recommendation[];
  message: string;
} | null {
  const fenced = answer.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fenced ? fenced[1] : answer;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end <= start) return null;

  let data: unknown;
  try {
    data = JSON.parse(candidate.slice(start, end + 1));
  } catch {
    return null;
  }
  if (!data || typeof data !== 'object') return null;
  const { books, message } = data as Record<string, unknown>;
  if (!Array.isArray(books)) return null;

  const result: Recommendation[] = [];
  for (const item of books) {
    if (!item || typeof item !== 'object') continue;
    const { id, reason } = item as Record<string, unknown>;
    if (typeof id !== 'string' || !id.trim()) continue;
    result.push({
      id: id.trim(),
      reason: typeof reason === 'string' ? reason.trim() : '',
    });
  }
  return {
    books: result,
    message: typeof message === 'string' ? message.trim() : '',
  };
}

export function errorMessageForStatus(status: number): string {
  if (status === 400) return '入力内容を確認してください。';
  if (status === 429) return '混み合っています。少し待ってからもう一度お試しください。';
  if (status === 504) return '時間がかかりすぎました。もう一度お試しください。';
  return 'うまく選べませんでした。時間をおいてもう一度お試しください。';
}
