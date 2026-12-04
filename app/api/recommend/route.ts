import { NextResponse } from 'next/server';
import { getBookById } from '@/lib/books';
import {
  MAX_CONCERN_LENGTH,
  MAX_EXCLUDE_IDS,
  RECOMMEND_COUNT,
  parseDifyRecommendation,
  type RecommendResponse,
} from '@/lib/recommend';

const TIMEOUT_MS = 30_000;

type RecommendRequestBody = {
  concern?: unknown;
  age?: unknown;
  excludeIds?: unknown;
  user?: unknown;
};

function normalizeIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const ids = value
    .filter((v): v is string => typeof v === 'string')
    .map((v) => v.trim().slice(0, 50))
    .filter(Boolean);
  return Array.from(new Set(ids)).slice(0, MAX_EXCLUDE_IDS);
}

export async function POST(request: Request) {
  let body: RecommendRequestBody;
  try {
    body = (await request.json()) as RecommendRequestBody;
  } catch {
    return NextResponse.json({ error: 'invalid_request' }, { status: 400 });
  }

  const concern = typeof body.concern === 'string' ? body.concern.trim() : '';
  if (!concern || concern.length > MAX_CONCERN_LENGTH) {
    return NextResponse.json({ error: 'invalid_concern' }, { status: 400 });
  }

  const age = body.age;
  if (typeof age !== 'number' || !Number.isInteger(age) || age < 0 || age > 6) {
    return NextResponse.json({ error: 'invalid_age' }, { status: 400 });
  }

  const user = typeof body.user === 'string' ? body.user.trim().slice(0, 100) : '';
  if (!user) {
    return NextResponse.json({ error: 'invalid_user' }, { status: 400 });
  }

  const excludeIds = normalizeIds(body.excludeIds);

  const apiUrl = process.env.DIFY_API_URL?.replace(/\/$/, '');
  const apiKey = process.env.DIFY_API_KEY;
  if (!apiUrl || !apiKey) {
    console.error('DIFY_API_URL / DIFY_API_KEY is not set');
    return NextResponse.json({ error: 'misconfigured' }, { status: 500 });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const difyResponse = await fetch(`${apiUrl}/chat-messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: {
          child_age: String(age),
          exclude_ids: excludeIds.join(','),
        },
        query: concern,
        response_mode: 'blocking',
        conversation_id: '',
        user,
      }),
      signal: controller.signal,
    });

    const data = (await difyResponse.json().catch(() => null)) as {
      answer?: unknown;
      code?: unknown;
      message?: unknown;
    } | null;

    if (!difyResponse.ok) {
      console.error('Dify chat-messages error', {
        status: difyResponse.status,
        code: typeof data?.code === 'string' ? data.code : undefined,
        message: typeof data?.message === 'string' ? data.message : undefined,
      });
      const status = difyResponse.status === 429 ? 429 : 502;
      return NextResponse.json({ error: 'upstream_error' }, { status });
    }

    const answer = typeof data?.answer === 'string' ? data.answer : '';
    const parsed = parseDifyRecommendation(answer);
    if (!parsed) {
      console.error('Dify answer is not in the expected JSON format', {
        preview: answer.slice(0, 200),
      });
      return NextResponse.json({ error: 'invalid_upstream_answer' }, { status: 502 });
    }

    // Dify が指示を守らなかった場合に備え、ここでも存在しない本・読んだ本を除く
    const excluded = new Set(excludeIds);
    const seen = new Set<string>();
    const books = parsed.books
      .filter((rec) => {
        if (excluded.has(rec.id) || seen.has(rec.id) || !getBookById(rec.id)) {
          return false;
        }
        seen.add(rec.id);
        return true;
      })
      .slice(0, RECOMMEND_COUNT);

    const unknownIds = parsed.books
      .map((rec) => rec.id)
      .filter((id) => !getBookById(id));
    if (unknownIds.length > 0) {
      console.warn('Dify returned ids not in books.json', unknownIds);
    }

    const result: RecommendResponse = { books, message: parsed.message };
    return NextResponse.json(result);
  } catch (error) {
    const timedOut = error instanceof Error && error.name === 'AbortError';
    return NextResponse.json(
      { error: timedOut ? 'timeout' : 'upstream_error' },
      { status: timedOut ? 504 : 502 },
    );
  } finally {
    clearTimeout(timeout);
  }
}
