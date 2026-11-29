# WikiTown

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

## Project layout

- `src/data/`: the town itself. `tiles.js` holds districts and tile positions, `art.js` the tile illustrations, `articles.js` the hand-written reading lists.
- `src/map/`: hex geometry and `MapController`, which animates the SVG map directly with GSAP (camera, selection, dragging, keyboard).
- `src/components/`: the React components for the map, sidebar and about dialog.
- `src/config.js`: tuning values such as selection zoom and dim strength.
- `prototype/`: the original design prototype, kept for reference.

React, GSAP and the fonts are bundled with the app, so the page makes no third-party requests.
