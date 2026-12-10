import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { createClicker } from 'clicker-js';

// The score: one WikiPoint (WP) for every click or tap that lands on a tile,
// or every tile opened with Enter or the space bar.
// clicker-js does the counting and keeps the total in this browser's
// localStorage, so it survives a reload and never leaves the device.
export default function WikiPoints() {
  const [points, setPoints] = useState(0);
  const score = useRef(null);
  const plus = useRef(null);
  const party = useRef(null);

  useEffect(() => {
    // The map sends a click of its own when a tile is opened from the keyboard,
    // so clicks made by script have to count too.
    const clicker = createClicker({ targets: { tile: '[data-tile]' }, storageKey: 'wikitown', trustedOnly: false });
    setPoints(clicker.hits);

    // Jump up, bounce back down, throb for a couple of seconds, then settle.
    const celebrate = () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      party.current?.kill();
      party.current = gsap.timeline()
        .fromTo(score.current, { scale: 1, y: 0 }, { scale: 1.5, y: -5, duration: 0.16, ease: 'power2.out' })
        .to(score.current, { scale: 1.12, y: 0, duration: 0.55, ease: 'bounce.out' })
        .to(score.current, { scale: 1.3, duration: 0.28, ease: 'sine.inOut', yoyo: true, repeat: 5 })
        .to(score.current, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.5)' })
        .fromTo(plus.current, { opacity: 1, x: 0, y: 0, scale: 0.6 }, { opacity: 0, x: 10, y: 30, scale: 1.3, duration: 1, ease: 'power1.out' }, 0);
    };

    const offChange = clicker.on('change', (counts) => setPoints(counts.hits));
    const offHit = clicker.on('hit', celebrate);
    return () => {
      offChange();
      offHit();
      clicker.destroy();
      party.current?.kill();
    };
  }, []);

  const shown = points.toLocaleString('en-US');
  return (
    <div className="wp" title="WikiPoints: one for every tile you click">
      <span className="wp-score" ref={score} aria-hidden="true">
        <span className="wp-num">{shown}</span>
        <span className="wp-unit">WP</span>
      </span>
      <span className="wp-plus" ref={plus} aria-hidden="true">+1</span>
      <span className="sr-only">{shown} WikiPoints</span>
    </div>
  );
}
