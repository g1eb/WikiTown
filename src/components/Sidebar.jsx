import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ARTICLES } from '../data/articles.js';
import { DISTRICTS } from '../data/tiles.js';
import { D } from '../map/motion.js';
import { wikiUrl } from '../wiki.js';

const PLACEHOLDER_SLOTS = Array.from({ length: 8 }, (_, i) => String(i + 1).padStart(2, '0'));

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
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function PlacePanel({ tile, panelRef, onClose }) {
  const district = DISTRICTS[tile.district];
  const articles = ARTICLES[tile.id] || [];
  return (
    <div ref={panelRef} className="side-panel">
      <div className="panel-top">
        <span className="district-chip" style={{ background: district.ground }}>{district.name}</span>
        <button className="btn-close" onClick={onClose} aria-label="Close and return to map">✕</button>
      </div>
      <h2>{tile.label}</h2>
      <p className="blurb">{tile.blurb}</p>

      {articles.length > 0 ? (
        <>
          <div className="eyebrow">{articles.length} articles to wander into</div>
          <ul className="articles">
            {articles.map(([title, summary]) => (
              <li key={title}>
                <a href={wikiUrl(title)} target="_blank" rel="noopener noreferrer">
                  <span className="article-title">{title} <span aria-hidden="true">↗</span></span>
                  <span className="article-sum">{summary}</span>
                </a>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <a className="start-here" href={wikiUrl(tile.wiki)} target="_blank" rel="noopener noreferrer">
            <span className="article-title">Start here: {tile.wiki} <span aria-hidden="true">↗</span></span>
            <span className="article-sum">The main Wikipedia article for this place.</span>
          </a>
          <div className="eyebrow">Reading list still being written</div>
          <div className="slots">
            {PLACEHOLDER_SLOTS.map((n) => <div key={n} className="slot">article slot {n}</div>)}
          </div>
        </>
      )}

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
