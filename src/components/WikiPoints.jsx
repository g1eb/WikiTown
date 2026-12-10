import { useEffect, useState } from 'react';
import { createClicker } from 'clicker-js';

// The score: one WikiPoint (WP) for every click or tap that lands on a tile.
// clicker-js does the counting and keeps the total in this browser's
// localStorage, so it survives a reload and never leaves the device.
export default function WikiPoints() {
  const [points, setPoints] = useState(0);

  useEffect(() => {
    const clicker = createClicker({ targets: { tile: '[data-tile]' }, storageKey: 'wikitown' });
    setPoints(clicker.hits);

    const offChange = clicker.on('change', (counts) => setPoints(counts.hits));
    return () => {
      offChange();
      clicker.destroy();
    };
  }, []);

  const shown = points.toLocaleString('en-US');
  return (
    <div className="wp" title="WikiPoints: one for every tile you click">
      <span className="wp-score" aria-hidden="true">
        <span className="wp-num">{shown}</span>
        <span className="wp-unit">WP</span>
      </span>
      <span className="sr-only">{shown} WikiPoints</span>
    </div>
  );
}
