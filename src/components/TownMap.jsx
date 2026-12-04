import { memo, useEffect, useRef } from 'react';
import { ART } from '../data/art.js';
import { DISTRICTS, OFFSHORE, TILES } from '../data/tiles.js';
import { hexPoints, POS } from '../map/geometry.js';
import { MapController } from '../map/MapController.js';

const INK = '#4b3a2e';

// The ring round the open or focused tile. Its hexagon outline is 378 units long: 18 dashes,
// each followed by a gap of its own length. The leading half of the dashes are ink-coloured,
// as the ring was before it moved; the rest lighten step by step to a pale grey at the tail.
const RING_LENGTH = 378;
const RING_COUNT = 18;
const RING_DASH = RING_LENGTH / RING_COUNT / 2;
const RING_HEAD = [0x4b, 0x3a, 0x2e]; // INK
const RING_TAIL = [0xcc, 0xcc, 0xcc];
const RING_DARK_SHARE = 0.55; // how much of the snake, from the head back, stays fully dark
const RING_DASHES = Array.from({ length: RING_COUNT }, (_, i) => {
  const t = i / (RING_COUNT - 1); // 0 at the tail, 1 at the head
  const dark = Math.min(1, t / (1 - RING_DARK_SHARE));
  const [red, green, blue] = RING_TAIL.map((tail, c) => Math.round(tail + (RING_HEAD[c] - tail) * dark));
  return { offset: -i * 2 * RING_DASH, colour: `rgb(${red}, ${green}, ${blue})` };
});
// Offshore places stand in open water, so they get no beach or shallows.
const ON_LAND = TILES.filter((t) => !OFFSHORE.includes(t.id));
const at = (id) => `translate(${POS[id].x.toFixed(1)} ${POS[id].y.toFixed(1)})`;

// The drawing itself. It never re-renders: after the first paint the
// MapController moves and animates these elements directly.
const TownSvg = memo(function TownSvg({ svgRef }) {
  return (
    <svg
      ref={svgRef}
      className="town-map"
      width="100%"
      height="100%"
      tabIndex={0}
      role="application"
      aria-label="Town map. Use arrow keys to move between places, Enter to visit, Escape to return, plus and minus to zoom."
    >
      <defs>
        <clipPath id="wt-hex"><polygon points={hexPoints(56)} /></clipPath>
        <pattern id="wt-sea" width={96} height={56} patternUnits="userSpaceOnUse">
          <rect width={96} height={56} fill="#7fcbd3" />
          <path d="M10 16q6-6 12 0t12 0M58 44q6-6 12 0t12 0" fill="none" stroke="#a3dde1" strokeWidth={2} strokeLinecap="round" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#wt-sea)" />
      <g data-world="">
        {/* Shallow water and beach around the island */}
        <g>
          {ON_LAND.map((t) => (
            <polygon key={t.id} points={hexPoints(70)} transform={at(t.id)} fill="#b4e4e6" stroke="#b4e4e6" strokeWidth={26} strokeLinejoin="round" />
          ))}
        </g>
        <g>
          {ON_LAND.map((t) => (
            <polygon key={t.id} points={hexPoints(70)} transform={at(t.id)} fill="#f6e7b8" stroke="#f6e7b8" strokeWidth={10} strokeLinejoin="round" />
          ))}
        </g>
        <g data-tiles="">
          {TILES.map((t) => {
            const d = DISTRICTS[t.district];
            return (
              <g key={t.id} data-tile={t.id} transform={at(t.id)} style={{ cursor: 'pointer', filter: 'saturate(1)' }}>
                <g opacity={0} transform="scale(0)">
                  <polygon points={hexPoints(58)} fill={d.ground} stroke={d.edge} strokeWidth={3} strokeLinejoin="round" />
                  <polygon points={hexPoints(50)} fill="#fff" opacity={0.16} />
                  <g clipPath="url(#wt-hex)" dangerouslySetInnerHTML={{ __html: ART[t.art] || '' }} />
                </g>
              </g>
            );
          })}
        </g>
        {/* The ring round the open place, or the tile the keyboard is on: a snake of dashes that
            circles clockwise, dark at the head and light at the tail. SVG cannot shade a stroke along its own length, so each
            dash is its own outline that shows one dash, with its own shade (see .ring-dash). */}
        <g data-ring="" opacity={0} pointerEvents="none" fill="none" strokeWidth={5} strokeLinejoin="round">
          {RING_DASHES.map((dash) => (
            <polygon
              key={dash.offset}
              className="ring-dash"
              points={hexPoints(63)}
              stroke={dash.colour}
              strokeDasharray={`${RING_DASH} ${RING_LENGTH - RING_DASH}`}
              strokeDashoffset={dash.offset}
              style={{ '--offset': `${dash.offset}px` }}
            />
          ))}
        </g>
        <g pointerEvents="none">
          {TILES.map((t) => {
            const w = t.label.length * 7.6 + 22;
            const p = POS[t.id];
            return (
              <g key={t.id} data-label={t.id} transform={`translate(${p.x.toFixed(1)} ${(p.y - 70).toFixed(1)})`} opacity={0}>
                <rect x={-w / 2} y={-14} width={w} height={26} rx={13} fill={INK} />
                <text y={4} textAnchor="middle" fill="#fff8e7" fontSize={13.5} fontWeight={800} fontFamily="'Nunito',sans-serif">{t.label}</text>
              </g>
            );
          })}
        </g>
      </g>
    </svg>
  );
});

// controllerRef receives the MapController so the rest of the app can call select().
export default function TownMap({ narrow, controllerRef, onSelect, onAnnounce }) {
  const svgRef = useRef(null);
  const narrowRef = useRef(narrow);
  narrowRef.current = narrow;

  useEffect(() => {
    const controller = new MapController(svgRef.current, { narrow: narrowRef.current, onSelect, onAnnounce });
    controllerRef.current = controller;
    return () => {
      controller.destroy();
      controllerRef.current = null;
    };
  }, [controllerRef, onSelect, onAnnounce]);

  useEffect(() => {
    controllerRef.current?.setNarrow(narrow);
  }, [controllerRef, narrow]);

  return <TownSvg svgRef={svgRef} />;
}
