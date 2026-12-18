// V60.4.0 · Arte del Drive «Seme»: banqueta y tráfico de fondo en La Calzada; planetas y meteoritos pintados en la Luna;
// corrientes, ballenas y leviatán en el mar. Todo es decoración (no entra en la simulación).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('./helpers');

const NS = load();
const ROOT = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

/** Medidas de un WebP (VP8X, VP8L o VP8) leídas de la cabecera. */
function webpSize(p) {
  const b = fs.readFileSync(path.join(ROOT, p));
  assert.equal(b.toString('ascii', 0, 4), 'RIFF', p); assert.equal(b.toString('ascii', 8, 12), 'WEBP', p);
  const kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3), alpha: !!(b[20] & 0x10) };
  if (kind === 'VP8L') { const v = b.readUInt32LE(21); return { w: 1 + (v & 0x3fff), h: 1 + ((v >> 14) & 0x3fff), alpha: !!((v >> 28) & 1) }; }
  return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff, alpha: false };
}
const inside = (cell, s, name) => assert.ok(cell[0] >= 0 && cell[1] >= 0 && cell[0] + cell[2] <= s.w && cell[1] + cell[3] <= s.h, name + ' fuera de la hoja');

/** Cargador de mentira: todo «listo»; cada imagen recuerda su ruta. */
function fakeRender() {
  const sizes = {};
  return { image: (src) => (sizes[src] = sizes[src] || { src, naturalWidth: 1024, naturalHeight: 1024, width: 1024, height: 1024 }), ready: () => true };
}
function recCtx() {
  const draws = [];
  const ctx = new Proxy({}, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern') return () => ({ addColorStop() {} });
      if (k === 'measureText') return (s) => ({ width: String(s).length * 7 });
      if (k === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
      if (k === 'drawImage') return (im) => draws.push(im && im.src);
      return () => {};
    },
    set(t, k, v) { t[k] = v; return true; }
  });
  return { ctx, draws };
}

test('arte del Drive: hojas WebP con alfa, y cada cuadro dentro de su hoja', () => {
  require('../js/app/chase_render.js');
  require('../js/app/depth_layers.js');
  const CR = NS.ChaseRender;
  const urls = CR.urls();
  const street = ['traffic_cars', 'sidewalk_people', 'jacarandas', 'faroles'].map((n) => 'assets/calzada/parallax/' + n + '.webp');
  for (const u of street) {
    assert.ok(urls.includes(u), 'La Calzada no pide ' + u);
    assert.ok(webpSize(u).alpha, u + ' sin transparencia');
  }
  const src = read('js/app/chase_render.js');
  const sizes = { cars: webpSize(street[0]), people: webpSize(street[1]), tree: webpSize(street[2]), lamp: webpSize(street[3]) };
  assert.deepEqual([sizes.cars.w, sizes.cars.h, sizes.people.w, sizes.people.h], [1024, 192, 1280, 320]);
  // Los cuadros escritos en STREET caben en su hoja.
  const block = src.slice(src.indexOf('const STREET'), src.indexOf('const urls'));
  for (const [key, re] of [['cars', /cars: \{[\s\S]*?cells: (\[\[[^\n]*\]\])/], ['people', /people: \{[\s\S]*?cells: (\[\[[^\n]*\]\])/]]) {
    for (const c of JSON.parse(block.match(re)[1])) inside(c, sizes[key], key);
  }
  for (const [key, re] of [['tree', /tree: \{[^\n]*cell: (\[[^\]]*\])/], ['lamp', /lamp: \{[^\n]*cell: (\[[^\]]*\])/]]) inside(JSON.parse(block.match(re)[1]), sizes[key], key);
  // Luna y mar.
  const dl = read('js/app/depth_layers.js');
  const moon = webpSize('assets/parallax/espacial/depth_v6/cielo_luna.webp'), fauna = webpSize('assets/parallax/marino/depth_v5/fauna.webp');
  assert.ok(moon.alpha && fauna.alpha && webpSize('assets/parallax/marino/depth_v5/corrientes.webp').alpha);
  const nums = (s) => JSON.parse('[' + s + ']');
  for (const m of dl.match(/planets: \{ hielo: (\[[^\]]+\]), rojo: (\[[^\]]+\]) \}/).slice(1)) inside(JSON.parse(m), moon, 'planeta');
  const met = dl.slice(dl.indexOf('meteors: ['), dl.indexOf(']]', dl.indexOf('meteors: [')) + 2).replace('meteors: ', '');
  for (const c of JSON.parse(met)) { inside(c, moon, 'meteorito'); assert.ok(Math.abs(Math.hypot(c[4], c[5]) - 1) < 0.05, 'dirección unitaria'); }
  const sw = dl.slice(dl.indexOf('swimmers: ['), dl.indexOf(']]', dl.indexOf('swimmers: [')) + 2).replace('swimmers: ', '');
  for (const c of JSON.parse(sw)) inside(c, fauna, 'nadador');
  assert.ok(nums('1,2').length === 2);
});

test('La Calzada: con el arte listo dibuja banqueta y tráfico de fondo; la persecución no cambia', () => {
  const saved = NS.Render;
  NS.Render = fakeRender();
  try {
    require('../js/app/chase_render.js');
    const { ctx, draws } = recCtx();
    const canvas = { width: 1280, height: 720, clientWidth: 1280, clientHeight: 720, getContext: () => ctx };
    NS.ChaseRender.init(canvas);
    const S = NS.Chase.createChase({ seed: 6, difficulty: 'normal' });
    S.newRun({ section: 0 });
    const course = JSON.stringify(S.course);
    const seen = new Set();
    for (let i = 0; i < 600; i++) { S.step(1 / 60, {}); S.drainEvents(); if (i % 20 === 0) { draws.length = 0; NS.ChaseRender.draw(S, S.t); draws.forEach((d) => seen.add(d)); } }
    for (const n of ['traffic_cars', 'sidewalk_people', 'jacarandas', 'faroles']) assert.ok(seen.has('assets/calzada/parallax/' + n + '.webp'), 'no se dibujó ' + n);
    assert.equal(JSON.stringify(S.course.statics.length), JSON.stringify(JSON.parse(course).statics.length), 'la decoración no agrega objetos al recorrido');
    // Con calidad baja, sin peatones ni autos (quedan árboles y faroles).
    NS.ChaseRender.setOptions({ fx: 0.5 });
    draws.length = 0; NS.ChaseRender.draw(S, S.t);
    assert.ok(!draws.includes('assets/calzada/parallax/sidewalk_people.webp') && !draws.includes('assets/calzada/parallax/traffic_cars.webp'));
    NS.ChaseRender.setOptions({ fx: 1 });
  } finally { NS.Render = saved; }
  assert.ok(!/parallax/.test(read('js/core/chase.js')), 'la simulación no sabe de la decoración');
});

test('Luna y mar: con el arte listo usan las hojas pintadas; sin él, lo dibujado con código', () => {
  require('../js/app/depth_layers.js');
  const DL = NS.DepthLayers;
  const G = (theme, camY, waters) => ({ tramo: 0, room: null, view: { w: 840, h: 470, zoom: 1.5 }, cam: { x: -420, y: camY },
    world: { t: 0, bounds: { x1: -900, x2: 900, y1: -240, y2: 9000 }, waters: waters || [], scenes: [{ theme, startY: 0, drawH: 9000, endY: 9000 }] } });
  const V = (g) => ({ x1: g.cam.x - 40, x2: g.cam.x + g.view.w + 40, y1: g.cam.y - 60, y2: g.cam.y + g.view.h + 60 });
  const run = (g, T) => { const { ctx, draws } = recCtx(); DL.draw(ctx, g, V(g), T, 'back', { q: 1 }); return draws; };
  const saved = NS.Render;
  try {
    NS.Render = fakeRender();
    let moon = [];
    for (const T of [1, 4, 9, 15]) moon = moon.concat(run(G('espacial', 0), T));
    assert.ok(moon.includes('assets/parallax/espacial/depth_v6/cielo_luna.webp'), 'la Luna no usa sus planetas pintados');
    const sea = [{ x1: -900, x2: 900, y: 1989, y2: 8800, sea: true }];
    let deep = [];
    for (let k = 0; k < 12; k++) deep = deep.concat(run(Object.assign(G('submarino', 5000 + k * 260, sea), {}), 3 + k * 7));
    assert.ok(deep.includes('assets/parallax/marino/depth_v5/corrientes.webp'), 'sin corrientes pintadas en lo hondo');
    assert.ok(deep.includes('assets/parallax/marino/depth_v5/fauna.webp'), 'sin ballenas en lo hondo');
    // En la franja de la superficie (hasta ~40 u bajo el agua): ni corrientes pintadas ni nadadores.
    let shallow = [];
    for (const T of [5, 20, 45]) shallow = shallow.concat(run(G('submarino', 1500, sea), T));
    assert.ok(!shallow.includes('assets/parallax/marino/depth_v5/corrientes.webp') && !shallow.includes('assets/parallax/marino/depth_v5/fauna.webp'));
    NS.Render = undefined;
    assert.ok(!run(G('espacial', 0), 4).includes('assets/parallax/espacial/depth_v6/cielo_luna.webp'));
  } finally { NS.Render = saved; }
});

test('V60.4.0: el arte sigue precargado mientras página y caché global usan V60.19.0', () => {
  const html = read('Se_Me_Fue_El_Camion.html'), sw = read('sw.js');
  assert.equal(NS.CONFIG.version, '60.19.0');
  assert.match(sw, /CACHE_PREFIX \+ '60\.19\.0'/);
  assert.ok(html.includes('<script src="js/core/config.js?v=60.19.0"></script>'));
  assert.ok(sw.includes('"js/core/config.js?v=60.19.0"'));
  for (const [f, v] of [['js/app/depth_layers.js', '60.18.0'], ['js/app/chase_render.js', '60.19.0']]) {
    assert.ok(html.includes('<script src="' + f + '?v=' + v + '"></script>'), f);
    assert.ok(sw.includes('"' + f + '?v=' + v + '"'), 'sw: ' + f);
  }
  for (const a of ['assets/calzada/parallax/traffic_cars.webp', 'assets/calzada/parallax/sidewalk_people.webp', 'assets/calzada/parallax/jacarandas.webp',
    'assets/calzada/parallax/faroles.webp', 'assets/parallax/espacial/depth_v6/cielo_luna.webp', 'assets/parallax/marino/depth_v5/corrientes.webp',
    'assets/parallax/marino/depth_v5/fauna.webp']) {
    assert.ok(sw.includes('"' + a + '"'), 'sin precarga: ' + a);
    assert.ok(fs.existsSync(path.join(ROOT, a)), 'falta ' + a);
  }
});
