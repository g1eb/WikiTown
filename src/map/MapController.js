import gsap from 'gsap';
import { lapTransform } from '../data/art.js';
import { DISTRICTS, SIZE, TILES } from '../data/tiles.js';
import { DIM_STRENGTH, SELECT_ZOOM, SHEET_OPEN, SHEET_PEEK, ZOOM_IN_LIMIT, ZOOM_OUT_LIMIT, ZOOM_STEP } from '../config.js';
import { BOUNDS, BY_ID, CENTER, NEIGHBORS, POS } from './geometry.js';
import { D, idleMotionOn } from './motion.js';

// Where the arrow keys start: the Town Square.
const DEFAULT_FOCUS = 'plaza';
// How much larger the open place is drawn.
const SELECTED_SCALE = 1.16;
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

// Drives the town map's SVG directly: camera, selection, hover, dragging,
// zooming and keyboard movement. It works outside React so that panning and tweening never
// trigger a re-render; React is only told when the selection changes.
export class MapController {
  constructor(svg, { narrow, onSelect, onAnnounce }) {
    this.svg = svg;
    this.narrow = narrow;
    this.onSelect = onSelect;
    this.onAnnounce = onAnnounce;

    this.sel = null;
    // Camera: the map point at the centre of the view, the zoom, and the
    // height hidden behind the bottom sheet on narrow screens.
    this.view = { fx: 0, fy: 0, s: 1, inset: 0 };
    this.size = { w: 800, h: 600 };
    this.base = 1;
    this.idle = [];
    this.drag = null;
    this.touches = new Map(); // active touch points, for pinch zoom
    this.pinch = null;
    this.focusId = null;
    this.kbLabel = null; // tile the keyboard ring is on
    this.hoverId = null; // tile under the mouse
    this.ax = 0;

    this.world = svg.querySelector('[data-world]');
    this.ring = svg.querySelector('[data-ring]');
    this.tilesG = svg.querySelector('[data-tiles]');
    this.el = {};
    for (const t of TILES) {
      const o = svg.querySelector(`[data-tile="${t.id}"]`);
      this.el[t.id] = {
        o, // outer group: position, dimming
        i: o.firstElementChild, // inner group: scale
        l: svg.querySelector(`[data-label="${t.id}"]`),
        k: { v: 0 }, // current scale, tweened
        enter: (e) => this.hover(t.id, true, e),
        leave: (e) => this.hover(t.id, false, e),
      };
    }

    this.listen(true);
    this.measure();
    Object.assign(this.view, this.home());
    this.apply();
    this.playIntro();
    this.startIdle();
  }

  destroy() {
    this.listen(false);
    this.idle.forEach((t) => t.kill());
    this.introDone?.kill();
    gsap.killTweensOf(this.view);
    for (const E of Object.values(this.el)) gsap.killTweensOf([E.o, E.i, E.l, E.k]);
  }

  listen(on) {
    const f = on ? 'addEventListener' : 'removeEventListener';
    const s = this.svg;
    s[f]('pointerdown', this.down);
    s[f]('pointermove', this.move);
    s[f]('pointerup', this.up);
    s[f]('pointercancel', this.up);
    s[f]('click', this.click);
    s[f]('wheel', this.wheel, { passive: false });
    s[f]('keydown', this.key);
    s[f]('focus', this.focus);
    s[f]('blur', this.hideRing);
    window[f]('resize', this.refit);
    window[f]('keydown', this.pageKey);
    for (const E of Object.values(this.el)) {
      E.o[f]('pointerenter', E.enter);
      E.o[f]('pointerleave', E.leave);
    }
  }

  // ---- Intro and idle animation

  playIntro() {
    // The ring and name chips wait until the tiles have popped in (see styles.css);
    // otherwise a place opened from a link shows them over an empty sea first.
    let last = 0;
    this.svg.setAttribute('data-intro', '');
    for (const t of TILES) {
      const E = this.el[t.id];
      const P = POS[t.id];
      const delay = D(0.15 + Math.hypot(P.x - CENTER.x, P.y - CENTER.y) / 700);
      gsap.to(E.k, { v: 1, duration: D(0.7), delay, ease: 'back.out(1.7)', onUpdate: () => this.setK(t.id) });
      gsap.to(E.i, { opacity: 1, duration: D(0.3), delay });
      last = Math.max(last, delay);
    }
    this.introDone = gsap.delayedCall(last + D(0.35), () => this.svg.removeAttribute('data-intro'));
  }

  startIdle() {
    const R = Math.random;
    const add = (t) => this.idle.push(t);
    const yoyo = { yoyo: true, repeat: -1, ease: 'sine.inOut' };
    this.svg.querySelectorAll('[data-anim]').forEach((n) => {
      const kind = n.getAttribute('data-anim');
      if (kind === 'smoke') {
        Array.from(n.children).forEach((c, i) =>
          add(gsap.fromTo(c,
            { y: 3, opacity: 0.95, scale: 0.5, transformOrigin: '50% 50%' },
            { y: -14, opacity: 0, scale: 1.4, duration: 2.7, delay: i * 0.9, ease: 'none', repeat: -1 })));
      } else if (kind === 'bob') add(gsap.to(n, { y: 1.6, rotation: 2.5, transformOrigin: '50% 100%', duration: 1.4 + R(), ...yoyo }));
      else if (kind === 'spin') add(gsap.fromTo(n, { rotation: 20, transformOrigin: '50% 50%' }, { rotation: 380, transformOrigin: '50% 50%', duration: 11, repeat: -1, ease: 'none' }));
      else if (kind === 'wag') add(gsap.fromTo(n, { rotation: -16, transformOrigin: '100% 100%' }, { rotation: 16, transformOrigin: '100% 100%', duration: 0.24, ...yoyo }));
      else if (kind === 'peek') add(gsap.fromTo(n, { y: 0 }, { y: 9, duration: 0.7, ease: 'power1.inOut', yoyo: true, repeat: -1, repeatDelay: 2.4, delay: 2 + R() }));
      else if (kind === 'lap') {
        // Drive round an oval: data-lap holds its centre, radii and starting phase.
        const [cx, cy, rx, ry, phase] = n.getAttribute('data-lap').split(' ').map(Number);
        const car = { lap: phase };
        add(gsap.to(car, { lap: phase + 1, duration: 9, ease: 'none', repeat: -1, onUpdate: () => n.setAttribute('transform', lapTransform([cx, cy, rx, ry], car.lap)) }));
      }
      else if (kind === 'flight') {
        // Take off to the right and fade out, then fade back in on the left and land.
        gsap.set(n, { transformOrigin: '50% 50%' });
        add(gsap.timeline({ repeat: -1, delay: 1 + R(), repeatDelay: 1.4 })
          .to(n, { x: 18, duration: 1.1, ease: 'power2.in' })
          .to(n, { x: 40, duration: 0.75, ease: 'none' })
          .to(n, { y: -25, duration: 0.75, ease: 'sine.in' }, '<')
          .to(n, { rotation: -15, duration: 0.4, ease: 'power1.out' }, '<')
          .to(n, { opacity: 0, duration: 0.3 }, '>-0.3')
          .set(n, { x: -36, y: -24, rotation: 8 }, '+=0.8')
          .to(n, { opacity: 1, duration: 0.3 })
          .to(n, { x: -14, duration: 1.1, ease: 'none' }, '<')
          .to(n, { y: 0, duration: 1.1, ease: 'sine.out' }, '<')
          .to(n, { rotation: 0, duration: 0.5, ease: 'power1.out' }, '>-0.5')
          .to(n, { x: 0, duration: 1.2, ease: 'power2.out' }));
      }
      else if (kind === 'drift') add(gsap.to(n, { x: Number(n.getAttribute('data-dx')) || 4, duration: 3.2 + R() * 2, ...yoyo }));
      else if (kind === 'pass') {
        // Travel off one side of the tile and come back in on the other: data-pass
        // holds how far to go out, how far back to re-enter from, the speed and,
        // optionally, how many seconds to wait before setting off again.
        const [out, back, speed, pause = 0] = n.getAttribute('data-pass').split(' ').map(Number);
        add(gsap.timeline({ repeat: -1, delay: R() * 2, repeatDelay: pause })
          .to(n, { x: out, duration: out / speed, ease: 'none' })
          .set(n, { x: -back })
          .to(n, { x: 0, duration: back / speed, ease: 'none' }));
      }
      else if (kind === 'roll') add(gsap.fromTo(n, { rotation: 0, transformOrigin: '50% 50%' }, { rotation: 360, transformOrigin: '50% 50%', duration: 1.3, repeat: -1, ease: 'none' }));
      else if (kind === 'hop') add(gsap.to(n, { y: -3.4, duration: 0.34, ease: 'sine.out', yoyo: true, repeat: -1 }));
      else if (kind === 'swing') add(gsap.fromTo(n, { rotation: -7, transformOrigin: '50% 0%' }, { rotation: 7, transformOrigin: '50% 0%', duration: 1.3 + R() * 0.6, ...yoyo }));
      else if (kind === 'blink') add(gsap.to(n, { scaleY: 0.1, transformOrigin: '50% 50%', duration: 0.09, yoyo: true, repeat: -1, repeatDelay: 2.6 + R() * 2.5 }));
      else if (kind === 'flap') add(gsap.to(n, { scaleX: 0.25, transformOrigin: '50% 50%', duration: 0.16, yoyo: true, repeat: -1, ease: 'sine.inOut' }));
      else if (kind === 'scuttle') add(gsap.to(n, { y: -0.9, duration: 0.12, yoyo: true, repeat: -1, ease: 'none' }));
      else if (kind === 'bounce') add(gsap.to(n, { y: -9, duration: 0.42, ease: 'power2.out', yoyo: true, repeat: -1 }));
      else if (kind === 'pace') {
        // To and fro, turning round at each end: data-pace holds how far, how many
        // seconds each way and, if the drawing faces left, -1.
        const [dx, seconds, facing = 1] = n.getAttribute('data-pace').split(' ').map(Number);
        const ahead = Math.sign(dx) * facing;
        gsap.set(n, { transformOrigin: '50% 50%', scaleX: ahead });
        add(gsap.timeline({ repeat: -1, delay: R() * 2 })
          .to(n, { x: dx, duration: seconds, ease: 'sine.inOut' })
          .set(n, { scaleX: -ahead })
          .to(n, { x: 0, duration: seconds, ease: 'sine.inOut' })
          .set(n, { scaleX: ahead }));
      }
      else if (kind === 'flutter') {
        // Fly in an arc to a spot dx,dy away, rest, and fly back: data-flutter
        // holds dx, dy and how high the arc rises.
        const [dx, dy, rise] = n.getAttribute('data-flutter').split(' ').map(Number);
        const top = { x: dx / 2, y: dy / 2 - rise, duration: 1.2, ease: 'sine.out' };
        add(gsap.timeline({ repeat: -1, delay: 1 + R() * 2, repeatDelay: 1.6 })
          .to(n, { keyframes: [top, { x: dx, y: dy, duration: 1.2, ease: 'sine.in' }] })
          .to(n, { keyframes: [top, { x: 0, y: 0, duration: 1.2, ease: 'sine.in' }] }, '+=1.6'));
      }
      else if (kind === 'leap') {
        // Drawn at the top of its jump, clear of the water. From there it arcs
        // on to the right and dives nose-first, stays under, then leaps up again
        // from the left. data-leap: how far sideways each half of the arc goes,
        // and how far down the dive goes.
        const [dx, depth] = n.getAttribute('data-leap').split(' ').map(Number);
        gsap.set(n, { transformOrigin: '50% 50%' });
        add(gsap.timeline({ repeat: -1, delay: 0.5 + R() * 2, repeatDelay: 0.1 })
          .to(n, { x: dx, duration: 0.8, ease: 'none' })
          .to(n, { y: depth, duration: 0.8, ease: 'power2.in' }, '<')
          .to(n, { rotation: 60, duration: 0.8, ease: 'sine.in' }, '<')
          .set(n, { x: -dx, rotation: -60 }, '+=1.4')
          .to(n, { x: 0, duration: 0.8, ease: 'none' })
          .to(n, { y: 0, duration: 0.8, ease: 'power2.out' }, '<')
          .to(n, { rotation: 0, duration: 0.8, ease: 'sine.out' }, '<'));
      }
      else if (kind === 'flyoff') {
        // A perched bird that flies away and returns from the other side.
        // data-flyoff: where it flies to (x y), where it comes back from (x y),
        // seconds between flights, and seconds before the first one.
        const [outX, outY, inX, inY, rest, start] = n.getAttribute('data-flyoff').split(' ').map(Number);
        const wings = n.querySelector('[data-wings]');
        const beat = gsap.to(wings, { scaleY: -0.7, transformOrigin: '50% 100%', duration: 0.13, yoyo: true, repeat: -1, ease: 'sine.inOut', paused: true });
        add(beat);
        const airborne = (up) => () => { wings.setAttribute('opacity', up ? 1 : 0); if (up) beat.play(); else beat.pause(0); };
        add(gsap.timeline({ repeat: -1, delay: start, repeatDelay: rest })
          .call(airborne(true))
          .to(n, { x: outX, y: outY, duration: 2, ease: 'power1.in' })
          .set(n, { x: inX, y: inY }, '+=3')
          .to(n, { x: 0, y: 0, duration: 2.3, ease: 'power2.out' })
          .call(airborne(false)));
      }
      else if (kind === 'trip') {
        // A parked vehicle or moored boat that drives off to the right, stays away
        // a while, and comes back in from the left (negative distances reverse
        // either leg, so it can also leave to the left or return the way it went). data-trip: how far to drive out, how far
        // back to return from, speed, seconds away, seconds for the whole cycle,
        // seconds before the first trip, and when its light flashes ("out" on
        // the way out only, "both" ways, or "none"). Vehicles given the same
        // cycle and different starts never leave together.
        const parts = n.getAttribute('data-trip').split(' ');
        const [out, back, speed, away, cycle, start] = parts.map(Number);
        const lights = n.querySelector('[data-lights]');
        const flash = lights && gsap.to(lights, { opacity: 0.1, duration: 0.2, yoyo: true, repeat: -1, ease: 'none', paused: true });
        if (flash) add(flash);
        const flashing = (on) => () => { if (!flash) return; if (on) flash.play(); else flash.pause(0); };
        const leaving = (Math.abs(out) / speed) * 1.3;
        const returning = (Math.abs(back) / speed) * 1.3;
        add(gsap.timeline({ repeat: -1, delay: start, repeatDelay: Math.max(1, cycle - leaving - away - returning) })
          .call(flashing(parts[6] !== 'none'))
          .to(n, { x: out, duration: leaving, ease: 'power2.in' })
          .call(flashing(parts[6] === 'both'))
          .set(n, { x: -back }, `+=${away}`)
          .to(n, { x: 0, duration: returning, ease: 'power2.out' })
          .call(flashing(false)));
      }
      else if (kind === 'lift') {
        // Rise and sink between two heights, resting at each: data-lift holds the low and high y.
        const [low, high] = n.getAttribute('data-lift').split(' ').map(Number);
        add(gsap.fromTo(n, { y: low }, { y: high, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1, repeatDelay: 1.4, delay: R() * 2 }));
      }
      else if (kind === 'climb') {
        // Climb in short moves to a spot dx,dy away, rest there, then slide back
        // down: data-climb holds dx, dy and the seconds the climb takes.
        const [dx, dy, seconds] = n.getAttribute('data-climb').split(' ').map(Number);
        add(gsap.timeline({ repeat: -1, delay: R() * 2, repeatDelay: 1.5 })
          .to(n, { x: dx, y: dy, duration: seconds, ease: 'steps(14)' })
          .to(n, { x: 0, y: 0, duration: seconds / 4, ease: 'sine.inOut' }, '+=1.5'));
      }
      else if (kind === 'launch') {
        // A rocket that rumbles, lifts off out of the tile, and later comes back
        // down to land on its pad. data-launch: how far up it flies, seconds for
        // the whole cycle, and seconds before the first launch.
        const [height, cycle, start] = n.getAttribute('data-launch').split(' ').map(Number);
        const flame = n.querySelector('[data-flame]');
        const burn = (on) => () => flame && flame.setAttribute('opacity', on ? 1 : 0);
        add(gsap.timeline({ repeat: -1, delay: start, repeatDelay: Math.max(1, cycle - 16.6) })
          .call(burn(true))
          .to(n, { x: 0.7, duration: 0.07, yoyo: true, repeat: 13, ease: 'none' })
          .to(n, { y: -height, duration: 2.6, ease: 'power2.in' })
          .call(burn(false))
          .call(burn(true), null, '+=9')
          .to(n, { y: 0, duration: 4, ease: 'power2.out' })
          .call(burn(false)));
      }
      else if (kind === 'beam') {
        // A lighthouse beam going round, seen from the side: it narrows to nothing
        // as it swings towards the viewer, widens out on the other side, and
        // narrows again as it passes behind, where it is dimmer. data-beam is the
        // seconds per turn. A [data-flash] in the same tile flares at the moment
        // the beam points straight at the viewer.
        const turn = Number(n.getAttribute('data-beam'));
        const ray = n.firstElementChild;
        const flash = n.closest('[data-tile]')?.querySelector('[data-flash]');
        const tl = gsap.timeline({ repeat: -1 })
          .fromTo(ray, { scaleX: 1, transformOrigin: '0% 50%' }, { scaleX: -1, transformOrigin: '0% 50%', duration: turn / 2, ease: 'sine.inOut' })
          .to(ray, { scaleX: 1, duration: turn / 2, ease: 'sine.inOut' })
          .to(ray, { opacity: 0.3, duration: 0.3 }, turn / 2)
          .to(ray, { opacity: 0.75, duration: 0.3 }, turn - 0.3);
        if (flash) tl.fromTo(flash, { opacity: 0 }, { opacity: 0.9, duration: 0.3, yoyo: true, repeat: 1, ease: 'sine.inOut' }, turn / 4 - 0.3);
        add(tl);
      }
      else if (kind === 'twinkle') add(gsap.to(n, { opacity: 0.25, duration: 0.7 + R(), ...yoyo }));
      else if (kind === 'sway') add(gsap.to(n, { scaleX: 0.7, transformOrigin: '0% 50%', duration: 0.8 + R() * 0.4, ...yoyo }));
      else if (kind === 'flicker') add(gsap.to(n, { scaleY: 0.7, scaleX: 0.85, transformOrigin: '50% 100%', duration: 0.25 + R() * 0.2, ...yoyo }));
    });
    if (!idleMotionOn()) this.idle.forEach((t) => t.pause());
  }

  // ---- Camera

  measure() {
    const b = this.svg.getBoundingClientRect();
    this.size = { w: b.width, h: b.height };
    // The zoom at which the whole town fits, with a little sea around it.
    const townWidth = BOUNDS.x1 - BOUNDS.x0 + Math.sqrt(3) * SIZE + 40;
    const townHeight = BOUNDS.y1 - BOUNDS.y0 + 2 * SIZE + 40;
    const room = b.height - (this.narrow ? SHEET_PEEK : 0);
    this.base = Math.max(0.3, Math.min(1.2, b.width / townWidth, room / townHeight));
  }

  home() {
    return { fx: CENTER.x, fy: CENTER.y, s: this.base, inset: this.narrow ? SHEET_PEEK : 0 };
  }

  selView(id) {
    const P = POS[id];
    return { fx: P.x, fy: P.y, s: Math.max(0.85, this.base * SELECT_ZOOM), inset: this.narrow ? this.size.h * SHEET_OPEN : 0 };
  }

  apply() {
    const v = this.view;
    const z = this.size;
    this.world.setAttribute('transform', `translate(${z.w / 2} ${(z.h - v.inset) / 2}) scale(${v.s}) translate(${-v.fx} ${-v.fy})`);
  }

  go(to, duration = 0.75) {
    gsap.to(this.view, { ...to, duration: D(duration), ease: 'power3.inOut', overwrite: true, onUpdate: () => this.apply() });
  }

  refit = () => {
    this.measure();
    gsap.killTweensOf(this.view);
    Object.assign(this.view, this.sel ? this.selView(this.sel) : this.home());
    this.apply();
  };

  // ---- Zoom

  clampCentre(fx, fy) {
    return {
      fx: Math.max(BOUNDS.x0 - 80, Math.min(BOUNDS.x1 + 80, fx)),
      fy: Math.max(BOUNDS.y0 - 80, Math.min(BOUNDS.y1 + 80, fy)),
    };
  }

  clampZoom(s) {
    return Math.max(this.base * ZOOM_OUT_LIMIT, Math.min(ZOOM_IN_LIMIT, s));
  }

  // Screen position of the view's centre, and the map point under screen point (px, py).
  centre() {
    return { x: this.size.w / 2, y: (this.size.h - this.view.inset) / 2 };
  }

  mapPointAt(px, py) {
    const c = this.centre();
    return { x: this.view.fx + (px - c.x) / this.view.s, y: this.view.fy + (py - c.y) / this.view.s };
  }

  // Camera that shows map point m at screen point (px, py) at zoom s.
  viewWith(s, m, px, py) {
    const c = this.centre();
    return { s, ...this.clampCentre(m.x - (px - c.x) / s, m.y - (py - c.y) / s) };
  }

  // Zoom in (factor > 1) or out around the centre of the view, animated.
  zoomBy(factor) {
    const c = this.centre();
    this.go(this.viewWith(this.clampZoom(this.view.s * factor), this.mapPointAt(c.x, c.y), c.x, c.y), 0.3);
  }

  // Back to the selected place, or to the whole town when nothing is selected.
  resetView() {
    this.go(this.sel ? this.selView(this.sel) : this.home());
  }

  // Mouse wheel and trackpad: zoom around the pointer.
  wheel = (e) => {
    e.preventDefault();
    const r = this.svg.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    const lines = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? r.height : 1;
    // Trackpad pinches arrive as small ctrl+wheel deltas and need more gain.
    const gain = e.ctrlKey ? 0.01 : 0.0015;
    const s = this.clampZoom(this.view.s * Math.exp(-e.deltaY * lines * gain));
    gsap.killTweensOf(this.view);
    Object.assign(this.view, this.viewWith(s, this.mapPointAt(px, py), px, py));
    this.apply();
  };

  // Two fingers: the map point under their midpoint stays under it while the
  // distance between them sets the zoom, so one gesture pans and zooms.
  startPinch() {
    const [a, b] = [...this.touches.values()];
    const r = this.svg.getBoundingClientRect();
    gsap.killTweensOf(this.view);
    this.drag = null;
    this.svg.style.cursor = 'grab';
    this.pinch = {
      distance: Math.hypot(a.x - b.x, a.y - b.y) || 1,
      s: this.view.s,
      anchor: this.mapPointAt((a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top),
    };
  }

  movePinch() {
    const [a, b] = [...this.touches.values()];
    const r = this.svg.getBoundingClientRect();
    const s = this.clampZoom(this.pinch.s * Math.hypot(a.x - b.x, a.y - b.y) / this.pinch.distance);
    Object.assign(this.view, this.viewWith(s, this.pinch.anchor, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top));
    this.apply();
  }

  setNarrow(narrow) {
    if (narrow === this.narrow) return;
    this.narrow = narrow;
    this.refit();
  }

  // ---- Tiles

  setK(id) {
    const E = this.el[id];
    E.i.setAttribute('transform', `scale(${E.k.v})`);
  }

  scaleTo(id, v) {
    gsap.to(this.el[id].k, { v, duration: D(0.45), ease: 'back.out(2)', overwrite: true, onUpdate: () => this.setK(id) });
  }

  // Name chips are up on exactly three tiles: the open place, the one the
  // keyboard ring is on and the one under the mouse. This is worked out afresh
  // from those three each time, so no order of events can leave a chip behind.
  syncLabels() {
    for (const t of TILES) {
      const E = this.el[t.id];
      const on = t.id === this.sel || t.id === this.kbLabel || t.id === this.hoverId;
      if (on === !!E.labelOn) continue;
      E.labelOn = on;
      gsap.to(E.l, { opacity: on ? 1 : 0, duration: D(0.18), overwrite: true });
    }
  }

  // Select a tile by id, or pass null to return to the full map.
  select(id) {
    const prev = this.sel;
    if (id === prev) return;
    const dim = DIM_STRENGTH;
    const near = id ? NEIGHBORS[id] : [];
    for (const t of TILES) {
      // 0: selected (or nothing selected), 1: adjacent, 2: everything else
      const level = !id || t.id === id ? 0 : near.includes(t.id) ? 1 : 2;
      gsap.to(this.el[t.id].o, {
        opacity: [1, 1 - 0.2 * dim, 1 - 0.62 * dim][level],
        filter: `saturate(${[1, 1 - 0.5 * dim, 1 - 0.92 * dim][level]})`,
        duration: D(0.5), ease: 'power2.out', overwrite: 'auto',
      });
    }
    if (prev) this.scaleTo(prev, 1);
    if (id) {
      this.tilesG.appendChild(this.el[id].o); // draw on top of its neighbours
      this.scaleTo(id, SELECTED_SCALE);
      this.focusId = id;
      this.ax = POS[id].x;
      if (this.kbLabel) this.setFocus(id);
      this.go(this.selView(id));
    } else {
      // Back to the full map with nothing marked: the keyboard ring goes too.
      // The next arrow key starts again from the place that was open.
      this.kbLabel = null;
      this.go(this.home());
    }
    this.sel = id;
    this.placeRing();
    this.syncLabels();
    this.onSelect(id);
    this.onAnnounce(id ? BY_ID[id].label + ' selected. Reading list opened.' : 'Back to the full map.');
  }

  hover(id, on, e) {
    // A finger has no hover: without this, a tap or a pan would leave the tile
    // it started on raised and labelled, as nothing ever "leaves" it again.
    if (e && e.pointerType === 'touch') return;
    if (!on && this.hoverId === id) this.hoverId = null;
    if (this.drag && this.drag.moved) {
      this.syncLabels();
      return;
    }
    if (on) this.hoverId = id;
    this.syncLabels();
    if (id !== this.sel) this.scaleTo(id, on ? 1.07 : 1);
  }

  // ---- Keyboard

  setFocus(id) {
    this.focusId = id;
    this.kbLabel = id;
    const P = POS[id];
    const v = this.view;
    const z = this.size;
    this.placeRing();
    this.syncLabels();
    // Pan if the focused tile is off screen or too close to an edge.
    const sx = z.w / 2 + (P.x - v.fx) * v.s;
    const sy = (z.h - v.inset) / 2 + (P.y - v.fy) * v.s;
    if (sx < 70 || sx > z.w - 70 || sy < 80 || sy > z.h - v.inset - 70) this.go({ fx: P.x, fy: P.y }, 0.5);
    const t = BY_ID[id];
    this.onAnnounce(t.label + ', ' + DISTRICTS[t.district].name);
  }

  // The ring goes round the tile the keyboard is on or, failing that, the open
  // place, which is drawn larger. With neither, it is hidden.
  placeRing() {
    const id = this.kbLabel || this.sel;
    if (!id) {
      this.ring.setAttribute('opacity', 0);
      return;
    }
    const P = POS[id];
    this.ring.setAttribute('transform', `translate(${P.x} ${P.y}) scale(${id === this.sel ? SELECTED_SCALE : 1})`);
    this.ring.setAttribute('opacity', 1);
  }

  // Escape with no place open: put the map back as it first appears.
  reset() {
    this.hideRing();
    this.resetView();
  }

  // Ends keyboard focus on a tile; the ring falls back to the open place, if any.
  hideRing = () => {
    this.kbLabel = null;
    this.placeRing();
    this.syncLabels();
  };

  focus = () => {
    if (!this.svg.matches(':focus-visible')) return;
    const id = this.focusId || DEFAULT_FOCUS;
    this.ax = POS[id].x;
    this.setFocus(id);
  };

  // Arrow keys pressed while nothing on the page has focus (a fresh visit, or
  // after clicking empty space), or while a button still has it (just after
  // clicking Surprise me or the link button), are taken as wanting to walk the
  // map: move focus to the map, which starts at the Town Square or the last
  // place visited. Arrow keys do nothing on a button, so nothing is lost.
  //
  // The zoom keys work from anywhere on the page, for example straight after
  // clicking a button, as long as nothing is being typed and no dialog is open.
  pageKey = (e) => {
    const active = document.activeElement;
    if (active === this.svg) return; // the map's own handler has it
    if (document.querySelector('[role="dialog"]')) return;
    if (!ARROWS[e.key]) {
      const typing = active && (active.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName));
      if (!typing) this.zoomKey(e);
      return;
    }
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (active && active !== document.body && active !== document.documentElement && active.tagName !== 'BUTTON') return;
    e.preventDefault();
    // Was the ring already showing on the tile the keyboard starts from?
    const ringShowing = !this.kbLabel && this.sel !== null && this.sel === this.focusId;
    this.svg.focus({ preventScroll: true });
    // Focusing the map may itself reveal the ring. If that happened, this press
    // has done its job, unless the ring was showing there all along.
    if (!this.kbLabel || ringShowing) this.key(e);
  };

  key = (e) => {
    const dir = ARROWS[e.key];
    const id = this.focusId || DEFAULT_FOCUS;
    if (dir) {
      e.preventDefault();
      // The first press only shows where the ring is, unless it is already
      // showing there because that place is open.
      if (!this.kbLabel && id !== this.sel) {
        this.ax = POS[id].x;
        this.setFocus(id);
        return;
      }
      // Move to the neighbour that best matches the arrow's direction. `ax`
      // remembers the column so that going up and down doesn't drift sideways.
      const P = POS[id];
      let best = null;
      let bestScore = 0.4;
      for (const o of NEIGHBORS[id]) {
        const Q = POS[o];
        const vx = Q.x - P.x;
        const vy = Q.y - P.y;
        const score = (vx * dir[0] + vy * dir[1]) / Math.hypot(vx, vy);
        if (best && Math.abs(score - bestScore) < 0.01) {
          if (Math.abs(Q.x - this.ax) < Math.abs(POS[best].x - this.ax)) best = o;
        } else if (score > bestScore) {
          bestScore = score;
          best = o;
        }
      }
      if (best) {
        if (dir[0]) this.ax = POS[best].x;
        this.setFocus(best);
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!this.kbLabel) this.setFocus(id);
      // Confirming with the keyboard counts as a click on the tile, so it earns
      // a WikiPoint the way a mouse click or a tap does. A held key scores once.
      if (!e.repeat) this.el[id].o.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      this.select(id);
    } else {
      this.zoomKey(e);
    }
  };

  // + and - zoom, 0 resets the view. The number pad's keys count too. With
  // Ctrl or Cmd held these belong to the browser's own page zoom.
  zoomKey(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === '+' || e.key === '=' || e.code === 'NumpadAdd') this.zoomBy(ZOOM_STEP);
    else if (e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract') this.zoomBy(1 / ZOOM_STEP);
    else if (e.key === '0') this.resetView();
    else return;
    e.preventDefault();
  }

  // ---- Pointer: drag to pan, click to select, pinch to zoom

  down = (e) => {
    if (e.button) return;
    if (e.pointerType === 'touch') {
      this.touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.touches.size === 2) this.startPinch();
      if (this.touches.size > 1) return;
    }
    const t = e.target.closest && e.target.closest('[data-tile]');
    this.drag = { x: e.clientX, y: e.clientY, fx: this.view.fx, fy: this.view.fy, moved: false, tile: t ? t.getAttribute('data-tile') : null };
    this.tap = null;
    this.hideRing();
  };

  move = (e) => {
    if (this.touches.has(e.pointerId)) this.touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pinch) {
      if (this.touches.size === 2) this.movePinch();
      return;
    }
    const d = this.drag;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) > 6) {
      d.moved = true;
      try { this.svg.setPointerCapture(e.pointerId); } catch (_) { /* pointer already gone */ }
      this.svg.style.cursor = 'grabbing';
      gsap.killTweensOf(this.view);
    }
    if (d.moved) {
      Object.assign(this.view, this.clampCentre(d.fx - dx / this.view.s, d.fy - dy / this.view.s));
      this.apply();
    }
  };

  up = (e) => {
    this.touches.delete(e.pointerId);
    if (this.pinch) {
      // Lifting one finger ends the pinch; the finger left behind neither drags nor selects.
      if (this.touches.size < 2) this.pinch = null;
      return;
    }
    const d = this.drag;
    if (!d) return;
    this.drag = null;
    this.svg.style.cursor = 'grab';
    if (!d.moved && e.type === 'pointerup') this.tap = { tile: d.tile };
  };

  // A tap selects on the click that follows it, not on pointerup. Selecting moves
  // the tile to the end of its group so it draws on top, and moving an element
  // between press and release makes the browser drop the click, which is the
  // event the WikiPoints counter listens for.
  click = () => {
    const tap = this.tap;
    this.tap = null;
    if (tap) this.select(tap.tile);
  };
}
