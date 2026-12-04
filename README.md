# WikiTown

[![The WikiTown map: an island of colourful hexagonal tiles, each showing a place in town](public/social-preview.png)](https://wikitown.info/)

**Live at [wikitown.info](https://wikitown.info/).**

## Concept

WikiTown lets people explore Wikipedia by wandering a small illustrated town of hexagonal tiles instead of searching. Clicking a place, such as the bank, centers and enlarges that tile, dims the rest, and opens a sidebar of related article links that lead to Wikipedia.

The goal is curiosity and discovery rather than finding an exact article. It should feel like a game or a virtual city, not a white reference page. "WikiTown" is a working name.

## Development

Requires Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev      # local dev server with hot reload
npm run build    # production build in dist/
npm run preview  # serve the production build locally
```

## Checking Wikipedia titles

Wikipedia articles get renamed, merged and turned into disambiguation pages. To check every title the town links to (curated articles, main articles, live-list seeds and categories):

```sh
npm run check:titles
```

It lists each title that no longer exists, redirects elsewhere, is a disambiguation page or is spelled differently on Wikipedia, with the place it belongs to and the file to edit. The exit code is 0 when everything is fine, 1 when something needs fixing and 2 when Wikipedia could not be reached.

## Project layout

- `src/data/`: the town itself. `tiles.js` holds districts and tile positions, `art.js` the tile illustrations, `articles.js` the hand-written reading lists, `related.js` the seed articles for live lists.
- `src/map/`: hex geometry and `MapController`, which animates the SVG map directly with GSAP (camera, selection, dragging, keyboard).
- `src/components/`: the React components for the map, sidebar and about dialog.
- `src/config.js`: tuning values such as selection zoom and dim strength.
- `scripts/check-titles.js`: the title check described above.
- `prototype/`: the original design prototype, kept for reference.

- `src/wiki.js` and `src/useRelatedArticles.js`: the Wikipedia API call and the hook that loads a tile's live list.
- `src/useTileInUrl.js`: keeps the selected place and the address bar in step.

## Getting around

- Click or tap a place to open it; drag to pan.
- Zoom with the mouse wheel, a trackpad or two-finger pinch, the on-screen buttons, or the `+`, `-` and `0` keys.
- Arrow keys move between neighbouring places, Enter opens one and Escape returns to the map.
- "Find a place" in the header jumps to a place by name. On phones it is the round magnifier button. Pressing `/` puts the cursor in it.
- Each place has its own link, such as `/#lighthouse` (the link button beside a place's name copies it, and the one in the header copies the link to the town itself), and the browser's Back and Forward buttons retrace the route.

## Live reading lists

Opening a place asks Wikipedia's search API for articles similar to that tile's seed articles (`morelike:` search). A tile is seeded with its main article unless `src/data/related.js` lists others. The closest matches are shown first, and Shuffle draws a different set from the 40 results fetched. Results are kept in memory for the visit and nothing is stored on the device.

To tune a tile whose list drifts off topic, add or edit its row in `src/data/related.js`.

## Privacy

React, GSAP and the fonts are bundled with the app. The only third-party requests are the anonymous, cookie-free calls to the Wikipedia API when a place is opened. WikiTown sets no cookies and has no analytics.
