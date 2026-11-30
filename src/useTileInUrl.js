import { useEffect } from 'react';
import { BY_ID } from './map/geometry.js';

// A place can be shared or bookmarked as a link such as .../#lighthouse.

const tileInUrl = () => {
  const id = decodeURIComponent(window.location.hash.slice(1));
  return BY_ID[id] ? id : null;
};

// Map -> address bar and tab title. Each visit adds a history entry, so the
// browser's Back and Forward buttons retrace the visitor's route through town.
export function showTileInUrl(id) {
  document.title = id ? `${BY_ID[id].label} · WikiTown` : 'WikiTown';
  if (id === tileInUrl()) return;
  const { pathname, search } = window.location;
  window.history.pushState(null, '', id ? `#${id}` : pathname + search);
}

// Address bar -> map: on load, on Back/Forward, and when the hash is edited by hand.
export function useTileInUrl(select) {
  useEffect(() => {
    const follow = () => select(tileInUrl());
    follow();
    window.addEventListener('popstate', follow);
    window.addEventListener('hashchange', follow);
    return () => {
      window.removeEventListener('popstate', follow);
      window.removeEventListener('hashchange', follow);
    };
  }, [select]);
}
