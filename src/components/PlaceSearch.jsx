import { useEffect, useId, useRef, useState } from 'react';
import { DISTRICTS, TILES } from '../data/tiles.js';

const MAX_RESULTS = 6;

// Places whose name contains the query, names that start with it first.
function findPlaces(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return TILES.filter((t) => t.label.toLowerCase().includes(q))
    .sort((a, b) => {
      const byStart = b.label.toLowerCase().startsWith(q) - a.label.toLowerCase().startsWith(q);
      return byStart || a.label.localeCompare(b.label);
    })
    .slice(0, MAX_RESULTS);
}

// "Find a place": type part of a name and jump to that tile. On narrow screens
// it is a round button that opens the box across the header.
export default function PlaceSearch({ narrow, onPick }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState(false); // narrow screens only
  const input = useRef(null);
  const box = useRef(null);
  const listId = useId();
  const results = findPlaces(query);
  const showList = query.trim() !== '';

  useEffect(() => {
    if (narrow && expanded) input.current?.focus();
  }, [narrow, expanded]);

  // "/" anywhere on the page jumps to the box, unless something is being typed
  // elsewhere or a dialog is open.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== '/' || e.altKey || e.ctrlKey || e.metaKey) return;
      const el = document.activeElement;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (document.querySelector('[role="dialog"]')) return;
      e.preventDefault();
      setExpanded(true);
      input.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const close = () => {
    setQuery('');
    setActive(0);
    setExpanded(false);
    input.current?.blur();
  };

  // Close when a press lands anywhere outside the box. This is used rather
  // than the input losing focus: on phones, tapping a result can take focus
  // away from the input first, and closing at that moment would remove the
  // result before the tap reached it.
  const isOpen = expanded || query !== '';
  useEffect(() => {
    if (!isOpen) return undefined;
    const onPress = (e) => {
      if (!box.current?.contains(e.target)) close();
    };
    document.addEventListener('pointerdown', onPress, true);
    return () => document.removeEventListener('pointerdown', onPress, true);
  }, [isOpen]);

  const pick = (tile) => {
    close();
    onPick(tile.id);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (results.length) setActive((active + (e.key === 'ArrowDown' ? 1 : results.length - 1)) % results.length);
    } else if (e.key === 'Enter') {
      if (results[active]) pick(results[active]);
    } else if (e.key === 'Escape') {
      // Keep Escape from also closing the place that is open on the map.
      e.stopPropagation();
      close();
    }
  };

  if (narrow && !expanded) {
    return (
      <button className="search-toggle" aria-label="Find a place" onClick={() => setExpanded(true)}>
        <SearchIcon />
      </button>
    );
  }

  return (
    <div
      ref={box}
      className={narrow ? 'search over-header' : 'search'}
      // Focus moved on to another control, for example with Tab.
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close(); }}
    >
      <SearchIcon />
      <input
        ref={input}
        type="text"
        role="combobox"
        aria-label="Find a place"
        aria-expanded={showList}
        aria-controls={listId}
        aria-activedescendant={showList && results[active] ? `${listId}-${results[active].id}` : undefined}
        aria-autocomplete="list"
        placeholder="Find a place"
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={(e) => { setQuery(e.target.value); setActive(0); }}
        onKeyDown={onKeyDown}
      />
      {narrow && <button className="search-close" aria-label="Close search" onClick={close}>✕</button>}
      {showList && (
        <ul className="search-results" id={listId} role="listbox" aria-label="Places">
          {results.map((t, i) => (
            <li
              key={t.id}
              id={`${listId}-${t.id}`}
              role="option"
              aria-selected={i === active}
              className={i === active ? 'active' : undefined}
              onPointerDown={(e) => e.preventDefault()} // keep focus in the box
              // Highlight under the mouse only: a hover effect that changes the
              // page can make a phone treat the first tap as a hover, not a click.
              onPointerMove={(e) => { if (e.pointerType === 'mouse' && i !== active) setActive(i); }}
              onClick={() => pick(t)}
            >
              <span className="dot" style={{ background: DISTRICTS[t.district].ground, borderColor: DISTRICTS[t.district].edge }} />
              {t.label}
              <small>{DISTRICTS[t.district].name}</small>
            </li>
          ))}
          {results.length === 0 && <li className="none">No place by that name</li>}
        </ul>
      )}
    </div>
  );
}

function SearchIcon() {
  return (
    <svg className="search-icon" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
      <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <line x1="12.8" y1="12.8" x2="17.5" y2="17.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
