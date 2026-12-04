#!/usr/bin/env node
// 本のリスト（CSV）を data/books.json に変換する。
// 使い方: npm run books:import -- path/to/books.csv
//
// CSV の 1 行目（見出し）:
//   id,title,author,ageMin,ageMax,summary,tags,coverUrl,isbn
// tags は「|」か「、」で区切る（例: 寝かしつけ|イヤイヤ期）
// Excel で作る場合は「CSV UTF-8（コンマ区切り）」で保存する。

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const REQUIRED = ['id', 'title', 'author', 'ageMin', 'ageMax', 'summary', 'tags', 'coverUrl', 'isbn'];

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') {
        quoted = false;
      } else {
        field += c;
      }
    } else if (c === '"') {
      quoted = true;
    } else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += c;
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((v) => v.trim() !== ''));
}

const input = process.argv[2];
if (!input) {
  console.error('使い方: npm run books:import -- path/to/books.csv');
  process.exit(1);
}

const text = readFileSync(resolve(input), 'utf8').replace(/^﻿/, '');
const [header, ...rows] = parseCsv(text);
const columns = header.map((h) => h.trim());
const missing = REQUIRED.filter((name) => !columns.includes(name));
if (missing.length > 0) {
  console.error(`見出しが足りません: ${missing.join(', ')}`);
  process.exit(1);
}

const errors = [];
const seen = new Set();
const books = rows.map((cells, index) => {
  const line = index + 2;
  const get = (name) => (cells[columns.indexOf(name)] ?? '').trim();
  const id = get('id');
  const title = get('title');
  const ageMin = Number(get('ageMin'));
  const ageMax = Number(get('ageMax'));

  if (!id) errors.push(`${line}行目: id が空です`);
  else if (!/^[A-Za-z0-9_-]+$/.test(id)) errors.push(`${line}行目: id は英数字・-・_ だけにしてください（${id}）`);
  else if (seen.has(id)) errors.push(`${line}行目: id が重複しています（${id}）`);
  seen.add(id);
  if (!title) errors.push(`${line}行目: title が空です`);
  if (!Number.isInteger(ageMin) || !Number.isInteger(ageMax) || ageMin > ageMax) {
    errors.push(`${line}行目: ageMin / ageMax が正しくありません`);
  }

  return {
    id,
    title,
    author: get('author'),
    ageMin,
    ageMax,
    summary: get('summary'),
    tags: get('tags')
      .split(/[|、,，]/)
      .map((t) => t.trim())
      .filter(Boolean),
    coverUrl: get('coverUrl'),
    isbn: get('isbn').replace(/[^0-9Xx]/g, ''),
  };
});

if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}

const output = resolve('data/books.json');
writeFileSync(output, `${JSON.stringify(books, null, 2)}\n`, 'utf8');
console.log(`${books.length} 冊を ${output} に書き出しました。`);
