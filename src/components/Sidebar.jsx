import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { LIVE_ARTICLES_SHOWN } from '../config.js';
import { ARTICLES } from '../data/articles.js';
import { DISTRICTS } from '../data/tiles.js';
import { D } from '../map/motion.js';
import { useRelatedArticles } from '../useRelatedArticles.js';
import { wikiUrl } from '../wiki.js';
import ShareButton from './ShareButton.jsx';

// A random selection of `count` items.
function sample(items, count) {
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

function ArticleList({ articles }) {
  return (
    <ul className="articles">
      {articles.map(({ title, summary }) => (
        <li key={title}>
          <a href={wikiUrl(title)} target="_blank" rel="noopener noreferrer">
            <span className="article-title">{title} <span aria-hidden="true">↗</span></span>
            {summary && <span className="article-sum">{summary}</span>}
          </a>
        </li>
      ))}
    </ul>
  );
}

// Reading list fetched from Wikipedia when the place is opened. It starts with
// the closest matches; Shuffle swaps in a random set from the rest of the pool.
function LiveArticles({ tile }) {
  const { status, articles, retry } = useRelatedArticles(tile);
  const [shuffled, setShuffled] = useState(null);
  const shown = shuffled ?? articles.slice(0, LIVE_ARTICLES_SHOWN);

  return (
    <section className="live" aria-busy={status === 'loading'}>
      <div className="live-head">
        <div className="eyebrow">More to explore</div>
        {status === 'ready' && articles.length > LIVE_ARTICLES_SHOWN && (
          <button className="btn-small" onClick={() => setShuffled(sample(articles, LIVE_ARTICLES_SHOWN))}>Shuffle</button>
        )}
      </div>
      {status === 'loading' && (
        <div className="slots" role="status">
          <span className="sr-only">Fetching articles from Wikipedia</span>
          {Array.from({ length: 4 }, (_, i) => <div key={i} className="slot" />)}
        </div>
      )}
      {status === 'error' && (
        <div className="live-note" role="status">
          <p>Wikipedia could not be reached for more articles. The other links here still work.</p>
          <button className="btn-small" onClick={retry}>Try again</button>
        </div>
      )}
      {status === 'ready' && (shown.length > 0
        ? <ArticleList articles={shown} />
        : <p className="live-note">Wikipedia had nothing more to suggest for this place.</p>)}
    </section>
  );
}

function EmptyState({ narrow }) {
  return (
    <div className="side-empty">
      <h2>Pick a place</h2>
      <p>Every tile is a doorway into Wikipedia. Click a building and see where it leads.</p>
      {!narrow && (
        <>
          <div className="side-group">
            <div className="eyebrow">Districts</div>
            {Object.values(DISTRICTS).map((d) => (
              <div key={d.name} className="district">
                <span className="hex-dot" style={{ background: d.ground }} />
                <span>{d.name}</span>
              </div>
            ))}
          </div>
          <div className="side-group">
            <div className="eyebrow">Wander by keyboard</div>
            <div className="keys">
              <span><kbd>← ↑ ↓ →</kbd>move</span>
              <span><kbd>Enter</kbd>visit</span>
              <span><kbd>Esc</kbd>back to map</span>
              <span><kbd>+ −</kbd>zoom</span>
              <span><kbd>/</kbd>find a place</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function PlacePanel({ tile, panelRef, onClose }) {
  const district = DISTRICTS[tile.district];
  // Hand-written picks, where the tile has them.
  const curated = (ARTICLES[tile.id] || []).map(([title, summary]) => ({ title, summary }));
  return (
    <div ref={panelRef} className="side-panel">
      <div className="panel-top">
        <span className="district-chip" style={{ background: district.ground }}>{district.name}</span>
        <div className="panel-actions">
          {/* Keyed by tile so that "Link copied" doesn't carry over to the next place. */}
          <ShareButton key={tile.id} tile={tile} />
          <button className="btn-close" onClick={onClose} aria-label="Close and return to map">✕</button>
        </div>
      </div>
      <h2>{tile.label}</h2>
      <p className="blurb">{tile.blurb}</p>

      {curated.length > 0 ? (
        <>
          <div className="eyebrow">{curated.length} articles to wander into</div>
          <ArticleList articles={curated} />
        </>
      ) : (
        <a className="start-here" href={wikiUrl(tile.wiki)} target="_blank" rel="noopener noreferrer">
          <span className="article-title">Start here: {tile.wiki} <span aria-hidden="true">↗</span></span>
          <span className="article-sum">The main Wikipedia article for this place.</span>
        </a>
      )}

      {/* Keyed by tile so that a shuffle doesn't carry over to the next place. */}
      <LiveArticles key={tile.id} tile={tile} />

      <a className="category-link" href={wikiUrl('Category:' + tile.category)} target="_blank" rel="noopener noreferrer">
        Browse Category:{tile.category} on Wikipedia ↗
      </a>
    </div>
  );
}

// Side panel on wide screens, bottom sheet on narrow ones.
export default function Sidebar({ tile, narrow, onClose }) {
  const asideRef = useRef(null);
  const panelRef = useRef(null);
  const narrowRef = useRef(narrow);
  narrowRef.current = narrow;

  // Slide in once on load.
  useEffect(() => {
    const tween = gsap.fromTo(asideRef.current,
      { opacity: 0, [narrowRef.current ? 'y' : 'x']: 48 },
      { opacity: 1, x: 0, y: 0, duration: D(0.6), delay: D(0.35), ease: 'power3.out', clearProps: 'transform,opacity' });
    return () => tween.kill();
  }, []);

  // Bring each newly selected place in with a small slide, scrolled to the top.
  const id = tile?.id;
  useEffect(() => {
    if (!id || !panelRef.current) return;
    const n = narrowRef.current;
    asideRef.current.scrollTop = 0;
    const tween = gsap.fromTo(panelRef.current,
      { opacity: 0, x: n ? 0 : 28, y: n ? 18 : 0 },
      { opacity: 1, x: 0, y: 0, duration: D(0.45), ease: 'power3.out' });
    return () => tween.kill();
  }, [id]);

  const className = ['side', narrow ? 'narrow' : 'wide', tile ? 'open' : ''].join(' ').trim();
  return (
    <aside ref={asideRef} className={className} aria-label="Place details">
      {narrow && <div className="grabber" />}
      {tile ? <PlacePanel tile={tile} panelRef={panelRef} onClose={onClose} /> : <EmptyState narrow={narrow} />}
    </aside>
  );
}
