import rawBooks from '@/data/books.json';

export type Book = {
  id: string;
  title: string;
  author: string;
  ageMin: number;
  ageMax: number;
  summary: string;
  tags: string[];
  coverUrl: string;
  isbn: string;
};

function str(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function num(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function parseBook(value: unknown): Book | null {
  if (!value || typeof value !== 'object') return null;
  const item = value as Record<string, unknown>;
  const id = str(item.id);
  const title = str(item.title);
  if (!id || !title) return null;
  return {
    id,
    title,
    author: str(item.author),
    ageMin: num(item.ageMin, 0),
    ageMax: num(item.ageMax, 6),
    summary: str(item.summary),
    tags: Array.isArray(item.tags)
      ? item.tags.map(str).filter(Boolean)
      : [],
    coverUrl: str(item.coverUrl),
    isbn: str(item.isbn),
  };
}

const BOOKS: Book[] = (Array.isArray(rawBooks) ? (rawBooks as unknown[]) : [])
  .map(parseBook)
  .filter((book): book is Book => book !== null);

const BY_ID = new Map(BOOKS.map((book) => [book.id, book]));

export function getAllBooks(): Book[] {
  return BOOKS;
}

export function getBookById(id: string): Book | undefined {
  return BY_ID.get(id);
}

function normalizeTitle(title: string): string {
  return title.normalize('NFKC').replace(/\s+/g, '').toLowerCase();
}

export function findBookByTitle(title: string): Book | undefined {
  const key = normalizeTitle(title);
  if (!key) return undefined;
  return BOOKS.find((book) => normalizeTitle(book.title) === key);
}

export function formatAgeRange(book: Book): string {
  if (book.ageMin === book.ageMax) return `${book.ageMin}歳`;
  return `${book.ageMin}〜${book.ageMax}歳`;
}

function authorForSearch(author: string): string {
  return author
    .replace(/[（(][^）)]*[）)]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function searchKeyword(book: Book): string {
  const isbn = book.isbn.replace(/[^0-9Xx]/g, '');
  if (isbn.length === 10 || isbn.length === 13) return isbn;
  return [book.title, authorForSearch(book.author)].filter(Boolean).join(' ');
}

export function storeLinks(book: Book): { label: string; href: string }[] {
  const q = encodeURIComponent(searchKeyword(book));
  return [
    { label: 'Amazonで見る', href: `https://www.amazon.co.jp/s?k=${q}` },
    {
      label: '楽天ブックスで見る',
      href: `https://books.rakuten.co.jp/search?sitem=${q}`,
    },
  ];
}
