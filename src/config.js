// Tuning values carried over from the design prototype's controls.

// How far the map zooms in on a selected tile, relative to the fitted view.
export const SELECT_ZOOM = 1.25;
// How strongly unselected tiles fade and desaturate (0.3 subtle, 1 strongest).
export const DIM_STRENGTH = 0.85;
// Small looping animations on tiles (smoke, flags, boats).
export const IDLE_MOTION = true;

// Below this width the sidebar becomes a bottom sheet.
export const NARROW_QUERY = '(max-width: 760px)';
// Height of the collapsed bottom sheet, in px.
export const SHEET_PEEK = 104;
// Share of the screen height the open bottom sheet covers.
export const SHEET_OPEN = 0.58;

// How many live Wikipedia articles a place shows at once. Shuffle draws
// another set of this size from the larger pool that was fetched.
export const LIVE_ARTICLES_SHOWN = 8;

// Zoom limits. Zooming out is relative to the view that fits the whole town;
// zooming in is an absolute scale.
export const ZOOM_OUT_LIMIT = 0.75;
export const ZOOM_IN_LIMIT = 2.4;
// How much one press of a zoom button or key zooms.
export const ZOOM_STEP = 1.35;
