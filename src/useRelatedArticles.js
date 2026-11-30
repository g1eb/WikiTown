import { useCallback, useEffect, useState } from 'react';
import { ARTICLES } from './data/articles.js';
import { RELATED_SEEDS } from './data/related.js';
import { fetchRelated } from './wiki.js';

// Results per tile id, kept in memory for the visit. Nothing is stored on the device.
const cache = new Map();

// Live reading list for a tile: { status: 'idle' | 'loading' | 'ready' | 'error', articles, retry }.
// Articles already shown elsewhere in the panel (the seeds, the tile's main
// article, the hand-written list) are left out.
export function useRelatedArticles(tile) {
  const [result, setResult] = useState({ id: null, status: 'idle', articles: [] });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!tile) return undefined;
    const id = tile.id;
    if (cache.has(id)) {
      setResult({ id, status: 'ready', articles: cache.get(id) });
      return undefined;
    }
    const request = new AbortController();
    setResult({ id, status: 'loading', articles: [] });
    const seeds = RELATED_SEEDS[id] ?? [tile.wiki];
    const shown = new Set([tile.wiki, ...seeds, ...(ARTICLES[id] ?? []).map(([title]) => title)]);
    fetchRelated(seeds, { signal: request.signal })
      .then((found) => {
        const articles = found.filter((a) => !shown.has(a.title));
        cache.set(id, articles);
        setResult({ id, status: 'ready', articles });
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setResult({ id, status: 'error', articles: [] });
      });
    return () => request.abort();
  }, [tile, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  if (!tile) return { status: 'idle', articles: [], retry };
  // Until the effect has caught up with a newly selected tile, report loading.
  if (result.id !== tile.id) return { status: 'loading', articles: [], retry };
  return { status: result.status, articles: result.articles, retry };
}
