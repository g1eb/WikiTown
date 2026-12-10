import { useCallback, useEffect, useRef, useState } from 'react';
import AboutDialog from './components/AboutDialog.jsx';
import PlaceSearch from './components/PlaceSearch.jsx';
import ShareButton from './components/ShareButton.jsx';
import Sidebar from './components/Sidebar.jsx';
import TownMap from './components/TownMap.jsx';
import WikiPoints from './components/WikiPoints.jsx';
import ZoomControls from './components/ZoomControls.jsx';
import { NARROW_QUERY } from './config.js';
import { TILES } from './data/tiles.js';
import { BY_ID } from './map/geometry.js';
import { useMediaQuery } from './useMediaQuery.js';
import { showTileInUrl, useTileInUrl } from './useTileInUrl.js';

export default function App() {
  const narrow = useMediaQuery(NARROW_QUERY);
  const [selected, setSelected] = useState(null); // tile id
  const [about, setAbout] = useState(false);
  const [announce, setAnnounce] = useState(''); // read out by screen readers
  const controller = useRef(null);

  // Selection always goes through the map so the camera and tiles stay in step.
  const select = useCallback((id) => controller.current?.select(id), []);
  const deselect = useCallback(() => select(null), [select]);
  useTileInUrl(select);

  // Called by the map whenever the selection actually changes.
  const onSelect = useCallback((id) => {
    setSelected(id);
    showTileInUrl(id);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (about) setAbout(false);
      else if (selected) select(null);
      else controller.current?.reset();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [about, selected, select]);

  const surprise = () => {
    const ids = TILES.map((t) => t.id).filter((id) => id !== selected);
    select(ids[Math.floor(Math.random() * ids.length)]);
  };

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <div className="brand-hex" />
          <h1>WikiTown</h1>
        </div>
        <WikiPoints />
        <PlaceSearch narrow={narrow} onPick={select} />
        <ShareButton />
        <button className="btn-primary" onClick={surprise}>Surprise me</button>
        <button className="btn-link" onClick={() => setAbout(true)}>About</button>
      </header>

      <main className="main">
        <div className="map-wrap">
          <TownMap narrow={narrow} controllerRef={controller} onSelect={onSelect} onAnnounce={setAnnounce} />
          <ZoomControls controllerRef={controller} />
          <div className="sr-only" aria-live="polite">{announce}</div>
        </div>
        <Sidebar tile={selected ? BY_ID[selected] : null} narrow={narrow} onClose={deselect} />
        {about && <AboutDialog onClose={() => setAbout(false)} />}
      </main>

      <footer className="footer">
        Content from <a href="https://en.wikipedia.org/" target="_blank" rel="noopener noreferrer">Wikipedia</a>,
        licensed <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>.
        No tracking, no cookies.
      </footer>
    </div>
  );
}
