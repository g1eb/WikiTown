const API = 'https://en.wikipedia.org/w/api.php';

// Navigation pages rather than articles to read.
const NOT_AN_ARTICLE = /^(Lists? of|Outline of|Index of|Glossary of|Timeline of) /;

// Link to an English Wikipedia page by its title.
export const wikiUrl = (title) =>
  'https://en.wikipedia.org/wiki/' + encodeURIComponent(title.replace(/ /g, '_'));

// Articles similar to the given seed articles, most similar first, as
// [{ title, summary }]. The summary is Wikipedia's short description and may
// be empty.
//
// Uses the search API's "morelike" query. `origin=*` makes this an anonymous
// cross-origin request: the browser sends no cookies and Wikipedia treats the
// visitor as logged out.
export async function fetchRelated(seeds, { signal, limit = 40 } = {}) {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    formatversion: '2',
    origin: '*',
    generator: 'search',
    gsrsearch: 'morelike:' + seeds.join('|'),
    gsrnamespace: '0',
    gsrlimit: String(limit),
    prop: 'description',
  });
  const response = await fetch(`${API}?${params}`, { signal, credentials: 'omit' });
  if (!response.ok) throw new Error(`Wikipedia responded with ${response.status}`);
  const data = await response.json();
  if (data.error) throw new Error(data.error.info || 'Wikipedia API error');
  return (data.query?.pages ?? [])
    .sort((a, b) => a.index - b.index)
    .filter((page) => !NOT_AN_ARTICLE.test(page.title))
    .map((page) => ({ title: page.title, summary: page.description ?? '' }));
}
