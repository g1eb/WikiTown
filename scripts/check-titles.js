#!/usr/bin/env node
// Checks every Wikipedia title the town links to: the curated articles, each
// place's main article and category, and the seeds for the live lists.
//
//   npm run check:titles
//
// Reports titles that are missing, have become redirects or disambiguation
// pages, or are spelled differently from Wikipedia's own title, and says which
// file to fix. Exits with 1 if anything needs attention, 2 if Wikipedia could
// not be reached.

import { ARTICLES } from '../src/data/articles.js';
import { RELATED_SEEDS } from '../src/data/related.js';
import { TILES } from '../src/data/tiles.js';

const API = process.env.WIKIPEDIA_API ?? 'https://en.wikipedia.org/w/api.php';
// Wikimedia asks scripts to identify themselves.
const USER_AGENT = 'WikiTown title check (https://github.com/g1eb/WikiTown)';
const BATCH = 50; // most titles the API accepts in one request

const color = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code, text) => (color ? `\x1b[${code}m${text}\x1b[0m` : text);
const red = (t) => paint(31, t);
const green = (t) => paint(32, t);
const dim = (t) => paint(2, t);
const bold = (t) => paint(1, t);

// ---- What to check

const groups = [
  { name: 'Curated articles', file: 'src/data/articles.js', entries: [] },
  { name: 'Main articles', file: 'src/data/tiles.js', entries: [] },
  { name: 'Live-list seeds', file: 'src/data/related.js', entries: [] },
  { name: 'Categories', file: 'src/data/tiles.js', entries: [], category: true },
];
const [curated, main, seeds, categories] = groups;

for (const tile of TILES) {
  for (const [title] of ARTICLES[tile.id] ?? []) curated.entries.push({ tile: tile.id, title });
  main.entries.push({ tile: tile.id, title: tile.wiki });
  for (const title of RELATED_SEEDS[tile.id] ?? []) seeds.entries.push({ tile: tile.id, title });
  categories.entries.push({ tile: tile.id, title: 'Category:' + tile.category });
}

// ---- Asking Wikipedia

async function ask(titles, params) {
  const url = `${API}?${new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', titles: titles.join('|'), ...params })}`;
  const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!response.ok) throw new Error(`Wikipedia responded with ${response.status} ${response.statusText}`);
  const data = await response.json();
  if (data.error) throw new Error(data.error.info ?? 'Wikipedia API error');
  return data.query ?? {};
}

// What is wrong with each title, as a Map of title -> problem text. Titles that are fine are left out.
async function findProblems(titles, isCategory) {
  const params = isCategory
    ? { prop: 'categoryinfo' }
    : { prop: 'pageprops', ppprop: 'disambiguation', redirects: '1' };
  const problems = new Map();
  for (let i = 0; i < titles.length; i += BATCH) {
    const batch = titles.slice(i, i + BATCH);
    const result = await ask(batch, params);
    const renamed = new Map((result.normalized ?? []).map((n) => [n.from, n.to]));
    const redirects = new Map((result.redirects ?? []).map((r) => [r.from, r.to]));
    const pages = new Map((result.pages ?? []).map((p) => [p.title, p]));
    for (const title of batch) {
      const spelled = renamed.get(title) ?? title;
      const target = redirects.get(spelled);
      const page = pages.get(target ?? spelled);
      const shown = isCategory ? title.slice('Category:'.length) : title;
      if (!page || page.missing || page.invalid) {
        problems.set(title, `"${shown}" does not exist`);
      } else if (target) {
        problems.set(title, `"${shown}" redirects to "${target}"`);
      } else if (page.pageprops && 'disambiguation' in page.pageprops) {
        problems.set(title, `"${shown}" is a disambiguation page`);
      } else if (isCategory && page.categoryinfo && page.categoryinfo.size === 0) {
        problems.set(title, `"${shown}" is an empty category (possibly moved)`);
      } else if (spelled !== title) {
        problems.set(title, `"${shown}" is spelled "${spelled}" on Wikipedia`);
      }
    }
  }
  return problems;
}

// ---- Report

console.log(`Checking ${TILES.length} places against ${new URL(API).host}\n`);

const found = [];
try {
  for (const group of groups) {
    const titles = [...new Set(group.entries.map((e) => e.title))];
    const problems = await findProblems(titles, group.category);
    const bad = group.entries.filter((e) => problems.has(e.title));
    for (const entry of bad) found.push({ ...entry, group, problem: problems.get(entry.title) });
    const verdict = bad.length ? red(`${bad.length} to fix`) : green('ok');
    console.log(`  ${group.name.padEnd(18)} ${String(group.entries.length).padStart(4)} checked   ${verdict}`);
  }
} catch (error) {
  console.error(red(`\nCould not finish the check: ${error.cause?.message ?? error.message}`));
  process.exit(2);
}

if (found.length === 0) {
  console.log(green('\nAll titles are good.'));
  process.exit(0);
}

console.log(bold(`\n${found.length} ${found.length === 1 ? 'title needs' : 'titles need'} attention\n`));
for (const group of groups) {
  const bad = found.filter((f) => f.group === group);
  if (bad.length === 0) continue;
  console.log(`${bold(group.name)} ${dim(`(edit ${group.file})`)}`);
  for (const f of bad) console.log(`  ${f.tile.padEnd(12)} ${f.problem}`);
  console.log();
}
process.exit(1);
