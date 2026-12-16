// Boost X entry for make.fun bounty boost-x-daily-20261215-2000 (Node 22, standard library only).
// The entry itself is the list of X posts in POSTS.json: up to 4 public posts, each a quote of or a
// direct reply to a different @makefunai pool post (from the floor post on), each liked by the same
// account, and each carrying make.fun or @makefunai plus a play code in its own words.
// This program only copies POSTS.json from the repository root to the output directory and exits 0;
// the house reads POSTS.json from the repository and the posts' counts from X.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const raw = readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8');
const parsed = JSON.parse(raw) as { posts?: unknown };
if (!Array.isArray(parsed.posts)) {
  console.error('POSTS.json must hold {"posts": [...]}');
  process.exit(1);
}
if (parsed.posts.length === 0) {
  console.error('POSTS.json names no posts; at least 1 is required');
  process.exit(1);
}
if (parsed.posts.length > 4) {
  console.error(`POSTS.json names ${parsed.posts.length} posts; at most 4 are allowed`);
  process.exit(1);
}
const postUrl = /^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[A-Za-z0-9_]+\/status\/\d+([?#].*)?$/;
const seenIds = new Set<string>();
for (const post of parsed.posts) {
  if (typeof post !== 'string' || !postUrl.test(post)) {
    console.error(`not an X post address: ${String(post)}`);
    process.exit(1);
  }
  const id = post.match(/\/status\/(\d+)/)?.[1] ?? post;
  if (seenIds.has(id)) {
    console.error(`duplicate post id in POSTS.json: ${id}`);
    process.exit(1);
  }
  seenIds.add(id);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
if (seenIds.size !== parsed.posts.length) {
  console.error('POSTS.json post ids are not all distinct');
  process.exit(1);
}
console.log(`copied POSTS.json with ${parsed.posts.length} post(s)`);
