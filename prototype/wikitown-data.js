// WikiTown data: add a row to TILES (and optionally ART / ARTICLES) to grow the town.
(function () {
  const O = '#5a4334', S = `stroke="${O}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
  const r = (x, y, w, h, f, rx = 1.5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${S}/>`;
  const n = (x, y, w, h, f, rx = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
  const c = (x, y, R, f) => `<circle cx="${x}" cy="${y}" r="${R}" fill="${f}" ${S}/>`;
  const d = (x, y, R, f) => `<circle cx="${x}" cy="${y}" r="${R}" fill="${f}"/>`;
  const e = (x, y, rx, ry, f) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${S}/>`;
  const p = (pts, f) => `<polygon points="${pts}" fill="${f}" ${S}/>`;
  const l = (pts, col = O, w = 1.6) => `<polyline points="${pts}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const h = (x, y, rx, ry, f) => `<path d="M${x - rx} ${y}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z" fill="${f}" ${S}/>`;
  const a = (k, s) => `<g data-anim="${k}">${s}</g>`;
  const tree = (x, y, f = '#4f9d4a') => n(x - 1.5, y - 8, 3, 8, '#8a5a3b') + c(x, y - 12, 7, f);
  const pine = (x, y, f = '#3f8f4f', k = 1) => n(x - 1.5, y - 5, 3, 5, '#8a5a3b') + p(`${x - 8 * k},${y - 4} ${x},${y - 22 * k} ${x + 8 * k},${y - 4}`, f);
  const wins = (x, y, cols, rows, dx = 9, dy = 9, f = '#8fd0ea') => { let s = ''; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) s += n(x + i * dx, y + j * dy, 5, 6, f); return s; };
  const smoke = (x, y) => a('smoke', d(x, y, 3, '#fff') + d(x + 2, y - 3, 3.5, '#fff') + d(x - 1, y - 6, 4, '#fff'));
  const flag = (x, y, f) => l(`${x},${y} ${x},${y - 12}`) + a('sway', p(`${x},${y - 12} ${x + 9},${y - 9} ${x},${y - 6}`, f));
  const door = (x, f = '#8a5a3b') => r(x - 4, 11, 8, 11, f, 3);
  const cols = (xs, y, hh) => xs.map(x => r(x, y, 5, hh, '#fff7e6')).join('');
  const water = n(-60, 2, 120, 60, '#6fc8e8', 0);
  const waves = l('-34,34 -28,32 -22,34', '#fff', 1.2) + l('20,40 26,38 32,40', '#fff', 1.2) + l('-6,44 0,42 6,44', '#fff', 1.2);
  const stall = (x, f) => l(`${x + 2},-4 ${x + 2},20`) + l(`${x + 24},-4 ${x + 24},20`) + r(x + 1, 8, 24, 13, '#c98b5a') + d(x + 7, 7, 3, '#e4572e') + d(x + 13, 7, 3, '#f6c445') + d(x + 19, 7, 3, '#7bc86c') + r(x, -14, 26, 10, f, 3) + n(x + 4, -13, 4, 8, '#fff') + n(x + 11, -13, 4, 8, '#fff') + n(x + 18, -13, 4, 8, '#fff');
  const stone = (x, y) => r(x, y, 9, 12, '#e3def0', 4.5) + l(`${x + 3},${y + 5} ${x + 6},${y + 5}`, '#9c93b5', 1.2);
  const books = (x, y) => ['#e4572e', '#f6c445', '#3fb6a8', '#6f8fd8', '#ef8fb0'].map((f, i) => n(x + i * 3.2, y, 2.6, 8, f, .5)).join('');
  const ct = x => p(`${x - 12},22 ${x - 8},-2 ${x - 10},-16 ${x + 10},-16 ${x + 8},-2 ${x + 12},22`, '#eef1f6');
  const reed = (x, y) => l(`${x},${y} ${x},${y - 12}`, '#4c8a3c', 1.5) + n(x - 1.2, y - 16, 2.4, 6, '#8a5a3b', 1.2);
  const rows = (y0, k, step, f) => Array.from({ length: k }, (_, i) => n(-60, y0 + i * step, 120, 3.5, f, 0)).join('');
  const vines = () => { let s = ''; for (let j = 0; j < 4; j++) { s += l(`-30,${-8 + j * 10} 30,${-14 + j * 10}`, '#8a5a3b', 1.2); for (let i = 0; i < 7; i++) s += d(-27 + i * 9, -8 + j * 10 - i * .9, 3.2, i % 3 ? '#5fa245' : '#8e5bb5'); } return s; };

  const ART = {
    bank: r(-29, 17, 58, 6, '#e6c78c') + p('-27,-6 0,-24 27,-6', '#fff1d6') + c(0, -13, 4.5, '#f6c445') + r(-25, -6, 50, 5, '#f0d6a0') + cols([-21, -10, 5, 16], -1, 18) + r(-4, 6, 8, 11, '#8a5a3b', 3),
    townhall: r(-23, -2, 46, 24, '#ffe9c9') + r(-26, -5, 52, 5, '#d9534f') + r(-7, -20, 14, 18, '#ffe9c9') + p('-10,-20 0,-30 10,-20', '#d9534f') + c(0, -12, 4, '#fff') + l('0,-14 0,-12 2,-12', O, 1.2) + wins(-19, 3, 2, 2, 8, 9) + wins(8, 3, 2, 2, 8, 9) + door(0) + flag(0, -30, '#f6c445'),
    courthouse: r(-27, 17, 54, 5, '#e6c78c') + h(0, -8, 13, 13, '#9fd3c7') + l('0,-21 0,-27') + r(-25, -8, 50, 5, '#f0d6a0') + cols([-22, -12, -2.5, 7, 17], -3, 20),
    exchange: r(-22, -22, 44, 44, '#ffe1b0') + r(-17, -17, 34, 20, '#3d4a5c', 2) + l('-13,-2 -7,-8 -2,-4 5,-12 12,-14', '#7be08a', 2.2) + wins(-17, 9, 2, 1, 8) + wins(8, 9, 2, 1, 8) + door(0),
    police: r(-23, -4, 46, 26, '#dbe9ff') + r(-26, -9, 52, 6, '#4a6fb5') + p('0,-27 8,-24 8,-16 0,-10 -8,-16 -8,-24', '#f6c445') + wins(-18, 2, 2, 2, 8, 9) + wins(7, 2, 2, 2, 8, 9) + door(0, '#4a6fb5') + a('twinkle', d(0, -19, 2.5, '#4a6fb5')),
    fire: r(11, -28, 11, 22, '#ef6b5a') + p('9,-28 16.5,-35 24,-28', '#8a3b34') + n(14, -23, 5, 6, '#fff1d6') + r(-25, -8, 50, 30, '#ef6b5a') + n(-20, -4, 40, 3, '#fff1d6') + r(-20, 2, 17, 20, '#fff1d6') + r(3, 2, 17, 20, '#fff1d6') + l('-20,8 -3,8', O, 1) + l('-20,14 -3,14', O, 1) + l('3,8 20,8', O, 1) + l('3,14 20,14', O, 1),
    post: r(-22, -6, 44, 28, '#ffe3a8') + p('-26,-6 -20,-18 20,-18 26,-6', '#c0503f') + r(-8, -2, 20, 13, '#fff') + l('-8,-2 2,6 12,-2') + door(-16) + r(17, 10, 8, 12, '#e4572e', 3) + n(19, 13, 4, 1.5, O),
    market: l('-30,-22 0,-17 30,-22', '#fff', 1.2) + d(-15, -19, 2, '#e4572e') + d(0, -17, 2, '#f6c445') + d(15, -19, 2, '#3fb6a8') + stall(-29, '#ef6b5a') + stall(3, '#3fb6a8'),
    restaurant: r(-22, -14, 44, 36, '#ffe9c9') + c(0, -20, 8, '#fff') + d(0, -20, 4, '#f6c445') + r(-25, -4, 50, 7, '#e4572e', 3) + n(-17, -3, 5, 5, '#fff') + n(-2.5, -3, 5, 5, '#fff') + n(12, -3, 5, 5, '#fff') + r(-18, 7, 11, 10, '#8fd0ea') + r(7, 7, 11, 10, '#8fd0ea') + door(0),
    cafe: r(-20, -8, 36, 30, '#f7dcc0') + r(-8, -22, 12, 9, '#fff', 3) + l('4,-20 7,-20 7,-16 4,-16') + smoke(-2, -26) + r(-23, -2, 42, 7, '#3fb6a8', 3) + n(-16, -1, 4, 5, '#fff') + n(-4, -1, 4, 5, '#fff') + n(8, -1, 4, 5, '#fff') + r(-16, 8, 10, 9, '#8fd0ea') + door(4) + l('26,22 26,10') + h(26, 10, 9, 6, '#ef6b5a'),
    bakery: r(9, -24, 6, 12, '#b5584a') + smoke(12, -28) + r(-20, -4, 40, 26, '#ffe3a8') + p('-24,-4 0,-22 24,-4', '#b5653a') + c(0, -11, 4, '#f6c445') + r(-16, 4, 16, 11, '#8fd0ea') + e(-8, 11, 6, 3.5, '#d99a4e') + door(10),
    hotel: r(-16, -26, 32, 48, '#ffd0b0') + r(-11, -33, 22, 8, '#e4572e', 2) + n(-7, -30.5, 14, 3, '#fff1d6') + wins(-11, -20, 3, 3, 9, 9, '#fff3b0') + door(0) + r(-8, 7, 16, 4, '#e4572e', 2),
    church: r(-21, -2, 30, 24, '#fff1d6') + p('-24,-2 -6,-17 12,-2', '#8e6bbf') + r(7, -14, 14, 36, '#fff1d6') + p('5,-14 14,-32 23,-14', '#8e6bbf') + l('14,-39 14,-32') + l('11,-36 17,-36') + c(-6, -7, 3.5, '#f6c445') + r(-10, 9, 8, 13, '#8a5a3b', 4) + n(11.5, -8, 5, 8, '#8fd0ea', 2.5) + n(11.5, 6, 5, 8, '#8fd0ea', 2.5),
    cemetery: tree(-24, 2, '#4c8a5c') + stone(-12, -10) + stone(4, -12) + stone(-22, 8) + stone(-5, 8) + stone(12, 6) + l('22,-16 22,-2') + l('18,-12 26,-12') + l('-34,24 34,24') + d(-17, 22, 1.8, '#f6c445') + d(0, 22, 1.8, '#ef6b5a'),
    library: r(-25, -6, 50, 28, '#f6e6c4') + r(-28, -11, 56, 6, '#7b5ea7') + p('-8,-11 0,-19 8,-11', '#7b5ea7') + books(-21, -1) + books(-21, 10) + books(5, -1) + books(5, 10) + door(0),
    school: r(-25, -4, 50, 26, '#ffd68a') + p('-11,-4 0,-17 11,-4', '#d9534f') + r(-4, -27, 8, 10, '#ffd68a') + p('-6,-27 0,-33 6,-27', '#d9534f') + d(0, -22, 2, '#f6c445') + c(0, -8, 3.5, '#fff') + wins(-21, 2, 2, 2, 8, 9) + wins(9, 2, 2, 2, 8, 9) + door(0, '#d9534f') + flag(20, -4, '#3fb6a8'),
    museum: r(-29, 16, 58, 6, '#e6c78c') + p('-27,-10 0,-26 27,-10', '#fff1d6') + r(-25, -10, 50, 6, '#f0d6a0') + cols([-22, -10, 5, 17], -4, 20) + n(-15.5, -2, 4, 14, '#e4572e') + n(11.5, -2, 4, 14, '#3fb6a8') + r(-4, 5, 8, 11, '#8a5a3b', 3),
    theater: h(0, -6, 24, 18, '#ffe3ef') + a('twinkle', d(0, -15, 3, '#f6c445')) + r(-24, -6, 48, 28, '#ffe3ef') + r(-19, -4, 38, 8, '#e4572e', 2) + [-14, -7, 0, 7, 14].map(x => d(x, 0, 1.6, '#fff3b0')).join('') + r(-10, 8, 20, 14, '#5a3a6b') + p('-10,8 -2,8 -10,20', '#e4572e') + p('10,8 2,8 10,20', '#e4572e'),
    gallery: r(-25, -2, 50, 24, '#fffaf0') + p('-25,-2 -25,-12 25,-20 25,-2', '#b98ad9') + r(-20, 4, 11, 11, '#f6c445') + d(-14.5, 9.5, 3, '#e4572e') + r(-5, 4, 11, 11, '#6fc3df') + n(-3, 10, 7, 3, '#fff') + r(10, 4, 11, 11, '#ef8fb0') + n(13, 7, 5, 5, O),
    concert: h(0, 22, 30, 34, '#efe0fb') + h(0, 22, 22, 25, '#d9bff2') + h(0, 22, 14, 16, '#b98ad9') + d(-3, 14, 2.5, O) + d(5, 12, 2.5, O) + l('-0.6,14 -0.6,3 7.4,1 7.4,12'),
    hospital: r(-25, -6, 50, 28, '#fff') + r(-10, -22, 20, 16, '#fff') + n(-2.5, -20, 5, 12, '#e4572e') + n(-6, -16.5, 12, 5, '#e4572e') + wins(-21, 0, 2, 2, 8, 9) + wins(9, 0, 2, 1, 8, 9) + door(0, '#8fd0ea') + r(11, 13, 15, 8, '#fff', 2) + n(13, 15, 4, 3, '#e4572e') + d(15, 22, 2, O) + d(23, 22, 2, O),
    pharmacy: r(-17, -4, 34, 26, '#f0fff6') + r(-20, -8, 40, 6, '#3fae7a', 3) + c(0, -19, 8, '#fff') + n(-2, -24, 4, 10, '#3fae7a') + n(-5, -21, 10, 4, '#3fae7a') + r(-13, 4, 11, 10, '#8fd0ea') + d(-10, 11, 1.6, '#e4572e') + d(-6, 11, 1.6, '#f6c445') + door(7, '#3fae7a'),
    gym: r(-25, -8, 50, 30, '#ffe0e8') + r(-27, -12, 54, 5, '#d9537a') + l('-10,-22 10,-22', O, 2.5) + r(-15, -28, 5, 12, '#e4572e', 2) + r(10, -28, 5, 12, '#e4572e', 2) + r(-21, -2, 15, 9, '#8fd0ea') + r(6, -2, 15, 9, '#8fd0ea') + d(-13, 2, 2, O) + d(13, 2, 2, O) + door(0, '#d9537a'),
    stadium: e(0, 2, 34, 23, '#f9cdd9') + e(0, 2, 27, 17, '#fff1d6') + e(0, 2, 20, 11, '#6fbf5a') + l('0,-9 0,13', '#fff', 1.4) + '<circle cx="0" cy="2" r="4" fill="none" stroke="#fff" stroke-width="1.4"/>' + l('-31,-12 -31,-26') + r(-34, -31, 6, 5, '#fff3b0') + l('31,-12 31,-26') + r(28, -31, 6, 5, '#fff3b0') + flag(0, -21, '#e4572e'),
    pool: r(-29, -14, 58, 36, '#fff1d6', 6) + r(-23, -9, 46, 26, '#6fc8e8', 4) + l('-22,0 22,0', '#fff', 1.2) + l('-22,8 22,8', '#fff', 1.2) + a('bob', d(-8, -4, 2.5, '#f4b48a') + l('-5,-4 2,-4', '#fff', 2)) + a('bob', d(10, 4, 2.5, '#8a5a3b') + l('13,4 19,4', '#fff', 2)) + r(23, -6, 8, 3, '#e4572e', 1),
    park: l('-36,18 -10,6 6,10 36,-4', '#f3e3b3', 6) + tree(-22, 2) + tree(-8, -12, '#63b356') + tree(22, 22, '#63b356') + e(14, -12, 10, 6, '#6fc8e8') + a('twinkle', d(14, -15, 1.5, '#fff') + d(12, -18, 1.2, '#fff') + d(16, -18, 1.2, '#fff')) + r(-8, 17, 12, 3, '#c98b5a', 1) + l('-6,20 -6,24') + l('2,20 2,24'),
    station: l('-44,25 44,25') + l('-44,29 44,29') + r(-28, -4, 34, 24, '#f6dcae') + p('-31,-4 -11,-16 9,-4', '#c0503f') + c(-11, -9, 3.5, '#fff') + wins(-23, 2, 3, 1, 9) + door(-11) + r(27, 0, 4, 7, O, 1) + smoke(29, -4) + r(10, 6, 24, 15, '#e4572e', 4) + n(13, 9, 6, 5, '#8fd0ea') + n(22, 9, 6, 5, '#8fd0ea') + d(15, 23, 2.5, O) + d(28, 23, 2.5, O),
    factory: r(11, -26, 7, 48, '#b5584a') + r(21, -18, 7, 40, '#b5584a') + n(11.8, -22, 5.4, 3, '#fff1d6', 0) + smoke(14.5, -30) + smoke(24.5, -22) + p('-28,22 -28,-2 -16,-10 -16,-2 -4,-10 -4,-2 8,-10 8,22', '#dfe5f2') + wins(-24, 3, 3, 1, 10, 9, '#fff3b0') + r(-14, 12, 9, 10, '#6779b5'),
    power: ct(-14) + ct(10) + smoke(-14, -20) + smoke(10, -20) + p('24,-8 31,-8 28,1 33,1 23,15 26,5 22,5', '#f6c445'),
    airport: r(-36, 6, 72, 13, '#6b7280', 2) + [-26, -11, 4, 19].map(x => n(x, 11.5, 8, 2, '#fff')).join('') + r(-24, -18, 7, 24, '#eef1f6') + r(-28, -26, 15, 9, '#8fd0ea', 2) + a('bob', e(10, -12, 15, 4.5, '#fff') + p('6,-12 14,-12 4,-2', '#e4572e') + p('-4,-13 -8,-21 0,-14', '#e4572e') + n(16, -14, 4, 2, '#8fd0ea')),
    warehouse: h(0, -4, 26, 13, '#8fa3c8') + r(-26, -4, 52, 26, '#e3d0b0') + r(-12, 3, 24, 19, '#f3f4f6') + l('-12,8 12,8', O, 1) + l('-12,13 12,13', O, 1) + l('-12,18 12,18', O, 1) + r(18, 12, 10, 10, '#c98b5a') + l('18,12 28,22', O, 1) + r(-29, 14, 9, 8, '#c98b5a'),
    radio: l('-10,22 0,-28 10,22') + l('-7,8 7,8') + l('-4,-8 4,-8') + l('-7,8 4,-8') + l('7,8 -4,-8') + a('twinkle', d(0, -30, 3, '#e4572e')) + l('8,-35 12,-31 8,-27', '#fff', 1.4) + l('-8,-35 -12,-31 -8,-27', '#fff', 1.4) + r(13, 10, 16, 12, '#eef1f6') + n(17, 14, 4, 4, '#8fd0ea') + l('-22,14 -22,22') + c(-22, 12, 6, '#eef1f6'),
    harbor: water + waves + r(-44, -2, 40, 6, '#c98b5a') + l('-8,4 -8,12') + l('-22,4 -22,12') + r(-30, -20, 18, 18, '#fff1d6') + p('-33,-20 -21,-29 -9,-20', '#6779b5') + n(-24, -13, 6, 6, '#8fd0ea') + l('0,-2 0,-28 17,-28', O, 2.2) + l('15,-28 15,-19', O, 1) + r(12, -19, 6, 5, '#f6c445') + r(5, -9, 10, 7, '#e4572e') + r(17, -9, 10, 7, '#3fb6a8') + a('bob', p('2,13 28,13 23,22 6,22', '#e4572e') + l('15,13 15,1') + p('16.5,2 16.5,11 25,11', '#fff')) + a('bob', p('-30,22 -14,22 -17,28 -27,28', '#f6c445') + p('-22,13 -22,20 -16,20', '#fff')),
    lighthouse: water + waves + e(0, 20, 22, 8, '#b0a79b') + a('twinkle', '<polygon points="6,-20 38,-30 38,-10" fill="#fff6b0" opacity=".75"/>') + p('-7,16 -4.5,-16 4.5,-16 7,16', '#fff') + n(-5.4, -6, 10.8, 6, '#e4572e', 0) + n(-6.3, 6, 12.6, 6, '#e4572e', 0) + r(-6, -24, 12, 8, '#fff3b0') + p('-7,-24 0,-31 7,-24', '#e4572e') + a('bob', p('-32,12 -18,12 -20,17 -30,17', '#fff') + p('-25,3 -25,11 -20,11', '#f6c445')),
    farm: rows(-2, 6, 7, '#e9c85a') + r(-24, -14, 24, 22, '#d9534f') + p('-27,-14 -12,-27 3,-14', '#8a3b34') + r(-17, -3, 10, 11, '#fff1d6') + l('-17,-3 -7,8', O, 1) + l('-7,-3 -17,8', O, 1) + r(6, -18, 10, 26, '#eef1f6', 2) + h(11, -18, 5, 5, '#b5584a') + c(22, 16, 5, '#f6c445') + e(24, -2, 5, 3.5, '#fff') + d(29, -3, 1.8, O),
    windmill: rows(16, 2, 7, '#e9c85a') + p('-9,22 -5,-8 5,-8 9,22', '#fff1d6') + h(0, -8, 6, 7, '#b5653a') + n(-2, -1, 4, 5, '#8fd0ea') + r(-3.5, 12, 7, 10, '#8a5a3b', 3) + a('spin', r(-2.5, -36, 5, 52, '#fffaf0', 1) + r(-26, -12.5, 52, 5, '#fffaf0', 1)) + c(0, -10, 3, '#b5653a'),
    vineyard: vines() + r(12, -32, 14, 12, '#fff1d6') + p('10,-32 19,-39 28,-32', '#c0503f'),
    campsite: pine(-24, 10) + pine(26, 6, '#3f8f4f', 1.2) + pine(14, -8, '#57a25a') + p('-18,20 -4,-8 10,20', '#f08a4b') + p('-8,20 -4,6 0,20', O) + l('13,23 21,21', O, 2) + l('13,21 21,23', O, 2) + a('flicker', p('14,20 17,10 20,20', '#f6c445')),
    forest: pine(-24, 2) + pine(-8, -8, '#57a25a', 1.2) + pine(10, -4) + pine(27, 4, '#57a25a') + pine(-16, 24, '#57a25a', 1.2) + pine(2, 22, '#2f7d48', 1.3) + pine(21, 26) + n(-33, 18, 2, 4, '#fff') + h(-32, 18, 3.5, 3, '#e4572e') + a('bob', l('13,-28 16,-31 19,-28', O, 1.3)),
    lake: tree(-30, -4) + pine(28, -6) + e(0, 4, 30, 19, '#6fc8e8') + '<ellipse cx="-8" cy="-3" rx="10" ry="4" fill="#a5e0f2"/>' + a('bob', p('0,6 18,6 15,11 3,11', '#c98b5a') + l('9,6 9,0') + d(9, -2, 2.4, '#f4b48a')) + d(-16, 12, 3, '#5fa245') + d(-10, 15, 2.2, '#5fa245') + l('24,16 24,6', '#4c8a3c', 1.5) + l('27,17 27,9', '#4c8a3c', 1.5),
    mountain: a('bob', e(20, -26, 9, 4, '#fff')) + p('-38,24 -12,-26 14,24', '#b3a99c') + p('-18.2,-14 -12,-26 -5.8,-14 -9,-11 -12,-15 -15,-11', '#fff') + p('-2,24 18,-10 38,24', '#998f83') + p('13.3,-2 18,-10 22.7,-2 20,0 18,-3 16,0', '#fff') + pine(-26, 26, '#3f8f4f', .8) + pine(4, 28, '#57a25a', .8),
    observatory: h(0, 26, 36, 18, '#6aa84f') + r(-12, -2, 24, 14, '#fff1d6') + h(0, -2, 12, 12, '#eef1f6') + n(-2, -13, 4, 11, O, 0) + l('1,-10 12,-22', O, 3) + n(-3, 4, 6, 8, '#8a5a3b') + a('twinkle', d(-22, -20, 1.8, '#fff3b0')) + a('twinkle', d(22, -28, 1.5, '#fff3b0')) + a('twinkle', d(-10, -31, 1.3, '#fff3b0')) + a('twinkle', d(28, -10, 1.6, '#fff3b0')),
    beach: n(-60, -60, 120, 120, '#f7dfa0', 0) + '<path d="M-60 10Q-30 -2 0 12T60 8V60H-60Z" fill="#6fc8e8"/><path d="M-60 10Q-30 -2 0 12T60 8" fill="none" stroke="#fff" stroke-width="2.5"/>' + l('-14,-2 -14,-20') + h(-14, -18, 13, 9, '#ef6b5a') + r(-8, -6, 14, 5, '#3fb6a8', 1) + c(12, -8, 4.5, '#f6c445') + r(16, -28, 10, 8, '#e9c880') + flag(21, -28, '#e4572e'),
    volcano: smoke(0, -20) + p('-34,24 -9,-14 9,-14 34,24', '#8c6f63') + p('-9,-14 -5,-4 -1,-10 3,-2 9,-14', '#f2662e') + a('flicker', d(0, -15, 2.5, '#f6c445')) + pine(-28, 26, '#3f8f4f', .7) + d(24, 20, 3, '#6b5248'),
    wetland: e(-10, 8, 20, 10, '#6fc8e8') + e(16, -10, 12, 6, '#6fc8e8') + reed(-28, 0) + reed(-24, 2) + reed(8, 24) + reed(12, 26) + reed(30, 2) + l('-8,8 -8,-2', O, 1.2) + l('-5,8 -5,-2', O, 1.2) + e(-6, -5, 6, 4, '#fff') + l('-2,-7 0,-14', O, 1.4) + c(.5, -15, 2, '#fff') + l('2.5,-15 6,-14', '#f08a4b', 1.5) + d(-18, 10, 2.5, '#5fa245') + d(18, -9, 2, '#5fa245'),
  };

  const DISTRICTS = {
    commerce: { name: 'Market Quarter', ground: '#f7c24b', edge: '#d99a1f' },
    civic: { name: 'Finance & Government', ground: '#f08a6b', edge: '#cf5e40' },
    arts: { name: 'Faith & Arts', ground: '#c29be6', edge: '#9468c4' },
    health: { name: 'Health & Sport', ground: '#f7a1b8', edge: '#db6c8c' },
    industry: { name: 'Industry & Transport', ground: '#94a6d6', edge: '#6779b5' },
    nature: { name: 'Countryside & Nature', ground: '#8fcc6b', edge: '#5fa245' },
  };

  // id, label, district, q, r (axial hex coords), Wikipedia category, main article, one-liner. `art` defaults to id.
  const T = (id, label, district, q, r, category, wiki, blurb, art) => ({ id, label, district, q, r, category, wiki, blurb, art: art || id });
  const TILES = [
    T('market', 'Market', 'commerce', 0, 0, 'Retail markets', 'Marketplace', 'Stalls, haggling and the oldest kind of shopping there is.'),
    T('restaurant', 'Restaurant', 'commerce', 1, -1, 'Restaurants', 'Restaurant', 'A table for two and several thousand years of cooking.'),
    T('cafe', 'Café', 'commerce', 0, -1, 'Coffee culture', 'Coffeehouse', 'Where ideas, gossip and revolutions get brewed.'),
    T('bakery', 'Bakery', 'commerce', -1, 0, 'Bakeries', 'Bakery', 'Flour, water, heat and a very early alarm clock.'),
    T('hotel', 'Hotel', 'commerce', 1, 0, 'Hotels', 'Hotel', 'A bed for travellers, from roadside inns to grand lobbies.'),
    T('townhall', 'Town Hall', 'civic', 0, -2, 'City and town halls', 'Town hall', 'Where the town argues, votes and files the paperwork.'),
    T('bank', 'Bank', 'civic', 1, -2, 'Banks', 'Bank', 'Where the town keeps its money, and its promises.'),
    T('courthouse', 'Courthouse', 'civic', 2, -2, 'Courthouses', 'Courthouse', 'Disputes go in; verdicts come out.'),
    T('exchange', 'Stock Exchange', 'civic', 1, -3, 'Stock exchanges', 'Stock exchange', 'Shares, bells and lines that go up and down.'),
    T('police', 'Police Station', 'civic', 2, -3, 'Law enforcement', 'Police station', 'Badges, beats and the long history of keeping order.'),
    T('post', 'Post Office', 'civic', 2, -1, 'Postal systems', 'Post office', 'Letters, stamps and the network before the network.'),
    T('fire', 'Fire Station', 'civic', 3, -3, 'Firefighting', 'Fire station', 'Poles, hoses and people who run towards the smoke.'),
    T('church', 'Church', 'arts', -1, -1, 'Church architecture', 'Church (building)', 'Bells, stained glass and centuries of builders looking up.'),
    T('cemetery', 'Cemetery', 'arts', -2, -1, 'Cemeteries', 'Cemetery', 'A quiet garden of names, dates and stories.'),
    T('library', 'Library', 'arts', -1, -2, 'Libraries', 'Library', 'Every shelf is a rabbit hole. Shh.'),
    T('school', 'School', 'arts', 0, -3, 'Schools', 'School', 'Chalk, bells and the business of learning things.'),
    T('museum', 'Museum', 'arts', -2, 0, 'Museums', 'Museum', 'The town\u2019s attic, carefully labelled.'),
    T('theater', 'Theater', 'arts', -2, 1, 'Theatre', 'Theater (structure)', 'Curtain up on drama, comedy and everything between.'),
    T('gallery', 'Art Gallery', 'arts', -3, 0, 'Art museums and galleries', 'Art museum', 'White walls, bold frames and long looks.'),
    T('concert', 'Concert Hall', 'arts', -3, 1, 'Concert halls', 'Concert hall', 'A room shaped entirely around sound.'),
    T('hospital', 'Hospital', 'health', -1, 1, 'Hospitals', 'Hospital', 'Where the town gets patched up, around the clock.'),
    T('pharmacy', 'Pharmacy', 'health', -2, 2, 'Pharmacy', 'Pharmacy', 'Remedies, from willow bark to modern medicine.'),
    T('gym', 'Gym', 'health', 0, 1, 'Physical exercise', 'Gym', 'Sweat, iron and the science of getting stronger.'),
    T('stadium', 'Stadium', 'health', 0, 2, 'Stadiums', 'Stadium', 'Floodlights, chants and ninety minutes of hope.'),
    T('pool', 'Swimming Pool', 'health', -1, 2, 'Swimming pools', 'Swimming pool', 'Lanes, lengths and the smell of chlorine.'),
    T('park', 'Park', 'health', -1, 3, 'Parks', 'Park', 'Benches, fountains and a patch of green to breathe in.'),
    T('station', 'Train Station', 'industry', 1, 1, 'Railway stations', 'Train station', 'Platforms, timetables and the romance of departures.'),
    T('factory', 'Factory', 'industry', 2, 0, 'Factories', 'Factory', 'Assembly lines and the machines that made the modern world.'),
    T('power', 'Power Plant', 'industry', 3, -1, 'Power stations', 'Power station', 'Where the town\u2019s electricity begins.'),
    T('airport', 'Airport', 'industry', 3, 0, 'Airports', 'Airport', 'Runways, control towers and the miracle of flight.'),
    T('warehouse', 'Warehouse', 'industry', 2, 1, 'Warehouses', 'Warehouse', 'Crates, pallets and the hidden side of every shop.'),
    T('harbor', 'Harbor', 'industry', 1, 2, 'Ports and harbours', 'Harbor', 'Boats come and go; the sea brings the world to town.'),
    T('lighthouse', 'Lighthouse', 'industry', 0, 3, 'Lighthouses', 'Lighthouse', 'One patient light against a lot of dark water.'),
    T('radio', 'Radio Tower', 'industry', 3, -2, 'Broadcasting', 'Radio masts and towers', 'Invisible waves carrying voices over the hills.'),
    T('farm', 'Farm', 'nature', -3, 2, 'Farms', 'Farm', 'Barns, fields and where breakfast actually comes from.'),
    T('windmill', 'Windmill', 'nature', -4, 2, 'Windmills', 'Windmill', 'Turning wind into flour, one slow rotation at a time.'),
    T('vineyard', 'Vineyard', 'nature', -3, 3, 'Vineyards', 'Vineyard', 'Rows of vines and the patient craft of wine.'),
    T('campsite', 'Campsite', 'nature', -2, 3, 'Camping', 'Campsite', 'A tent, a fire and a very large ceiling of stars.'),
    T('forest', 'Forest', 'nature', -3, -1, 'Forests', 'Forest', 'Tall trees, soft moss and a hidden network underfoot.'),
    T('lake', 'Lake', 'nature', -2, -2, 'Lakes', 'Lake', 'Still water with a busy life beneath the surface.'),
    T('mountain', 'Mountain', 'nature', -1, -3, 'Mountains', 'Mountain', 'Rock, snow and the urge to see what\u2019s on top.'),
    T('observatory', 'Observatory', 'nature', 0, -4, 'Astronomical observatories', 'Observatory', 'The town\u2019s window onto everything else.'),
    T('beach', 'Beach', 'nature', -1, 4, 'Beaches', 'Beach', 'Sand, tides and the slow work of waves.'),
    T('volcano', 'Volcano', 'nature', 1, -4, 'Volcanoes', 'Volcano', 'The town\u2019s grumpiest neighbour.'),
    T('wetland', 'Wetland', 'nature', -4, 1, 'Wetlands', 'Wetland', 'Reeds, herons and ground that can\u2019t make up its mind.'),
  ];

  // [Wikipedia article title, short summary]
  const ARTICLES = {
    bank: [
      ['Central bank', 'The bank behind the banks, steering a country\u2019s money.'],
      ['Interest', 'The price of borrowing, and the reward for waiting.'],
      ['Credit union', 'A bank owned by the people who use it.'],
      ['Bank run', 'What happens when everyone wants their money at once.'],
      ['History of banking', 'From grain loans in Mesopotamia to apps on a phone.'],
      ['Fractional-reserve banking', 'Why a bank holds only a slice of what it owes.'],
      ['Deposit insurance', 'The safety net designed to stop panics.'],
      ['Automated teller machine', 'The cash machine, born in the 1960s.'],
      ['Cheque', 'A written promise that travels instead of coins.'],
      ['Money creation', 'How lending quietly makes new money.'],
      ['Medici Bank', 'The Florentine family firm that bankrolled the Renaissance.'],
      ['Savings account', 'The humble place where money sits and grows a little.'],
    ],
    hospital: [
      ['Emergency department', 'The front door for the urgent and unexpected.'],
      ['Triage', 'Deciding who needs help first.'],
      ['Nursing', 'The profession at the bedside, day and night.'],
      ['Surgery', 'Healing with steady hands and sharp tools.'],
      ['Intensive care unit', 'Where the sickest patients are watched minute by minute.'],
      ['History of hospitals', 'From temple sickrooms to teaching hospitals.'],
      ['Florence Nightingale', 'The lady with the lamp, and with the statistics.'],
      ['Ambulance', 'A hospital room on wheels.'],
      ['Stethoscope', 'A simple tube that let doctors listen in.'],
      ['Medical imaging', 'Seeing inside the body without opening it.'],
      ['Hand washing', 'The cheapest life-saving idea in medicine.'],
      ['Pediatrics', 'Medicine for the smallest patients.'],
    ],
    gym: [
      ['Gymnasium (ancient Greece)', 'Where athletes trained, and philosophers talked.'],
      ['Strength training', 'Lifting heavy things on purpose.'],
      ['Aerobic exercise', 'Getting the heart and lungs working.'],
      ['Dumbbell', 'The most portable weight in the room.'],
      ['Treadmill', 'Running a long way without going anywhere.'],
      ['Calisthenics', 'Exercise that needs nothing but your own body.'],
      ['Yoga', 'An ancient practice of posture and breath.'],
      ['Bodybuilding', 'Sculpting muscle as a sport.'],
      ['Muscle hypertrophy', 'How muscles actually get bigger.'],
      ['High-intensity interval training', 'Short bursts, short rests, big effort.'],
      ['Delayed onset muscle soreness', 'Why it hurts two days later.'],
      ['Physical fitness', 'What being \u201cin shape\u201d really means.'],
    ],
    church: [
      ['Church (building)', 'A house built for Christian worship.'],
      ['Cathedral', 'The bishop\u2019s church, often the biggest in town.'],
      ['Gothic architecture', 'Pointed arches reaching for the sky.'],
      ['Stained glass', 'Stories told in coloured light.'],
      ['Church bell', 'The sound that once set a town\u2019s clock.'],
      ['Pipe organ', 'A whole orchestra played by one person.'],
      ['Monastery', 'A community living apart to pray and work.'],
      ['Pilgrimage', 'A long walk with a sacred destination.'],
      ['Hymn', 'Songs written to be sung together.'],
      ['Basilica', 'A Roman hall that became a church plan.'],
      ['Flying buttress', 'The stone arm that holds a tall wall up.'],
      ['Gargoyle', 'A carved monster with a job: spitting rainwater.'],
    ],
    harbor: [
      ['Port', 'Where ships meet the land and cargo changes hands.'],
      ['Lighthouse', 'A tower of light for sailors in the dark.'],
      ['Containerization', 'The steel box that reshaped world trade.'],
      ['Dock', 'The place a ship ties up to load and rest.'],
      ['Tide', 'The sea\u2019s slow breath, pulled by the Moon.'],
      ['Tugboat', 'Small, strong boats that push giants around.'],
      ['Breakwater (structure)', 'A wall that calms the waves.'],
      ['Shipbuilding', 'The old craft of making things that float.'],
      ['Fishing', 'Feeding people from the water for millennia.'],
      ['Buoy', 'A floating signpost for ships.'],
      ['Maritime pilot', 'The local expert who guides ships in.'],
      ['Knot (unit)', 'Why sailors measure speed with a rope.'],
    ],
    forest: [
      ['Tree', 'A tall plant with a woody trunk, and a long memory.'],
      ['Old-growth forest', 'Woods that have never been cleared.'],
      ['Canopy (biology)', 'The leafy roof where much of forest life happens.'],
      ['Mycorrhizal network', 'The fungal threads linking roots underground.'],
      ['Deforestation', 'What is lost when forests are cut down.'],
      ['Taiga', 'The vast northern belt of conifers.'],
      ['Temperate rainforest', 'Cool, wet and dripping with moss.'],
      ['Dendrochronology', 'Reading history in tree rings.'],
      ['Photosynthesis', 'How leaves turn sunlight into sugar.'],
      ['Wildfire', 'Destruction, and sometimes renewal.'],
      ['Understory', 'Life in the shade below the canopy.'],
      ['Moss', 'Tiny rootless plants carpeting the forest floor.'],
    ],
  };

  window.WIKITOWN = { SIZE: 62, DISTRICTS, TILES, ARTICLES, ART };
})();
